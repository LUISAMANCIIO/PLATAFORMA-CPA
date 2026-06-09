import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { usernameToEmail } from "../shared/authUsers";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const username = process.env.ADMIN_USERNAME || "admin";
const password = process.env.ADMIN_PASSWORD;
const displayName = process.env.ADMIN_DISPLAY_NAME || "Administrador";

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env antes de rodar este script.");
}

if (!password) {
  throw new Error("Defina ADMIN_PASSWORD no .env para criar o primeiro administrador.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const main = async () => {
  const email = usernameToEmail(username);

  const { data: existingUsers, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 100
  });

  if (listError) {
    throw listError;
  }

  const users = (existingUsers.users || []) as Array<{ id: string; email?: string | null }>;
  const existing = users.find((user) => user.email?.toLowerCase() === email.toLowerCase());

  if (existing) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      app_metadata: { role: "admin" },
      user_metadata: {
        username,
        display_name: displayName
      }
    });

    if (updateError) {
      throw updateError;
    }

    console.log(`Administrador atualizado: ${email}`);
    return;
  }

  const { error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role: "admin" },
    user_metadata: {
      username,
      display_name: displayName
    }
  });

  if (error) {
    throw error;
  }

  console.log(`Administrador criado com sucesso: ${email}`);
};

main().catch((error) => {
  console.error("Falha ao criar o administrador inicial:", error);
  process.exit(1);
});
