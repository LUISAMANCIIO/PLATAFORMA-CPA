import { AiServiceError, answerPergunta } from "../../shared/aiService";

const jsonHeaders = {
  "Content-Type": "application/json",
};

export const handler = async (event: { body?: string; httpMethod?: string }) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: jsonHeaders,
      body: JSON.stringify({ error: "Método não permitido." }),
    };
  }

  try {
    const payload = event.body ? JSON.parse(event.body) : {};
    const result = await answerPergunta(payload.prompt || "", payload.historicoText || "");

    return {
      statusCode: 200,
      headers: jsonHeaders,
      body: JSON.stringify(result),
    };
  } catch (error: any) {
    const statusCode = error instanceof AiServiceError ? error.statusCode : 500;
    const message = error instanceof AiServiceError
      ? error.message
      : error?.message || "Erro desconhecido ao chamar a IA.";

    console.error("Netlify function ia-pergunta:", error);

    return {
      statusCode,
      headers: jsonHeaders,
      body: JSON.stringify({ error: message }),
    };
  }
};
