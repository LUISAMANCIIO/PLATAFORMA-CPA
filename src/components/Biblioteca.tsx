/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Module, Lesson, UserProgress, Question, Flashcard, DomainLevel } from '../types';
import { 
  BookOpen, 
  BookMarked, 
  BrainCircuit, 
  FileText, 
  CheckCircle, 
  Clock, 
  Search, 
  Sparkles, 
  HelpCircle, 
  Lightbulb,
  BookmarkCheck,
  Star,
  RefreshCw,
  ChevronRight,
  ShieldCheck,
  Flag
} from 'lucide-react';

interface BibliotecaProps {
  modules: Module[];
  progress: UserProgress;
  onToggleLessonCompletion: (lessonId: string) => void;
  onNavigate: (aba: string) => void;
  onAddCustomFlashcard: (q: { pergunta: string; resposta: string; modulo: number }) => void;
  questions: Question[];
  flashcards: Flashcard[];
  onSaveQuestionAnswer: (questionId: string, answer: string, correct: boolean) => void;
  onUpdateFlashcardDomain: (flashcardId: string, domain: DomainLevel) => void;
  onToggleFlashcardFavorite: (flashcardId: string) => void;
  onToggleQuestionFavorite: (questionId: string) => void;
}

export default function Biblioteca({ 
  modules, 
  progress, 
  onToggleLessonCompletion, 
  onNavigate, 
  onAddCustomFlashcard,
  questions,
  flashcards,
  onSaveQuestionAnswer,
  onUpdateFlashcardDomain,
  onToggleFlashcardFavorite,
  onToggleQuestionFavorite
}: BibliotecaProps) {
  const [selectedModule, setSelectedModule] = useState<Module>(modules[0]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(modules[0].aulas[0]);
  const [searchQuery, setSearchTerm] = useState('');
  
  // Inteligência Artificial
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loadingAiSummary, setLoadingAiSummary] = useState<boolean>(false);
  const [aiErr, setAiErr] = useState<string>('');

  // Estados para Flashcard Interativo na Biblioteca
  const [activeFlippedCard, setActiveFlippedCard] = useState<string | null>(null);

  // Estados para Questões Interativas de Aula na Biblioteca
  const [localAnswers, setLocalAnswers] = useState<{ [id: string]: string }>({});
  const [questionFeedback, setQuestionFeedback] = useState<{ [id: string]: { evaluated: boolean; correct: boolean } }>({});

  const handleModuleSelect = (mod: Module) => {
    setSelectedModule(mod);
    if (mod.aulas.length > 0) {
      setSelectedLesson(mod.aulas[0]);
      setAiSummary('');
      setAiErr('');
      setLocalAnswers({});
      setQuestionFeedback({});
      setActiveFlippedCard(null);
    }
  };

  // Gerar super resumo por IA para a aula ativa
  const handleRequestAiSummary = async (aula: Lesson) => {
    setLoadingAiSummary(true);
    setAiSummary('');
    setAiErr('');
    try {
      const response = await fetch('/api/ia/gerar-resumo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          aulaId: aula.id,
          assunto: `${aula.titulo} - ${aula.descricao}`
        })
      });

      if (!response.ok) {
        throw new Error('Falha ao comunicar com o servidor do Gemini.');
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiSummary(data.resume);
    } catch (err: any) {
      console.error(err);
      setAiErr(err.message || 'Erro do Gemini. Verifique os Tokens e credenciais instaladas.');
    } finally {
      setLoadingAiSummary(false);
    }
  };

  // Filtragem de busca global rápida de biblioteca
  const filteredModules = useMemo(() => {
    if (!searchQuery.trim()) return modules;
    return modules.map(mod => {
      const aulasBuscadas = mod.aulas.filter(aula => 
        aula.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        aula.descricao.toLowerCase().includes(searchQuery.toLowerCase()) ||
        aula.conteudoCompleto.toLowerCase().includes(searchQuery.toLowerCase())
      );
      return { ...mod, aulas: aulasBuscadas };
    }).filter(mod => mod.aulas.length > 0);
  }, [searchQuery, modules]);

  // Filtrar Flashcards correspondentes ao módulo atual
  const activeModuleFlashcards = useMemo(() => {
    if (!selectedLesson) return [];
    return flashcards.filter(fc => fc.modulo === selectedModule.numero);
  }, [selectedModule, flashcards, selectedLesson]);

  // Filtrar Questões correspondentes ao módulo atual
  const activeModuleQuestions = useMemo(() => {
    if (!selectedLesson) return [];
    return questions.filter(q => q.modulo === selectedModule.numero);
  }, [selectedModule, questions, selectedLesson]);

  // Submeter resposta local
  const selectLocalOption = (qId: string, optionKey: string) => {
    if (questionFeedback[qId]?.evaluated) return;
    setLocalAnswers(prev => ({ ...prev, [qId]: optionKey }));
  };

  const verifyLocalAnswer = (q: Question) => {
    const selected = localAnswers[q.id];
    if (!selected) return;

    const isCorrect = selected === q.correta;
    setQuestionFeedback(prev => ({
      ...prev,
      [q.id]: { evaluated: true, correct: isCorrect }
    }));

    // Comunicar pontuação global de progresso fiduciário no App.tsx
    onSaveQuestionAnswer(q.id, selected, isCorrect);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-fade-in" id="cpa-biblioteca">
      
      {/* Navegação de Módulos e Aulas à esquerda (1/4) */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Barra de Busca de Aulas */}
        <div className="bg-white p-4 rounded-2xl border border-slate-150 flex items-center gap-2 shadow-xs">
          <Search className="w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar assunto..." 
            className="w-full text-xs text-slate-650 outline-none bg-transparent font-medium"
            value={searchQuery}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Lista de Módulos */}
        <div className="bg-white rounded-2xl border border-slate-150 p-4 space-y-2.5 shadow-xs">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">Estrutura CPA Plataform Study</h3>
          {(filteredModules.length > 0 ? filteredModules : modules).map((mod) => (
            <button
              key={mod.id}
              onClick={() => handleModuleSelect(mod)}
              className={`w-full text-left p-3 rounded-xl transition-all font-medium text-xs flex flex-col space-y-1.5 cursor-pointer outline-none ${
                selectedModule.id === mod.id 
                  ? 'bg-blue-600 text-white font-bold shadow-xs' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className={`font-mono text-[9px] font-bold uppercase ${selectedModule.id === mod.id ? 'text-blue-150' : 'text-blue-700'}`}>
                MÓDULO 0{mod.numero}
              </span>
              <span className="line-clamp-2 leading-relaxed text-[11px]">{mod.titulo}</span>
            </button>
          ))}
        </div>

        {/* Lista de Aulas do Módulo */}
        <div className="bg-white rounded-2xl border border-slate-150 p-4 space-y-2.5 shadow-xs">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">Tópicos e Aulas</h3>
          {selectedModule.aulas.length === 0 ? (
            <p className="text-xs text-slate-405 py-4 text-center italic">Nenhuma aula nesta busca.</p>
          ) : (
            selectedModule.aulas.map((aula) => {
              const isCompleted = progress.aulasConcluidas.includes(aula.id);
              return (
                <button
                  key={aula.id}
                  onClick={() => {
                    setSelectedLesson(aula);
                    setAiSummary('');
                    setAiErr('');
                    setLocalAnswers({});
                    setQuestionFeedback({});
                    setActiveFlippedCard(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl transition-all text-[11.5px] flex items-center justify-between gap-3 cursor-pointer outline-none ${
                    selectedLesson?.id === aula.id
                      ? 'bg-[#1E293B] text-white font-bold'
                      : 'text-slate-550 hover:bg-slate-50'
                  }`}
                >
                  <span className="leading-tight line-clamp-2">{aula.titulo}</span>
                  {isCompleted ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-slate-300 shrink-0 animate-pulse" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Leitor de Conteúdo Centralizado e Integrado de Estudos (3/4) */}
      <div className="lg:col-span-3 space-y-8">
        {!selectedLesson ? (
          <div className="bg-white p-12 rounded-3xl text-center border border-slate-150 flex flex-col items-center justify-center space-y-4">
            <BookOpen className="w-12 h-12 text-slate-200 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-700">Selecione uma Aula</h3>
            <p className="text-xs text-slate-400">Escolha o tema regulatório que deseja consolidar na barra de navegação à esquerda.</p>
          </div>
        ) : (
          <div className="space-y-8 pb-12">
            
            {/* Bloco Superior da Aula */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-155 space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full uppercase border border-blue-100">
                    MÓDULO {selectedModule.numero} • AULA
                  </span>
                  <h1 className="text-lg md:text-xl font-extrabold text-[#0F172A] mt-2.5 font-serif">{selectedLesson.titulo}</h1>
                </div>

                {/* Ações de Estado */}
                <div className="flex gap-2.5 flex-wrap">
                  <button
                    onClick={() => onToggleLessonCompletion(selectedLesson.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer outline-none border ${
                      progress.aulasConcluidas.includes(selectedLesson.id)
                        ? 'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600'
                        : 'bg-white text-slate-650 hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {progress.aulasConcluidas.includes(selectedLesson.id) ? 'Conclído ✓' : 'Marcar Aula Concluída'}
                  </button>

                  <button
                    onClick={() => handleRequestAiSummary(selectedLesson)}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold p-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer outline-none"
                    disabled={loadingAiSummary}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {loadingAiSummary ? 'Lendo...' : 'Resumo Inteligente'}
                  </button>
                </div>
              </div>

              <p className="text-slate-500 text-xs italic leading-relaxed font-sans">
                {selectedLesson.descricao}
              </p>
            </div>

            {/* Inteligência Artificial - Resumo Dinâmico em Destaque */}
            {(aiSummary || loadingAiSummary || aiErr) && (
              <div className="bg-[#0F172A] rounded-3xl p-6 text-white shadow-xs relative overflow-hidden border border-slate-800 animate-fade-in text-xs">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
                
                <h3 className="text-[11px] font-mono tracking-wider font-bold text-blue-400 flex items-center gap-1.5 mb-3 uppercase">
                  <Sparkles className="w-4 h-4 text-blue-500 animate-spin-slow" /> Síntese Executiva do Assunto por IA
                </h3>

                {loadingAiSummary ? (
                  <div className="space-y-2.5 py-2 animate-pulse">
                    <div className="h-3.5 bg-slate-800 rounded w-1/3"></div>
                    <div className="h-3.5 bg-slate-800 rounded w-3/4"></div>
                    <div className="h-3.5 bg-slate-800 rounded w-5/6"></div>
                  </div>
                ) : aiErr ? (
                  <p className="text-[11px] text-red-300 bg-red-950/20 p-3 rounded-xl border border-red-900/30 leading-relaxed">
                    {aiErr}
                  </p>
                ) : (
                  <div className="leading-relaxed font-sans space-y-2.5 whitespace-pre-wrap text-slate-200">
                    {aiSummary}
                  </div>
                )}
              </div>
            )}

            {/* 1. SEÇÃO: Conteúdo Teórico Completo */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-150 space-y-4">
              <h2 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wider border-b border-slate-100 pb-3 flex items-center gap-1.5">
                <FileText className="w-4.5 h-4.5 text-blue-600" /> 1. Conteúdo Teórico e Regulatório Completo
              </h2>
              <div className="text-xs text-slate-650 leading-relaxed whitespace-pre-wrap space-y-4 font-normal">
                {selectedLesson.conteudoCompleto}
              </div>
            </div>

            {/* 2. SEÇÃO: Resumo Rápido da Aula */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-150 space-y-4">
              <h2 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wider border-b border-slate-100 pb-3 flex items-center gap-1.5">
                <Lightbulb className="w-4.5 h-4.5 text-amber-500" /> 2. Resumo Imediato de Memorização
              </h2>
              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 leading-relaxed text-slate-650 text-xs">
                {selectedLesson.resumo}
              </div>
            </div>

            {/* 3. SEÇÃO: Pontos Críticos e Termos Chave da Aula (Focado na CPA) */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-150 space-y-4">
              <h2 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wider border-b border-slate-100 pb-3 flex items-center gap-1.5">
                <BookmarkCheck className="w-4.5 h-4.5 text-indigo-600" /> 3. Pontos Críticos para a Certificação
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                  <span className="text-[9.5px] font-mono tracking-widest uppercase font-bold text-blue-700">Tópico Quente</span>
                  <p className="text-xs font-bold text-slate-800">Cuidado com pegadinhas de atribuições</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Sempre associe verbos de "Metas, Normas, Regulamentos, Diretrizes" ao Conselho Monetário Nacional (CMN). Se a frase falar em "Aprovar, Fiscalizar, Punir", trata-se de Banco Central (BACEN) ou CVM.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                  <span className="text-[9.5px] font-mono tracking-widest uppercase font-bold text-[#10b981]">Destaque Regratório</span>
                  <p className="text-xs font-bold text-slate-800">Previdência Privada complementar</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    A previdência aberta (PGBL/VGBL vendida nos bancos) é regulada pelo CNSP e fiscalizada pela SUSEP. A previdência fechada (fundos de pensão corporativos de funcionários) cai na PREVIC/CNPC.
                  </p>
                </div>
              </div>
            </div>

            {/* 4. SEÇÃO: Flashcards Disponíveis para Prática Imediata (Anki) */}
            {activeModuleFlashcards.length > 0 && (
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-150 space-y-4 shadow-2xs">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-100 pb-3">
                  <h2 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wider flex items-center gap-1.5">
                    <BrainCircuit className="w-4.5 h-4.5 text-pink-500" /> 4. Flashcards Integrados deste Módulo (Active Recall)
                  </h2>
                  <span className="text-[10px] font-mono text-slate-400">Clique para girar o cartão e revisar fiduciariamente.</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeModuleFlashcards.slice(0, 4).map((fc) => {
                    const isFlipped = activeFlippedCard === fc.id;
                    const isFavorited = progress.flashcardsFavoritos.includes(fc.id);
                    
                    return (
                      <div 
                        key={fc.id}
                        onClick={() => setActiveFlippedCard(isFlipped ? null : fc.id)}
                        className={`p-5 rounded-2xl border text-xs h-36 flex flex-col justify-between transition-all duration-300 cursor-pointer select-none relative ${
                          isFlipped 
                            ? 'bg-slate-900 border-slate-700 text-white shadow-md' 
                            : 'bg-slate-50/50 border-slate-150 text-slate-800 hover:border-slate-350 shadow-2xs'
                        }`}
                      >
                        {/* Indicadores de Tipo */}
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100 border-opacity-10">
                          <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                            isFlipped ? 'bg-indigo-600/30 text-indigo-400' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {isFlipped ? 'Resposta' : 'Pergunta Teórica'}
                          </span>
                          
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFlashcardFavorite(fc.id);
                            }}
                            className={`p-1 rounded outline-none ${isFlipped ? 'text-slate-400' : 'text-slate-400 hover:text-amber-500'}`}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFavorited ? 'fill-amber-500 text-amber-500' : ''}`} />
                          </button>
                        </div>

                        {/* Texto central */}
                        <div className="flex-1 flex items-center justify-center text-center py-2">
                          <p className={`leading-normal font-semibold text-[11px] font-sans ${isFlipped ? 'text-slate-250 italic' : 'text-slate-850'}`}>
                            {isFlipped ? fc.resposta : fc.pergunta}
                          </p>
                        </div>

                        {/* Botões de Estágio do Spaced Repetition se Virado */}
                        {isFlipped ? (
                          <div className="flex justify-between gap-1 mt-2 pt-2 border-t border-slate-800/80">
                            {[
                              { label: 'Errei', val: DomainLevel.HARD, c: 'bg-red-500/20 text-red-400 border border-red-500/20' },
                              { label: 'Fácil', val: DomainLevel.EASY, c: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' }
                            ].map(item => (
                              <button
                                key={item.label}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateFlashcardDomain(fc.id, item.val);
                                  setActiveFlippedCard(null);
                                }}
                                className={`text-[9px] font-bold px-2 py-1 rounded transition-all cursor-pointer ${item.c}`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[9px] text-center text-slate-400 font-bold tracking-widest uppercase mt-1">Toque para Girar</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. SEÇÃO: Questões Imediatas de Aula para Resolução */}
            {activeModuleQuestions.length > 0 && (
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-150 space-y-4 shadow-2xs">
                <h2 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wider border-b border-slate-100 pb-3 flex items-center gap-1.5">
                  <HelpCircle className="w-4.5 h-4.5 text-emerald-550" /> 5. Teste Prático Imediato de Fixação (Múltipla Escolha)
                </h2>

                <div className="space-y-6">
                  {activeModuleQuestions.slice(0, 2).map((q, qIdx) => {
                    const matchedAnswer = localAnswers[q.id] || null;
                    const feedback = questionFeedback[q.id] || null;
                    const isFavorited = progress.questoesFavoritas.includes(q.id);

                    return (
                      <div key={q.id} className="p-4.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[9.5px] font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase border border-blue-100">
                            Exercício {qIdx + 1}
                          </span>
                          
                          <button 
                            onClick={() => onToggleQuestionFavorite(q.id)}
                            className="p-1 text-slate-400 hover:text-amber-500 transition-all cursor-pointer outline-none"
                          >
                            <Star className={`w-3.5 h-3.5 ${isFavorited ? 'fill-amber-500 text-amber-500' : ''}`} />
                          </button>
                        </div>

                        <p className="text-[11.5px] text-slate-800 font-bold leading-relaxed">{q.enunciado}</p>

                        {/* Opções de Escolha */}
                        <div className="space-y-2">
                          {q.alternativas.map(alt => {
                            const isSelected = matchedAnswer === alt.key;
                            const showCorrect = feedback?.evaluated && q.correta === alt.key;
                            const showIncorrect = feedback?.evaluated && isSelected && !feedback.correct;

                            let optStyle = "w-full text-left p-3 rounded-xl border text-[11px] flex items-start gap-2.5 transition-all outline-none cursor-pointer ";
                            if (showCorrect) {
                              optStyle += "bg-emerald-500/10 border-emerald-500 text-emerald-900 font-semibold";
                            } else if (showIncorrect) {
                              optStyle += "bg-red-550/10 border-red-500 text-red-900";
                            } else if (isSelected) {
                              optStyle += "bg-blue-600/10 border-blue-500 text-blue-900 font-semibold";
                            } else {
                              optStyle += "bg-white border-slate-150 hover:bg-slate-50 text-slate-650";
                            }

                            return (
                              <button
                                key={alt.key}
                                onClick={() => selectLocalOption(q.id, alt.key)}
                                className={optStyle}
                                disabled={feedback?.evaluated}
                              >
                                <span className={`w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 border text-[9px] font-bold ${
                                  isSelected 
                                    ? 'bg-blue-600 border-none text-white' 
                                    : 'bg-slate-100 text-slate-400'
                                }`}>
                                  {alt.key}
                                </span>
                                <span>{alt.text}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Botão de Correção em Bloco */}
                        {!feedback?.evaluated ? (
                          <div className="flex justify-end pt-2">
                            <button
                              onClick={() => verifyLocalAnswer(q)}
                              disabled={!matchedAnswer}
                              className={`text-[10.5px] font-bold px-4 py-2 rounded-lg transition-all shadow-xs outline-none ${
                                matchedAnswer 
                                  ? 'bg-[#0F172A] text-white cursor-pointer hover:bg-slate-800' 
                                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              Corrigir Exercício
                            </button>
                          </div>
                        ) : (
                          <div className="p-4.5 rounded-xl border border-slate-180 bg-white space-y-2 text-[10.5px] leading-relaxed text-slate-600 animate-fade-in font-medium">
                            <span className="font-extrabold text-slate-800 uppercase font-mono tracking-wider text-[9px] block">Raciocínio Técnico & Explicação do Professor:</span>
                            <p className="italic text-slate-700">{q.explicacao}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. SEÇÃO: Revisão Rápida / Resumo Executivo Geral (Anki-like Checkpoint) */}
            <div className="bg-[#0f172a] rounded-3xl p-6 text-white border border-slate-850 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-xs">
                <h4 className="text-sm font-serif font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-450" /> Revisão de Passagem Rápida
                </h4>
                <p className="text-slate-350 leading-relaxed font-sans max-w-md">
                  Marque sua presença consolidada fiduciária sobre este tópico. Lembre-se de retornar regularmente nos flashcards.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button 
                  onClick={() => {
                    onToggleLessonCompletion(selectedLesson.id);
                  }}
                  className="bg-[#10b981] hover:bg-emerald-500 text-white font-extrabold px-5 py-3 rounded-xl text-xs transition-all cursor-pointer outline-none border border-[#10b981]"
                >
                  Concluir e Ir para Próxima
                </button>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
