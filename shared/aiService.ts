import { GoogleGenAI } from "@google/genai";

export class AiServiceError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "AiServiceError";
    this.statusCode = statusCode;
  }
}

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

function getGeminiClientOrThrow(unavailableMessage: string) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new AiServiceError(503, unavailableMessage);
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "plataforma-cpa-netlify",
      },
    },
  });
}

export async function answerPergunta(prompt: string, historicoText?: string) {
  const ai = getGeminiClientOrThrow(
    "O serviço de Inteligência Artificial está temporariamente indisponível. Configure a variável GEMINI_API_KEY na Netlify."
  );

  const formattedHistory = historicoText || "";
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `${inlineApostilaContext}\n\nHistórico Recente da Conversa:\n${formattedHistory}\n\nDúvida Nova do Aluno:\n${prompt}\n\nTutor IA, dê uma resposta didática, direta em português, relacionando com o mercado financeiro e inspirando o aluno a virar um Tubarão:`,
  });

  return { answer: response.text };
}

export async function generateQuestion(assunto: string, moduloNum?: number | string) {
  const ai = getGeminiClientOrThrow(
    "Chave de IA não configurada. Ative a variável GEMINI_API_KEY na Netlify para gerar questões."
  );

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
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
      responseMimeType: "application/json",
    },
  });

  const questionData = JSON.parse(response.text || "{}");
  return { ...questionData, modulo: Number(moduloNum || 1), tipo: "gerada_ia" };
}

export async function generateFlashcard(conceito: string) {
  const ai = getGeminiClientOrThrow(
    "O serviço de Inteligência Artificial necessita da variável GEMINI_API_KEY na Netlify."
  );

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `${inlineApostilaContext}\n\nCom base no conceito "${conceito}", crie um flashcard estilo Anki para fixação de memorização da CPA ANBIMA.
Retorne rigorosamente um objeto JSON contendo:
{
  "pergunta": "Pergunta desafiadora de fixação...",
  "resposta": "Resposta sintética, precisa e condensadora do pilar ético correspondente..."
}`,
    config: {
      responseMimeType: "application/json",
    },
  });

  const cardData = JSON.parse(response.text || "{}");
  return { ...cardData, tipo: "gerado_ia" };
}

export async function generateSummary(assunto: string) {
  const ai = getGeminiClientOrThrow(
    "Gemini API desativada. Configure a variável GEMINI_API_KEY na Netlify para usar resumos com IA."
  );

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `${inlineApostilaContext}\n\nGere um resumo executivo ultra condensado em tópicos rápidos, ricos, didáticos e de alta retenção visual sobre o assunto: "${assunto}". Use bullet points marcantes e ícones simples de progresso. Retorne no formato Markdown limpo.`,
  });

  return { resume: response.text };
}
