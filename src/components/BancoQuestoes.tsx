/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Question, UserProgress } from '../types';
import { 
  Search, 
  Sparkles, 
  Star, 
  CheckCircle2, 
  XCircle, 
  PlusCircle, 
  RefreshCw,
  BookOpen,
  Info,
  Layers,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

interface BancoQuestoesProps {
  initialQuestions: Question[];
  progress: UserProgress;
  onSaveQuestionAnswer: (questionId: string, answer: string, correct: boolean) => void;
  onToggleQuestionFavorite: (questionId: string) => void;
  onAddNewGeneratedQuestion: (newQ: Question) => void;
}

type FilterType = 'todos' | 'answered' | 'unanswered' | 'incorrect' | 'favorite' | 'review';

export default function BancoQuestoes({
  initialQuestions,
  progress,
  onSaveQuestionAnswer,
  onToggleQuestionFavorite,
  onAddNewGeneratedQuestion
}: BancoQuestoesProps) {
  // Filtros de questões
  const [currentModuleFilter, setCurrentModuleFilter] = useState<number | 'todos'>('todos');
  const [currentStatusFilter, setCurrentStatusFilter] = useState<FilterType>('todos');
  const [searchQuery, setSearchTerm] = useState('');
  
  // States da geração por IA de questões
  const [aiTopic, setAiTopic] = useState('');
  const [targetModulo, setTargetModulo] = useState<number>(1);
  const [generatingQuestion, setGeneratingQuestion] = useState(false);
  const [aiError, setAiError] = useState('');

  // Computar todas as questões injetando estados salvos do localStorage
  const allQuestions = useMemo(() => {
    return initialQuestions.map(q => {
      const savedAnswer = progress.respostasSalvas[q.id];
      const isFavorite = progress.questoesFavoritas.includes(q.id);
      
      let status: 'correct' | 'incorrect' | 'unanswered' = 'unanswered';
      if (savedAnswer) {
        status = savedAnswer.correct ? 'correct' : 'incorrect';
      }

      // Estimar nível de dificuldade de forma estável baseada no ID da questão
      let dificuldade: 'Fácil' | 'Médio' | 'Difícil' = 'Médio';
      if (q.modulo === 1) dificuldade = 'Fácil';
      else if (q.modulo === 3) dificuldade = 'Médio';
      else if (q.modulo === 2 || q.modulo === 4) {
        dificuldade = q.enunciado.length % 2 === 0 ? 'Difícil' : 'Médio';
      }

      // Estimar a teoria relacionada com base no texto
      let teoriaRelacionada = "Fundamentação de Suitability e Princípios Éticos da Certificação";
      if (q.modulo === 1) teoriaRelacionada = "Composição do Sistema Financeiro Nacional (SFN) e atribuições do Banco Central (BACEN) e CVM.";
      else if (q.modulo === 2) teoriaRelacionada = "Títulos públicos (LFT, LTN, NTN), debêntures, Fundos de Investimento e regras de marcação a mercado.";
      else if (q.modulo === 3) teoriaRelacionada = "Conduta ética, Prevenção à Lavagem de Dinheiro (PLD/COAF) e classificação de perfil de investidor (API).";
      else if (q.modulo === 4) teoriaRelacionada = "Novas fronteiras fiduciárias: Critérios de investimento sustentável (ESG) e regulamentos de ativos virtuais.";

      return {
        ...q,
        userAnswer: savedAnswer?.answer,
        status,
        favorito: isFavorite,
        dificuldade,
        teoriaRelacionada
      };
    });
  }, [initialQuestions, progress.respostasSalvas, progress.questoesFavoritas]);

  // Filtrar o banco de questões
  const filteredQuestions = useMemo(() => {
    return allQuestions.filter(q => {
      const matchMod = currentModuleFilter === 'todos' || q.modulo === currentModuleFilter;
      
      let matchStatus = true;
      if (currentStatusFilter === 'answered') {
        matchStatus = q.status !== 'unanswered';
      } else if (currentStatusFilter === 'unanswered') {
        matchStatus = q.status === 'unanswered';
      } else if (currentStatusFilter === 'incorrect') {
        matchStatus = q.status === 'incorrect';
      } else if (currentStatusFilter === 'favorite') {
        matchStatus = !!q.favorito;
      } else if (currentStatusFilter === 'review') {
        matchStatus = q.status === 'incorrect' || !!q.favorito;
      }

      const matchSearch = searchQuery.trim() === '' || 
        q.enunciado.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.explicacao.toLowerCase().includes(searchQuery.toLowerCase());

      return matchMod && matchStatus && matchSearch;
    });
  }, [allQuestions, currentModuleFilter, currentStatusFilter, searchQuery]);

  // Enviar resposta à questão fiduciariamente
  const handleAnswerQuestion = (q: Question, key: string) => {
    const isCorrect = q.correta === key;
    onSaveQuestionAnswer(q.id, key, isCorrect);
  };

  // Gerar nova questão por IA associando ao backend
  const handleGenerateAiQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;

    setGeneratingQuestion(true);
    setAiError('');
    try {
      const res = await fetch('/api/ia/gerar-questao', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          assunto: aiTopic,
          moduloNum: targetModulo
        })
      });

      if (!res.ok) {
        throw new Error('Falha ao acionar servidor do Gemini.');
      }

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      onAddNewGeneratedQuestion({
        id: `q_user_ia_${Date.now()}`,
        modulo: Number(targetModulo),
        enunciado: data.enunciado || `Questão inédita sobre ${aiTopic}`,
        alternativas: data.alternativas || [
          { key: 'A', text: 'Opção A correta.' },
          { key: 'B', text: 'Opção B.' },
          { key: 'C', text: 'Opção C.' },
          { key: 'D', text: 'Opção D.' }
        ],
        correta: data.correta || 'A',
        explicacao: data.explicacao || 'Definição do rito gerado via inteligência de banco.',
        tipo: 'gerada_ia',
        pagina: 144
      });

      setAiTopic('');
      setCurrentModuleFilter(Number(targetModulo));
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Erro de comunicação ao acionar assistência de IA.');
    } finally {
      setGeneratingQuestion(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="cpa-banco-questoes">
      {/* Bloco Superior - Buscas e Filtros do Aluno */}
      <div className="bg-white p-5 rounded-2xl border border-slate-150 space-y-5 shadow-xs">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2 text-slate-850 font-bold">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h1 className="text-sm font-extrabold uppercase font-mono tracking-wider">Banco Analítico de Questões CPA</h1>
          </div>
          <span className="text-xs font-mono text-slate-450 bg-slate-50 border border-slate-100 py-1 px-3 rounded-full">
            Filtradas: <b>{filteredQuestions.length}</b> questões listadas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Busca por Texto */}
          <div className="flex items-center gap-2 text-slate-600 border border-slate-200 px-3 py-2 bg-slate-50 rounded-xl focus-within:bg-white transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Buscar termo na questão..."
              className="text-xs outline-none bg-transparent w-full"
              value={searchQuery}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filtro Módulo */}
          <select
            value={currentModuleFilter}
            onChange={(e) => setCurrentModuleFilter(e.target.value === 'todos' ? 'todos' : Number(e.target.value))}
            className="text-xs text-slate-600 border border-slate-200 px-3 py-2 bg-slate-50 rounded-xl outline-none cursor-pointer focus:bg-white"
          >
            <option value="todos">Todos os Módulos da CPA</option>
            <option value={1}>Módulo 1: Estrutura do SFN</option>
            <option value={2}>Módulo 2: Produtos do Mercado Financeiro</option>
            <option value={3}>Módulo 3: Relacionamento com o Cliente</option>
            <option value={4}>Módulo 4: Inovação e ESG/DeFi</option>
          </select>

          {/* Filtro Status Avançado do Usuário */}
          <select
            value={currentStatusFilter}
            onChange={(e) => setCurrentStatusFilter(e.target.value as FilterType)}
            className="text-xs text-slate-600 border border-slate-200 px-3 py-2 bg-slate-50 rounded-xl outline-none cursor-pointer focus:bg-white"
          >
            <option value="todos">Todas as Questões</option>
            <option value="answered">Respondidas</option>
            <option value="unanswered">Não Respondidas</option>
            <option value="incorrect">Incorretas (Foco de Erros)</option>
            <option value="favorite">Favoritadas</option>
            <option value="review">Revisão Sugerida</option>
          </select>

          {/* Atalho Rápido para Questão Favorito de Revisão */}
          <div className="flex items-center justify-center bg-blue-50/50 border border-blue-100 rounded-xl p-2 gap-2 text-xs">
            <span className="text-[10px] font-mono text-blue-700 font-bold uppercase">Meta de Aprovação: 70%</span>
          </div>
        </div>
      </div>

      {/* Grid: Lista de Questões vs Gerador IA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista de Questões (2/3 colunas) */}
        <div className="lg:col-span-2 space-y-6">
          {filteredQuestions.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl text-center border border-slate-150 flex flex-col items-center justify-center space-y-4">
              <AlertTriangle className="w-12 h-12 text-slate-350" />
              <h3 className="text-base font-bold text-slate-700">Nenhuma questão encontrada</h3>
              <p className="text-xs text-slate-450 max-w-sm">Use outros filtros ou ordens acima para listar as premissas regulatórias fiduciárias necessárias.</p>
            </div>
          ) : (
            filteredQuestions.map((q, qIdx) => {
              const isAnswered = q.status !== 'unanswered';
              const isCorrect = q.status === 'correct';

              return (
                <div 
                  key={q.id} 
                  id={`questao-card-${q.id}`}
                  className={`bg-white rounded-3xl p-6 md:p-8 border transition-all duration-300 space-y-6 shadow-xs ${
                    isAnswered 
                      ? isCorrect 
                        ? 'border-emerald-200 bg-emerald-50/5' 
                        : 'border-red-200 bg-red-50/5'
                      : 'border-slate-150'
                  }`}
                >
                  {/* Linha Cabeçalho do Card */}
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                        MÓDULO {q.modulo}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                        DIFICULDADE: {q.dificuldade}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {q.tipo === 'extraida' ? `Questão Oficial` : 'Questão Inédita IA'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onToggleQuestionFavorite(q.id)}
                        className="p-1.5 px-2.5 rounded-xl text-slate-400 hover:text-amber-500 hover:bg-slate-50 transition-all flex items-center gap-1.5 text-[10px] font-semibold cursor-pointer border border-transparent hover:border-slate-150"
                      >
                        <Star className={`w-3.5 h-3.5 ${q.favorito ? 'fill-current text-amber-500' : ''}`} />
                        {q.favorito ? 'Favoritada' : 'Favoritar'}
                      </button>
                    </div>
                  </div>

                  {/* Enunciado */}
                  <p className="text-slate-800 text-xs md:text-sm font-semibold leading-relaxed whitespace-pre-wrap font-sans">
                    {q.enunciado}
                  </p>

                  {/* Alternativas */}
                  <div className="space-y-3" id={`alternativas-${q.id}`}>
                    {q.alternativas.map(alt => {
                      const isSelected = q.userAnswer === alt.key;
                      const isOptionCorreta = q.correta === alt.key;

                      let buttonClass = "w-full text-left p-3.5 rounded-xl border transition-all text-xs flex items-start gap-3 outline-none cursor-pointer ";
                      if (isAnswered) {
                        if (isOptionCorreta) {
                          buttonClass += "bg-emerald-500/10 border-emerald-500 text-emerald-800 font-semibold";
                        } else if (isSelected) {
                          buttonClass += "bg-red-500/10 border-red-500 text-red-800";
                        } else {
                          buttonClass += "border-slate-100 text-slate-450 opacity-60";
                        }
                      } else {
                        buttonClass += "border-slate-150 hover:bg-slate-50 hover:border-slate-350 text-slate-600 active:bg-slate-100";
                      }

                      return (
                        <button
                          key={alt.key}
                          onClick={() => !isAnswered && handleAnswerQuestion(q, alt.key)}
                          className={buttonClass}
                          disabled={isAnswered}
                        >
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border text-[10px] font-bold ${
                            isAnswered 
                              ? isOptionCorreta 
                                ? 'bg-emerald-550 border-none text-white' 
                                : isSelected 
                                  ? 'bg-red-550 border-none text-white' 
                                  : 'bg-slate-100 text-slate-400'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}>
                            {alt.key}
                          </span>
                          <span className="leading-relaxed">{alt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Detalhes de Conclusão de Questão */}
                  {isAnswered && (
                    <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-150 space-y-4 animate-fade-in text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-150 pb-2.5">
                        <div className="flex items-center gap-2">
                          {isCorrect ? (
                            <span className="flex items-center gap-1.5 font-bold text-emerald-600 font-mono text-[11px] uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Correta!
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 font-bold text-red-500 font-mono text-[11px] uppercase tracking-wider bg-red-50 px-2 py-0.5 rounded-md">
                              <XCircle className="w-3.5 h-3.5 text-red-550" /> Incorreta!
                            </span>
                          )}
                          <span className="text-slate-500 font-mono text-[10px] font-bold">
                            Gabarito Oficial: Letra {q.correta}
                          </span>
                        </div>
                        <span className="text-[9.5px] font-mono text-slate-450 font-bold uppercase">MÓDULO DE CERTIFICAÇÃO CPA</span>
                      </div>
                      
                      {/* Explicação */}
                      <div className="space-y-1.5 text-slate-700 leading-relaxed font-sans">
                        <p className="font-extrabold text-slate-850 flex items-center gap-1 text-[11px] uppercase tracking-wider font-mono">
                          <Info className="w-3.5 h-3.5 text-blue-650" /> Explicação Detalhada do Gabarito:
                        </p>
                        <p className="italic bg-white p-3.5 border border-slate-100 rounded-xl leading-normal text-slate-700">{q.explicacao}</p>
                      </div>

                      {/* Teoria Relacionada */}
                      <div className="space-y-1.5 text-slate-700 leading-relaxed font-sans">
                        <p className="font-extrabold text-slate-850 flex items-center gap-1 text-[11px] uppercase tracking-wider font-mono">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Diretrizes e Teoria Relacionada da Prova:
                        </p>
                        <p className="leading-normal font-medium text-slate-650 bg-amber-50/20 p-2.5 border border-amber-100/50 rounded-lg">{q.teoriaRelacionada}</p>
                      </div>

                      {/* Nível de Dificuldade de Fixação */}
                      <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 font-mono">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Relevância Estatística do CPA Plataform Study: Alta probabilidade de lances similares.</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Gerador IA de Questões novas (1/3 coluna) */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-150 space-y-4 text-xs shadow-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
              <h2 className="text-sm font-bold text-slate-800">Criação Instantânea</h2>
            </div>
            
            <p className="text-slate-500 leading-relaxed">
              Faltou questões no banco? Digite qualquer sigla (ex. "VPL", "PGBL", "CVM") e a IA do Gemini criará uma questão de simulado sob as diretrizes reais para você responder na hora.
            </p>

            <form onSubmit={handleGenerateAiQuestion} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Assunto ou Sigla Financeira</label>
                <input
                  type="text"
                  placeholder="Exemplo: Marcação a Mercado, CVM 175..."
                  className="w-full border border-slate-200 outline-none rounded-xl p-3 bg-slate-50 focus:border-slate-300 focus:bg-white transition-all text-xs font-semibold"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  disabled={generatingQuestion}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Mapear para Módulo</label>
                <select
                  value={targetModulo}
                  onChange={(e) => setTargetModulo(Number(e.target.value))}
                  className="w-full border border-slate-200 outline-none rounded-xl p-3 bg-slate-50 text-xs cursor-pointer focus:bg-white"
                  disabled={generatingQuestion}
                >
                  <option value={1}>Módulo 1: Estrutura do SFN</option>
                  <option value={2}>Módulo 2: Produtos do Mercado Financeiro</option>
                  <option value={3}>Módulo 3: Relacionamento com o Cliente</option>
                  <option value={4}>Módulo 4: Inocação e ESG/DeFi</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold p-3.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:shadow-none cursor-pointer"
                disabled={generatingQuestion || !aiTopic.trim()}
              >
                {generatingQuestion ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Consultando apostila...
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    Gerar Inédita por IA
                  </>
                )}
              </button>
            </form>

            {aiError && (
              <p className="text-[10px] text-red-500 leading-relaxed bg-red-50 p-3 rounded-lg border border-red-105">
                {aiError}
              </p>
            )}
          </div>

          <div className="bg-[#0F172A] text-white p-6 rounded-3xl border border-slate-850 shadow-xs">
            <h3 className="text-[10px] font-bold text-blue-400 mb-2 font-mono uppercase tracking-wider">Metodologia do CPA Plataform Study</h3>
            <p className="text-[11px] text-slate-350 leading-relaxed">
              O domínio das diretrizes vem da exaustiva resolução de lances. Analise o gabarito detalhado em caso de erro fiduciário para reconfigurar seus mapas conceituais rapidamente.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
