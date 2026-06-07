/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import net from "net";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
app.use(express.json({ limit: "15mb" }));

const PORT = Number(process.env.PORT || 3000);
const HMR_PORT = Number(process.env.HMR_PORT || PORT + 1);

async function findAvailablePort(startPort: number): Promise<number> {
  let port = startPort;

  while (true) {
    const isFree = await new Promise<boolean>((resolve) => {
      const tester = net.createServer();

      tester.once("error", (error: any) => {
        if (error?.code === "EADDRINUSE") {
          resolve(false);
          return;
        }

        resolve(false);
      });

      tester.once("listening", () => {
        tester.close(() => resolve(true));
      });

      tester.listen(port, "0.0.0.0");
    });

    if (isFree) {
      return port;
    }

    port += 1;
  }
}

// Contexto condensador da apostila para alimentar a IA
const inlineApostilaContext = `
Você é o Tutor IA Inteligente da "Tubarão CPA ANBIMA", plataforma premium de certificação financeira.
Seu objetivo é sanar dúvidas, gerar questões, resumos e flashcards usando a apostila CPA do Professor Lucas Silva do ano 2026.
Seja técnico, focado, ético e direto em suas respostas, motivando o aluno a virar um "Tubarão" do mercado.

Módulos da apostila:
Módulo 1: Estrutura e Dinâmica do Sistema Financeiro Nacional (SFN)
Contém Conselho Monetário Nacional (CMN, normativa máxima, 100% regulador, não fiscaliza), Banco Central (BACEN, executor de política monetária e cambial, zela por estabilidade), CVM (Comissão de Valores Mobiliários, regula mercado de ações, debêntures, fundos), SUSEP (seguros e previdência aberta PGBL/VGBL em bancos), PREVIC (fundos de pensão fechados). Bancos comerciais, Cooperativas singular/central/confederação, B3 negociadora e central depositária. Sistemas SAC (amortização constante e juros decrescentes rápidos) e Price (parcelas fixas e juros demorados). FGC cobre até R$ 250 mil por CPF e instituição (CDB, poupança, LCI, LCA). PLDFT etapas: Colocação, Ocultação e Integração. LGPD dados pessoais. Abusos de mercado: Insider Trading e Front Running.

Módulo 2: Produtos do Mercado Financeiro
Renda Fixa: CDB (FGC), LCI/LCA (FGC, isentos de IR para PF), CRI/CRA (sem FGC, securitização, risco de crédito de lastro), Debêntures simples e incentivadas. Títulos públicos: LFT (Selic, sem risco de marcação), LTN (Prefixada sem juros semestrais), NTN-B (IPCA+ ou híbrido com proteção inflação). Fundos de Investimento: CVM 175 com Classes (patrimônio segregado protetor) e Subclasses (regras de distribuição, taxas, público-alvo). Come-cotas antecipação semestral em maio e novembro (15% Longo Prazo, 20% Curto Prazo, Ações isentas de come-cotas). Previdência Complementar: PGBL (deduz até 12% da renda bruta no IRPF completo, tributa total no resgate) e VGBL (tributa apenas lucros, bom para declarante simplificado). Regressiva IR cai de 35% a 10% após 10 anos. Portabilidade sem resgate. Seguro de Vida e patrimônio.

Módulo 3: Relacionamento com o Cliente
Finanças Pessoais, Balanço Patrimonial Familiar (Ativos totalizadores de bens e passivos de dívidas). Índices de Saúde Financeira: Liquidez Imediata (dinheiro sobre obrigações), Grau de Endividamento (passivo sobre ativos), Comprometimento de Renda residencial (parcelas sobre renda, limite seguro de 30% a 35%), Reserva de emergência de 3 a 6 meses. IRPF despesas dedutíveis em saúde (ilimitados) e educação/previdência (com teto). Conduta ética ANBIMA fiduciária, PLDFT, crimes.

Módulo 4: Inovação e Desenvolvimento de Mercado
ESG tripé: Ambiental (carbono, energia), Social (condições de trabalho, comunidade) e Governança (conselho independente, auditoria de fraudes). Finanças Descentralizadas (DeFi) em rede blockchain usando smart contracts (contratos inteligentes autoexecutáveis sem intermediários) reduzindo custos e viabilizando pequenos lances de crédito de tomadores. Tokenização de ativos físicos reais em frações digitais de venda. Criptoativos, stablecoins, regulação e DARF de IR (isenção de R$ 35 mil mensais de vendas lícitas). Open Finance e Open Investment regulação BACEN, Open Insurance regulação SUSEP: os dados de PFs pertencem ao cliente que autoriza consentimento para obter ofertas menores em rivais. IA inteligência computacional de score mas o planejador certificado retém total responsabilidade técnica (dever fiduciário de suitability).
`;

// Helper for GoogleGenAI Client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not defined in environment secrets.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// 1. API Route: Responder dúvida do aluno com IA
app.post("/api/ia/pergunta", async (req, res) => {
  const { prompt, historicoText } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    return res.status(503).json({
      error: "O serviço de Inteligência Artificial está temporariamente indisponível. Para habilitar, configure a chave GEMINI_API_KEY no menu Configurações > Secrets."
    });
  }

  try {
    const formattedHistory = historicoText || "";
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `${inlineApostilaContext}\n\nHistórico Recente da Conversa:\n${formattedHistory}\n\nDúvida Nova do Aluno:\n${prompt}\n\nTutor IA, dê uma resposta didática, direta em português, relacionando com o mercado financeiro e inspirando o aluno a virar um Tubarão:`,
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ error: error.message || "Erro desconhecido ao chamar o Gemini API." });
  }
});

