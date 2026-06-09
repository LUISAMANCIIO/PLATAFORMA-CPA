import { createClient } from "@supabase/supabase-js";
import { mapAuthUserToAppUser, usernameToEmail } from "../../shared/authUsers";

const jsonHeaders = {
  "Content-Type": "application/json",
};

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
type AdminClient = any;

const getAdminClient = () => {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Supabase nao foi configurado nas variaveis do Netlify.");
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

const extractBearerToken = (headers: Record<string, string | undefined>) => {
  const authHeader = headers.authorization || headers.Authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  return authHeader.slice("Bearer ".length).trim();
};

const listAllUsers = async (client: AdminClient) => {
  const allUsers: any[] = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const { data, error } = await client.auth.admin.listUsers({
      page,
      perPage
    });

    if (error) {
      throw error;
    }

    const users = data.users || [];
    allUsers.push(...users);

    if (users.length < perPage) {
      break;
    }

    page += 1;
  }

  return allUsers;
};

const getAuthenticatedAdmin = async (client: AdminClient, token: string) => {
  const { data, error } = await client.auth.getUser(token);

  if (error || !data.user) {
    throw new Error("Sessao invalida ou expirada.");
  }

  if (data.user.app_metadata?.role !== "admin") {
    throw new Error("Acesso permitido apenas para administradores.");
  }

  return data.user;
};

const ensureAnotherActiveAdmin = (users: any[], ignoredUserId?: string) => {
  const activeAdmins = users.filter((user) => {
    if (ignoredUserId && user.id === ignoredUserId) {
      return false;
    }

    return user.app_metadata?.role === "admin" && !user.deleted_at && !user.banned_until;
  });

  if (activeAdmins.length === 0) {
    throw new Error("E necessario manter pelo menos um usuario administrador ativo.");
  }
};

export const handler = async (event: { httpMethod?: string; body?: string; headers?: Record<string, string | undefined> }) => {
  if (!["GET", "POST", "PATCH", "DELETE"].includes(event.httpMethod || "")) {
    return {
      statusCode: 405,
      headers: jsonHeaders,
      body: JSON.stringify({ error: "Metodo nao permitido." }),
    };
  }

  try {
    const client = getAdminClient();
    const token = extractBearerToken(event.headers || {});

    if (!token) {
      return {
        statusCode: 401,
        headers: jsonHeaders,
        body: JSON.stringify({ error: "Token de acesso ausente." }),
      };
    }

    const adminUser = await getAuthenticatedAdmin(client, token);

    if (event.httpMethod === "GET") {
      const users = await listAllUsers(client);
      return {
        statusCode: 200,
        headers: jsonHeaders,
        body: JSON.stringify({ users: users.map((user) => mapAuthUserToAppUser(user)) }),
      };
    }

    const payload = event.body ? JSON.parse(event.body) : {};

    if (event.httpMethod === "POST") {
      const username = String(payload.username || "").trim();
      const password = String(payload.password || "");
      const displayName = String(payload.displayName || username).trim();
      const role = payload.role === "admin" ? "admin" : "estudante";

      if (!username || !password || !displayName) {
        throw new Error("Preencha login, nome de exibicao e senha.");
      }

      const { error } = await client.auth.admin.createUser({
        email: usernameToEmail(username),
        password,
        email_confirm: true,
        app_metadata: { role },
        user_metadata: {
          username,
          display_name: displayName
        }
      });

      if (error) {
        throw error;
      }
    }

    if (event.httpMethod === "PATCH") {
      const userId = String(payload.userId || "").trim();
      const updates = payload.updates || {};

      if (!userId) {
        throw new Error("Usuario nao informado para atualizacao.");
      }

      const nextAttributes: Record<string, unknown> = {};

      if (updates.password) {
        nextAttributes.password = String(updates.password);
      }

      if (typeof updates.displayName === "string" && updates.displayName.trim()) {
        nextAttributes.user_metadata = {
          display_name: updates.displayName.trim()
        };
      }

      if (updates.role === "admin" || updates.role === "estudante") {
        if (adminUser.id === userId && updates.role !== "admin") {
          const users = await listAllUsers(client);
          ensureAnotherActiveAdmin(users, userId);
        }

        nextAttributes.app_metadata = {
          role: updates.role
        };
      }

      if (typeof updates.username === "string" && updates.username.trim()) {
        const currentUserMetadata = typeof nextAttributes.user_metadata === "object" && nextAttributes.user_metadata
          ? nextAttributes.user_metadata as Record<string, unknown>
          : {};

        nextAttributes.email = usernameToEmail(updates.username.trim());
        nextAttributes.user_metadata = {
          ...currentUserMetadata,
          username: updates.username.trim().toLowerCase()
        };
      }

      const { error } = await client.auth.admin.updateUserById(userId, nextAttributes);

      if (error) {
        throw error;
      }
    }

    if (event.httpMethod === "DELETE") {
      const userId = String(payload.userId || "").trim();

      if (!userId) {
        throw new Error("Usuario nao informado para exclusao.");
      }

      if (adminUser.id === userId) {
        throw new Error("Nao e permitido excluir o usuario da sessao atual.");
      }

      const users = await listAllUsers(client);
      const targetUser = users.find((user) => user.id === userId);

      if (!targetUser) {
        throw new Error("Usuario nao encontrado.");
      }

      if (targetUser.app_metadata?.role === "admin") {
        ensureAnotherActiveAdmin(users, userId);
      }

      const { error } = await client.auth.admin.deleteUser(userId);

      if (error) {
        throw error;
      }
    }

    const refreshedUsers = await listAllUsers(client);

    return {
      statusCode: 200,
      headers: jsonHeaders,
      body: JSON.stringify({ users: refreshedUsers.map((user) => mapAuthUserToAppUser(user)) }),
    };
  } catch (error: any) {
    console.error("Netlify function admin-users:", error);

    return {
      statusCode: error?.message?.includes("Acesso") || error?.message?.includes("Sessao") ? 403 : 500,
      headers: jsonHeaders,
      body: JSON.stringify({
        error: error?.message || "Erro ao gerenciar usuarios."
      }),
    };
  }
};
