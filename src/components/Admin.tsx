/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Module, Question, Flashcard, GlossaryItem, Lesson } from '../types';
import { 
  Settings, 
  PlusCircle, 
  Upload, 
  HelpCircle, 
  BrainCircuit, 
  BookOpen, 
  Sparkles,
  FileCode,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface AdminProps {
  onAddNewGeneratedQuestion: (newQ: Question) => void;
  onAddCustomFlashcard: (fc: { pergunta: string; resposta: string; modulo: number }) => void;
  onAddNewGlossaryItem: (item: GlossaryItem) => void;
}

export default function Admin({ 
  onAddNewGeneratedQuestion, 
  onAddCustomFlashcard,
  onAddNewGlossaryItem
}: AdminProps) {
  // Estado para aba administrativa ativa: 'questao' | 'flashcard' | 'glossario' | 'import'
  const [adminTab, setAdminTab] = useState<'questao' | 'flashcard' | 'glossario' | 'import'>('questao');

  // Logs de Sucesso/Alerta
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Estados Form: Nova Questão
  const [qEnunciado, setQEnunciado] = useState('');
  const [qModulo, setQModulo] = useState<number>(1);
  const [qAltA, setQAltA] = useState('');
  const [qAltB, setQAltB] = useState('');
  const [qAltC, setQAltC] = useState('');
  const [qAltD, setQAltD] = useState('');
  const [qCorreta, setQCorreta] = useState('A');
  const [qExplicacao, setQExplicacao] = useState('');

  // 2. Estados Form: Novo Flashcard
  const [fPergunta, setFPergunta] = useState('');
  const [fResposta, setFResposta] = useState('');
  const [fModulo, setFModulo] = useState<number>(1);

  // 3. Estados Form: Novo Termo do Glossário
  const [gSigla, setGSigla] = useState('');
  const [gSignificado, setGSignificado] = useState('');
  const [gContexto, setGContexto] = useState('');

  // 4. Estado Form: Importar JSON
  const [jsonPayload, setJsonPayload] = useState('');

  const triggerFeedback = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setFeedbackMsg('');
      setTimeout(() => setErrorMsg(''), 4000);
    } else {
      setFeedbackMsg(msg);
      setErrorMsg('');
      setTimeout(() => setFeedbackMsg(''), 4000);
    }
  };

  // Rito de salvar nova questão via formulário
  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qEnunciado.trim() || !qAltA.trim() || !qAltB.trim() || !qAltC.trim() || !qAltD.trim()) {
      triggerFeedback('Preencha os campos obrigatórios e alternativas de A a D.', true);
      return;
    }

    onAddNewGeneratedQuestion({
      id: `q_admin_${Date.now()}`,
      modulo: Number(qModulo),
      tipo: 'admin_injected',
      enunciado: qEnunciado,
      alternativas: [
        { key: 'A', text: qAltA },
        { key: 'B', text: qAltB },
        { key: 'C', text: qAltC },
        { key: 'D', text: qAltD }
      ],
      correta: qCorreta,
      explicacao: qExplicacao || 'Definição e fundamentação administrativa correspondente.',
      pagina: 144
    });

    // Limpar formulário de questão
    setQEnunciado('');
    setQAltA('');
    setQAltB('');
    setQAltC('');
    setQAltD('');
    setQExplicacao('');
    triggerFeedback('Nova questão adicionada com sucesso ao banco!');
  };

  // Rito de salvar novo card via formulário
  const handleSaveFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fPergunta.trim() || !fResposta.trim()) {
      triggerFeedback('Preencha a pergunta e reposta do flashcard.', true);
      return;
    }

    onAddCustomFlashcard({
      pergunta: fPergunta,
      resposta: fResposta,
      modulo: Number(fModulo)
    });

    setFPergunta('');
    setFResposta('');
    triggerFeedback('Novo flashcard adicionado ao deck de revisão!');
  };

  // Rito de salvar novo termo do glossário
  const handleSaveGlossary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gSigla.trim() || !gSignificado.trim() || !gContexto.trim()) {
      triggerFeedback('Preencha todos os campos do termo do glossário.', true);
      return;
    }

    onAddNewGlossaryItem({
      sigla: gSigla.toUpperCase(),
      significado: gSignificado,
      contexto: gContexto
    });

    setGSigla('');
    setGSignificado('');
    setGContexto('');
    triggerFeedback('Novo termo incorporado com sucesso ao glossário inteligente!');
  };

  // Importar JSON em lotes de questões, flashcards ou glossário
  const handleImportJson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonPayload.trim()) {
      triggerFeedback('Cole um JSON válido antes de clicar em Importar.', true);
      return;
    }

    try {
      const parsed = JSON.parse(jsonPayload);

      // 1. Importar questões em lote
      if (parsed.questoes && Array.isArray(parsed.questoes)) {
        parsed.questoes.forEach((q: any) => {
          onAddNewGeneratedQuestion({
            id: q.id || `q_imported_${Date.now()}_${Math.random()}`,
            modulo: q.modulo || 1,
            tipo: q.tipo || 'imported',
            enunciado: q.enunciado || '',
            alternativas: q.alternativas || [],
            correta: q.correta || 'A',
            explicacao: q.explicacao || 'Resolução importada.',
            pagina: q.pagina || 144
          });
        });
        triggerFeedback(`Importado com sucesso: ${parsed.questoes.length} questões.`);
      }

      // 2. Importar flashcards em lote
      else if (parsed.flashcards && Array.isArray(parsed.flashcards)) {
        parsed.flashcards.forEach((fc: any) => {
          onAddCustomFlashcard({
            pergunta: fc.pergunta || '',
            resposta: fc.resposta || '',
            modulo: fc.modulo || 1
          });
        });
        triggerFeedback(`Importado com sucesso: ${parsed.flashcards.length} flashcards.`);
      }

      // 3. Importar glossário
      else if (parsed.glossario && Array.isArray(parsed.glossario)) {
        parsed.glossario.forEach((term: any) => {
          onAddNewGlossaryItem({
            sigla: term.sigla || '',
            significado: term.significado || '',
            contexto: term.contexto || ''
          });
        });
        triggerFeedback(`Importado com sucesso: ${parsed.glossario.length} termos ao glossário.`);
      } else {
        throw new Error('O JSON colado não segue nenhum dos esquemas esperados de lote.');
      }

      setJsonPayload('');
    } catch (err: any) {
      console.error(err);
      triggerFeedback(err.message || 'Falha ao processar o JSON. Certifique-se de que a estrutura esteja correta.', true);
    }
  };

  return (
    <div className="space-y-8" id="cpa-admin-workspace">
      {/* Quadro Superior */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" /> Área de Administração e Customização
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Expanda o acervo de estudos da plataforma adicionando novas aulas, perguntas e siglas ou realizando uploads integradores em lote.
          </p>
        </div>
      </div>

      {/* Alertas Fiduciários */}
      {feedbackMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 text-xs leading-relaxed max-w-xl mx-auto shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <p>{feedbackMsg}</p>
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center gap-3 text-xs leading-relaxed max-w-xl mx-auto shadow-sm">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Abas e Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Barra Lateral Admin de Abas */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-4 space-y-2 h-fit text-xs">
          <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-3 px-2">Ações de Gestão</h3>
          
          <button
            onClick={() => setAdminTab('questao')}
            className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${
              adminTab === 'questao' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> Nova Questão
          </button>
          
          <button
            onClick={() => setAdminTab('flashcard')}
            className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${
              adminTab === 'flashcard' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BrainCircuit className="w-4 h-4" /> Novo Flashcard
          </button>

          <button
            onClick={() => setAdminTab('glossario')}
            className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${
              adminTab === 'glossario' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Novo Termo Glossário
          </button>

          <button
            onClick={() => setAdminTab('import')}
            className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${
              adminTab === 'import' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Upload className="w-4 h-4" /> Importar JSON Lote
          </button>
        </div>

        {/* Formulário Ativo */}
        <div className="lg:col-span-3 bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 min-h-[400px] text-xs">
          
          {/* Aba 1: Questão */}
          {adminTab === 'questao' && (
            <form onSubmit={handleSaveQuestion} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Adicionar Nova Questão ao Banco</h3>
                <p className="text-slate-400">Escreva uma questão de múltipla escolha com alternativas A, B, C e D.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Enunciado */}
                <div className="md:col-span-3 space-y-1.5">
                  <label className="font-bold text-slate-700">Enunciado da Questão *</label>
                  <textarea
                    rows={4}
                    placeholder="Digite o enunciado detalhado da pergunta do exame..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white focus:border-slate-300"
                    value={qEnunciado}
                    onChange={(e) => setQEnunciado(e.target.value)}
                    required
                  />
                </div>

                {/* Alternativas A e B */}
                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa A *</label>
                  <input
                    type="text"
                    placeholder="Opção A..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800"
                    value={qAltA}
                    onChange={(e) => setQAltA(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa B *</label>
                  <input
                    type="text"
                    placeholder="Opção B..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800"
                    value={qAltB}
                    onChange={(e) => setQAltB(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa C *</label>
                  <input
                    type="text"
                    placeholder="Opção C..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800"
                    value={qAltC}
                    onChange={(e) => setQAltC(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa D *</label>
                  <input
                    type="text"
                    placeholder="Opção D..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800"
                    value={qAltD}
                    onChange={(e) => setQAltD(e.target.value)}
                    required
                  />
                </div>

                {/* Modulo e Correta */}
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Associar ao Módulo *</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50"
                    value={qModulo}
                    onChange={(e) => setQModulo(Number(e.target.value))}
                  >
                    <option value={1}>Módulo 1: Estrutura do SFN</option>
                    <option value={2}>Módulo 2: Produtos do Mercado Financeiro</option>
                    <option value={3}>Módulo 3: Relacionamento com o Cliente</option>
                    <option value={4}>Módulo 4: Inovação e ESG/DeFi</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Alternativa Correta *</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50"
                    value={qCorreta}
                    onChange={(e) => setQCorreta(e.target.value)}
                  >
                    <option value="A">Alternativa A</option>
                    <option value="B">Alternativa B</option>
                    <option value="C">Alternativa C</option>
                    <option value="D">Alternativa D</option>
                  </select>
                </div>

                {/* Explicação detalhada */}
                <div className="md:col-span-3 space-y-1.5">
                  <label className="font-bold text-slate-700">Explicação / Fundamentação Técnica</label>
                  <textarea
                    rows={3}
                    placeholder="Digite a justificativa detalhada que ampara o gabarito oficial..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white"
                    value={qExplicacao}
                    onChange={(e) => setQExplicacao(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer"
              >
                Adicionar Questão
              </button>
            </form>
          )}

          {/* Aba 2: Flashcard */}
          {adminTab === 'flashcard' && (
            <form onSubmit={handleSaveFlashcard} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Adicionar Novo Flashcard Anki</h3>
                <p className="text-slate-400">Escreva um cartão com pergunta objetiva na frente e resposta curta explicadora no verso.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Pergunta da Frente *</label>
                  <input
                    type="text"
                    placeholder="Exemplo: Qual a diferença do PGBL e VGBL?"
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white"
                    value={fPergunta}
                    onChange={(e) => setFPergunta(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Resposta do Verso *</label>
                  <textarea
                    rows={3}
                    placeholder="Digite a definição direta de fixação..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white"
                    value={fResposta}
                    onChange={(e) => setFResposta(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5 w-full md:w-1/3">
                  <label className="font-bold text-slate-700">Módulo Correspondente</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50"
                    value={fModulo}
                    onChange={(e) => setFModulo(Number(e.target.value))}
                  >
                    <option value={1}>Módulo 1: Estrutura do SFN</option>
                    <option value={2}>Módulo 2: Produtos do Mercado Financeiro</option>
                    <option value={3}>Módulo 3: Relacionamento com o Cliente</option>
                    <option value={4}>Módulo 4: Inovação e ESG/DeFi</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer"
              >
                Criar Flashcard
              </button>
            </form>
          )}

          {/* Aba 3: Glossário */}
          {adminTab === 'glossario' && (
            <form onSubmit={handleSaveGlossary} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Adicionar Termo ou Sigla ao Glossário</h3>
                <p className="text-slate-400">Insira abreviações financeiras como BACEN, SFN ou DDA com definições conceituais.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Sigla (ex: COAF) *</label>
                  <input
                    type="text"
                    placeholder="COAF..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white"
                    value={gSigla}
                    onChange={(e) => setGSigla(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Significado Literário (ex: Conselho de Controle de Atividades Financeiras) *</label>
                  <input
                    type="text"
                    placeholder="Significado por extenso..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white"
                    value={gSignificado}
                    onChange={(e) => setGSignificado(e.target.value)}
                    required
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="font-bold text-slate-700">Definição Contextual da Apostila *</label>
                  <textarea
                    rows={4}
                    placeholder="Descreva a atuação fiduciária e limites que amparam a sigla nos mercados de moedas ou capitais..."
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white"
                    value={gContexto}
                    onChange={(e) => setGContexto(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer"
              >
                Adicionar Termo
              </button>
            </form>
          )}

          {/* Aba 4: Importação JSON Lote */}
          {adminTab === 'import' && (
            <form onSubmit={handleImportJson} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Importação de Lote em Massa via JSON</h3>
                <p className="text-slate-400">Cole um bloco estruturado de objetos JSON para popular instantaneamente simulados, flashcards ou glossário fiduciário.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 text-slate-650 leading-relaxed font-mono text-[10px] space-y-2 border border-slate-100">
                  <p className="font-bold text-slate-800">Formato Correto do Lote de Carga:</p>
                  <p>Para Questões: <code className="bg-slate-200 px-1 rounded">{"{ \"questoes\": [ { \"modulo\": 1, \"enunciado\": \"...\", \"alternativas\": [ {\"key\":\"A\",\"text\":\"...\"} ], \"correta\": \"A\", \"explicacao\": \"...\" } ] }"}</code></p>
                  <p>Para Flashcards: <code className="bg-slate-200 px-1 rounded">{"{ \"flashcards\": [ { \"modulo\": 1, \"pergunta\": \"...\", \"resposta\": \"...\" } ] }"}</code></p>
                  <p>Para Glossário: <code className="bg-slate-200 px-1 rounded">{"{ \"glossario\": [ { \"sigla\": \"...\", \"significado\": \"...\", \"contexto\": \"...\" } ] }"}</code></p>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-blue-600" /> Bloco JSON de Carga *
                  </label>
                  <textarea
                    rows={8}
                    placeholder='{ "questoes": [ ... ] }'
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 font-mono focus:bg-white"
                    value={jsonPayload}
                    onChange={(e) => setJsonPayload(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer"
              >
                Importar Bloco em Massa
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