// 2. API Route: Gerar uma questão automaticamente
app.post("/api/ia/gerar-questao", async (req, res) => {
  const { assunto, moduloNum } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    return res.status(503).json({
      error: "Chave de IA não configurada. Ative preenchendo a GEMINI_API_KEY nos Secrets do AI Studio."
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `${inlineApostilaContext}\n\nGere uma questão inédita de prova sobre o assunto: "${assunto}" pertinente ao Módulo ${moduloNum || 1}.
A questão deve seguir rigorosamente a estrutura oficial da certificação ANBIMA CPA, contendo 4 alternativas: A, B, C e D.
Retorne um objeto JSON formatado rigorosamente de acordo com o esquema de dados do JSON. Não coloque crases extras adicionais de markdown, apenas o conteúdo estruturado bruto em JSON.

Exemplo de estrutura esperada:
{
  "enunciado": "Texto da questão do concurso...",
  "alternativas": [
    {"key": "A", "text": "Texto da alternativa A"},
    {"key": "B", "text": "Texto da alternativa B"},
    {"key": "C", "text": "Texto da alternativa C"},
    {"key": "D", "text": "Texto da alternativa D"}
  ],
  "correta": "A",
  "explicacao": "Explicação didática detalhada de fundamentação técnica do porquê a alternativa escolhida é a correta."
}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const questionData = JSON.parse(response.text || "{}");
    res.json({ ...questionData, modulo: Number(moduloNum || 1), tipo: "gerada_ia" });
  } catch (error: any) {
    console.error("Error generating question:", error);
    res.status(500).json({ error: error.message || "Falha ao gerar questão." });
  }
});

// 3. API Route: Gerar um flashcard automaticamente
app.post("/api/ia/gerar-flashcard", async (req, res) => {
  const { conceito } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    return res.status(503).json({
      error: "O serviço de Inteligência Artificial fiduciário necessita da chave GEMINI_API_KEY nos Secrets."
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `${inlineApostilaContext}\n\nCom base no conceito "${conceito}", crie um flashcard estilo Anki para fixação de memorização da CPA ANBIMA.
Retorne rigorosamente um objeto JSON contendo:
{
  "pergunta": "Pergunta desafiadora de fixação...",
  "resposta": "Resposta sintética, precisa e condensadora do pilar ético correspondente..."
}`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const cardData = JSON.parse(response.text || "{}");
    res.json({ ...cardData, tipo: "gerado_ia" });
  } catch (error: any) {
    console.error("Error generating card:", error);
    res.status(500).json({ error: error.message || "Erro ao gerar flashcard." });
  }
});

// 4. API Route: Gerar resumo rápido por IA
app.post("/api/ia/gerar-resumo", async (req, res) => {
  const { aulaId, assunto } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    return res.status(503).json({
      error: "Gemini API desativada. Para usar resumos com IA configure a chave GEMINI_API_KEY."
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `${inlineApostilaContext}\n\nGere um resumo executivo ultra condensado em tópicos rápidos, ricos, didáticos e de alta retenção visual sobre o assunto: "${assunto}". Use Bullet Points marcantes e emojis do tipo Tubarão, Alerta e Estrela de progresso. Retorne no formato Markdown limpo.`,
    });

    res.json({ resume: response.text });
  } catch (error: any) {
    console.error("Error calling Gemini summaries API:", error);
    res.status(500).json({ error: error.message || "Erro ao computar resumo do assunto." });
  }
});

// Setup Vite & Server boot async wrapper
async function bootPlatform() {
  const isProduction = process.env.NODE_ENV === "production";
  const runtimePort = isProduction ? PORT : await findAvailablePort(PORT);
  const runtimeHmrPort = isProduction ? HMR_PORT : await findAvailablePort(HMR_PORT);

  if (!isProduction && runtimePort !== PORT) {
    console.log(`[DEV] Port ${PORT} is busy. Using ${runtimePort} instead.`);
  }

  if (!isProduction && process.env.DISABLE_HMR !== "true" && runtimeHmrPort !== HMR_PORT) {
    console.log(`[DEV] HMR port ${HMR_PORT} is busy. Using ${runtimeHmrPort} instead.`);
  }

  // Vite integration in development mode
  if (!isProduction) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true"
          ? false
          : {
              host: "127.0.0.1",
              port: runtimeHmrPort,
              clientPort: runtimeHmrPort,
            },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving static built files in dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    // SPA fallback handling
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Fallback handle for any uncaught route
  app.use((err: any, req: any, res: any, next: any) => {
    console.error("Server execution error:", err);
    res.status(500).send("Execution failure on Express server routing.");
  });

  // Listen on PORT 3000 as configured by infrastructure
  const server = app.listen(runtimePort, "0.0.0.0", () => {
    console.log(`[FULL-STACK PLATFORM] Studies portal online on port ${runtimePort}`);
    console.log(`[INFRA ingress] Serving at 0.0.0.0:${runtimePort} for container routing.`);
  });

  server.on("error", (error: any) => {
    if (error?.code === "EADDRINUSE") {
      console.error(
        `[STARTUP ERROR] Port ${runtimePort} is already in use. ` +
        `Set PORT to another value before running the app. Example in PowerShell: $env:PORT=3001; npm run dev`
      );
      return;
    }

    console.error("[STARTUP ERROR] Failed to boot Express server.", error);
  });
}

bootPlatform();
