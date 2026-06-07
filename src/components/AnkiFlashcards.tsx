/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Flashcard, UserProgress, DomainLevel } from '../types';
import { 
  Sparkles, 
  RotateCw, 
  CheckCircle, 
  Star, 
  TrendingUp, 
  PlusCircle, 
  BookOpen, 
  Layers,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  Award,
  AlertOctagon
} from 'lucide-react';

interface AnkiFlashcardsProps {
  initialFlashcards: Flashcard[];
  progress: UserProgress;
  onUpdateFlashcardDomain: (id: string, level: DomainLevel) => void;
  onToggleFlashcardFavorite: (id: string) => void;
  onAddCustomFlashcard: (fc: { pergunta: string; resposta: string; modulo: number }) => void;
}

export default function AnkiFlashcards({ 
  initialFlashcards, 
  progress, 
  onUpdateFlashcardDomain, 
  onToggleFlashcardFavorite,
  onAddCustomFlashcard
}: AnkiFlashcardsProps) {
  const [currentModuleFilter, setCurrentModuleFilter] = useState<number | 'todos'>('todos');
  const [currentDomainFilter, setCurrentDomainFilter] = useState<'todos' | DomainLevel>('todos');
  
  const [aiTopic, setAiTopic] = useState('');
  const [generatingCard, setGeneratingCard] = useState(false);
  const [aiResponseErr, setAiResponseErr] = useState('');

  const [sessionFlashcards, setSessionFlashcards] = useState<Flashcard[]>([]);
  const [pileIndex, setPileIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Sincronizar domínios salvos no progresso fiduciário
  const allFlashcards = useMemo(() => {
    return initialFlashcards.map(fc => {
      const savedDomain = progress.flashcardsDominio[fc.id] || DomainLevel.UNSTUDIED;
      const isFavorite = progress.flashcardsFavoritos.includes(fc.id);
      return {
        ...fc,
        domain: savedDomain,
        favorito: isFavorite
      };
    });
  }, [initialFlashcards, progress.flashcardsDominio, progress.flashcardsFavoritos]);

  // Filtrar o deck ativo pelos parâmetros selecionados
  const filteredDeck = useMemo(() => {
    const rawDeck = allFlashcards.filter(fc => {
      const matchMod = currentModuleFilter === 'todos' || Number(fc.modulo) === Number(currentModuleFilter);
      const matchDomain = currentDomainFilter === 'todos' || fc.domain === currentDomainFilter;
      return matchMod && matchDomain;
    });

    // Spaced Repetition Priority Sorting:
    // HARD (Errei/Esqueci) > UNSTUDIED (Não estudados) > MEDIUM > EASY (Médio/Fácil)
    return [...rawDeck].sort((a, b) => {
      const priority = {
        [DomainLevel.HARD]: 0,
        [DomainLevel.UNSTUDIED]: 1,
        [DomainLevel.MEDIUM]: 2,
        [DomainLevel.EASY]: 3,
      };
      
      const pA = priority[a.domain || DomainLevel.UNSTUDIED] ?? 9;
      const pB = priority[b.domain || DomainLevel.UNSTUDIED] ?? 9;
      
      return pA - pB;
    });
  }, [allFlashcards, currentModuleFilter, currentDomainFilter]);

  // Sincronizar sessionFlashcards com o deck filtrado estático de início de rodada
  // para evitar embaralhamento dinâmico ou exclusão súbita de cartões durante a sessão ativa.
  useEffect(() => {
    setSessionFlashcards(filteredDeck);
    setPileIndex(0);
    setIsFlipped(false);
  }, [currentModuleFilter, currentDomainFilter, initialFlashcards.length]);

  // Flashcard atualmente visível na pilha
  const activeCard = useMemo(() => {
    const rawCard = sessionFlashcards[pileIndex];
    if (!rawCard) return null;
    const liveCard = allFlashcards.find(fc => fc.id === rawCard.id);
    return liveCard || rawCard;
  }, [sessionFlashcards, pileIndex, allFlashcards]);

  // Estatísticas de progresso
  const stats = useMemo(() => {
    let unstudied = 0;
    let hard = 0;
    let medium = 0;
    let easy = 0;

    allFlashcards.forEach(fc => {
      if (fc.domain === DomainLevel.UNSTUDIED) unstudied++;
      else if (fc.domain === DomainLevel.HARD) hard++;
      else if (fc.domain === DomainLevel.MEDIUM) medium++;
      else if (fc.domain === DomainLevel.EASY) easy++;
    });

    const total = allFlashcards.length;
    return {
      unstudied,
      hard,
      medium,
      easy,
      studied: total - unstudied,
      total,
      dominioPct: total > 0 ? Math.round(((easy + medium * 0.5) / total) * 100) : 0
    };
  }, [allFlashcards]);

  // Rito de classificar card com Leitner e avançar
  const handleMarkDomainSelection = (domain: DomainLevel) => {
    if (!activeCard) return;
    onUpdateFlashcardDomain(activeCard.id, domain);
    setIsFlipped(false);
    
    // Avançar para o próximo cartão do deck estável da sessão
    setPileIndex((prev) => prev + 1);
  };

  const handleRestartSession = () => {
    setSessionFlashcards(filteredDeck);
    setPileIndex(0);
    setIsFlipped(false);
  };

  // Gerar novo flashcard automático com Inteligência Artificial chamando a URL corrigida
  const handleGenerateCustomCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;

    setGeneratingCard(true);
    setAiResponseErr('');
    try {
      const res = await fetch('/api/ia/gerar-flashcard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ conceito: aiTopic })
      });

      if (!res.ok) {
        throw new Error('Falha de conexão com os serviços fiduciários da IA.');
      }

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      onAddCustomFlashcard({
        pergunta: data.pergunta || `Explique o conceito de ${aiTopic}`,
        resposta: data.resposta || 'Sem detalhes gerados.',
        modulo: currentModuleFilter === 'todos' ? 2 : Number(currentModuleFilter)
      });

      setAiTopic('');
    } catch (err: any) {
      console.error(err);
      setAiResponseErr(err.message || 'Erro do assistente de IA. Certifique-se de configurar a chave nos Secrets.');
    } finally {
      setGeneratingCard(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="cpa-flashcards">
      {/* Grade de Estatísticas do Anki */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-450 block tracking-wider mb-0.5 font-mono">Total Revisados</span>
            <h4 className="text-xl font-extrabold text-slate-800">{stats.studied} / {stats.total}</h4>
          </div>
          <Layers className="w-6 h-6 text-blue-600 bg-blue-50 p-1 rounded-lg" />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-450 block tracking-wider mb-0.5 font-mono">Fácil / Domínio</span>
            <h4 className="text-xl font-extrabold text-emerald-600">{stats.easy}</h4>
          </div>
          <Award className="w-6 h-6 text-emerald-600 bg-emerald-50 p-1 rounded-lg" />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-450 block tracking-wider mb-0.5 font-mono">Ponto de Revisão</span>
            <h4 className="text-xl font-extrabold text-amber-600">{stats.medium}</h4>
          </div>
          <TrendingUp className="w-6 h-6 text-amber-600 bg-amber-50 p-1 rounded-lg" />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-450 block tracking-wider mb-0.5 font-mono">Erro / Atenção</span>
            <h4 className="text-xl font-extrabold text-red-600">{stats.hard}</h4>
          </div>
          <AlertOctagon className="w-6 h-6 text-red-655 bg-red-50 p-1 rounded-lg" />
        </div>
      </div>

      {/* Caixa de Filtros */}
      <div className="bg-white p-5 rounded-2xl border border-slate-150 flex flex-col md:flex-row gap-6 justify-between items-center shadow-xs">
        <div className="flex gap-4 flex-wrap w-full md:w-auto">
          {/* Módulo */}
          <div className="flex flex-col space-y-1 w-full sm:w-auto">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Filtrar por Módulo</span>
            <select
              value={currentModuleFilter}
              onChange={(e) => {
                setCurrentModuleFilter(e.target.value === 'todos' ? 'todos' : Number(e.target.value));
              }}
              className="text-xs text-slate-600 border border-slate-200 px-3 py-2 rounded-xl bg-slate-50 outline-none w-full cursor-pointer focus:bg-white"
            >
              <option value="todos">Todos os Módulos</option>
              <option value={1}>Módulo 1: Estrutura do SFN</option>
              <option value={2}>Módulo 2: Renda Fixa/Variável/Fundos</option>
              <option value={3}>Módulo 3: Saúde Financeira Pessoal</option>
              <option value={4}>Módulo 4: Inovações ESG/DeFi</option>
            </select>
          </div>

          {/* Domínio */}
          <div className="flex flex-col space-y-1 w-full sm:w-auto">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Estado Leitner</span>
            <select
              value={currentDomainFilter}
              onChange={(e) => {
                setCurrentDomainFilter(e.target.value as 'todos' | DomainLevel);
              }}
              className="text-xs text-slate-600 border border-slate-200 px-3 py-2 rounded-xl bg-slate-50 outline-none w-full cursor-pointer focus:bg-white"
            >
              <option value="todos">Todos os Estados</option>
              <option value={DomainLevel.UNSTUDIED}>Não Estudados</option>
              <option value={DomainLevel.HARD}>Erros Reincidentes</option>
              <option value={DomainLevel.MEDIUM}>Revisão Periódica</option>
              <option value={DomainLevel.EASY}>Memorizado</option>
            </select>
          </div>
        </div>

        <span className="text-xs font-mono text-slate-450 bg-slate-100 py-1.5 px-3 rounded-full">
          Fila Inteligente: {sessionFlashcards.length} cards ordenados nesta rodada
        </span>
      </div>

      {/* Áreas de Flashcard Ativo e IA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pilha Central do Flashcard */}
        <div className="lg:col-span-2 space-y-6">
          {!activeCard ? (
            <div className="bg-white p-12 rounded-3xl text-center border border-slate-150 flex flex-col items-center justify-center space-y-5 h-96 shadow-xs animate-fade-in">
              <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full">
                <CheckCircle className="w-10 h-10 animate-pulse text-emerald-600" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-extrabold text-slate-800 uppercase tracking-wider font-mono">Sensacional! Rodada de Estudos Concluída</h3>
                <p className="text-xs text-slate-450 max-w-sm leading-relaxed mx-auto">
                  Você revisou e classificou todos os {sessionFlashcards.length} cartões programados para esta regra regulatória do CPA Plataform Study nesta rodada.
                </p>
              </div>
              <button
                onClick={handleRestartSession}
                className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1.5 outline-none"
              >
                <RefreshCw className="w-4 h-4" /> Estudar Novamente (Recarregar Deck)
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* O Card do Anki Flip */}
              <div 
                id="anki-card-flip"
                onClick={() => setIsFlipped(!isFlipped)}
                className={`bg-white rounded-3xl p-8 min-h-[300px] border border-slate-150 flex flex-col justify-between cursor-pointer transition-all duration-300 relative overflow-hidden select-none shadow-xs hover:border-slate-350 ${
                  isFlipped ? 'bg-blue-50/5 border-blue-200' : ''
                }`}
              >
                {/* Linha Superior */}
                <div className="flex justify-between items-center w-full">
                  <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                    MÓDULO {activeCard.modulo}
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFlashcardFavorite(activeCard.id);
                      }}
                      className="p-1.5 rounded-full hover:bg-slate-100 text-slate-405 hover:text-amber-500 transition-all cursor-pointer"
                    >
                      <Star className={`w-4 h-4 ${activeCard.favorito ? 'fill-current text-amber-500' : ''}`} />
                    </button>
                    <span className="text-[10px] font-mono text-slate-400 font-medium">
                      Card {pileIndex + 1} de {sessionFlashcards.length}
                    </span>
                  </div>
                </div>

                {/* Pergunta / Resposta do Meio */}
                <div className="my-8 text-center px-4">
                  {!isFlipped ? (
                    <div className="space-y-3">
                      <p className="text-slate-400 text-[9px] uppercase font-bold tracking-widest font-mono">CONCEITO DA CERTIFICAÇÃO</p>
                      <h2 className="text-sm md:text-base font-bold text-slate-800 leading-relaxed max-w-xl mx-auto">
                        {activeCard.pergunta}
                      </h2>
                      <span className="text-[10px] text-blue-600 flex items-center justify-center gap-1.5 mt-6 font-mono font-bold uppercase tracking-wider">
                        <RotateCw className="w-3.5 h-3.5 animate-spin-slow" /> Toque para virar a ficha
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-3 animate-fade-in">
                      <p className="text-blue-605 text-[9px] uppercase font-bold tracking-widest font-mono">RESPOSTA DE CONTINGÊNCIA SUITABILITY</p>
                      <p className="text-xs md:text-sm text-slate-700 leading-relaxed font-semibold max-w-xl mx-auto">
                        {activeCard.resposta}
                      </p>
                    </div>
                  )}
                </div>

                {/* Cor de Destaque por Domínio */}
                <div className="absolute bottom-0 left-0 right-0 h-1.5 flex">
                  <div className={`w-full h-full ${
                    activeCard.domain === DomainLevel.EASY ? 'bg-blue-650' :
                    activeCard.domain === DomainLevel.MEDIUM ? 'bg-amber-450' :
                    activeCard.domain === DomainLevel.HARD ? 'bg-red-500' : 'bg-slate-200'
                  }`}></div>
                </div>
              </div>

              {/* Controles de Navegação Rápida Manual */}
              <div className="flex justify-between items-center px-1">
                <button
                  onClick={() => {
                    if (pileIndex > 0) {
                      setPileIndex(prev => prev - 1);
                      setIsFlipped(false);
                    }
                  }}
                  disabled={pileIndex === 0}
                  className={`text-xs font-semibold flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-xl transition-all ${
                    pileIndex === 0 
                      ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-50' 
                      : 'hover:bg-slate-50 cursor-pointer text-slate-650'
                  }`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Anterior
                </button>

                <span className="text-[10px] font-mono text-slate-400 font-bold">
                  Estágio {pileIndex + 1} / {sessionFlashcards.length}
                </span>

                <button
                  onClick={() => {
                    if (pileIndex < sessionFlashcards.length - 1) {
                      setPileIndex(prev => prev + 1);
                      setIsFlipped(false);
                    }
                  }}
                  disabled={pileIndex === sessionFlashcards.length - 1}
                  className={`text-xs font-semibold flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-xl transition-all ${
                    pileIndex === sessionFlashcards.length - 1 
                      ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-50' 
                      : 'hover:bg-slate-50 cursor-pointer text-slate-650'
                  }`}
                >
                  Próximo <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Botões de Decisão e Classificação Espaçada Leitner 5-Tier ou Revelação Coesa */}
              <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-2xs">
                {!isFlipped ? (
                  <button
                    onClick={() => setIsFlipped(true)}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold p-3.5 rounded-xl transition-all text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs outline-none"
                  >
                    <RotateCw className="w-4 h-4 animate-spin-slow" />
                    Mostrar Resposta
                  </button>
                ) : (
                  <div className="animate-fade-in space-y-3">
                    <p className="text-[11px] font-bold text-slate-700 text-center mb-1.5 font-mono uppercase tracking-wider">Como foi o seu grau de retenção?</p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      
                      {/* Esqueci */}
                      <button
                        onClick={() => handleMarkDomainSelection(DomainLevel.HARD)}
                        className="bg-red-50 hover:bg-red-100 text-red-650 p-2.5 rounded-xl text-center transition-all flex flex-col items-center justify-center space-y-1 focus:scale-95 cursor-pointer border border-transparent hover:border-red-200"
                      >
                        <span className="text-sm">❌</span>
                        <span className="font-bold text-[10px]">Esqueci</span>
                        <span className="text-[8px] text-red-400 font-mono">Imediata</span>
                      </button>

                      {/* Difícil */}
                      <button
                        onClick={() => handleMarkDomainSelection(DomainLevel.HARD)}
                        className="bg-orange-50 hover:bg-orange-100 text-orange-600 p-2.5 rounded-xl text-center transition-all flex flex-col items-center justify-center space-y-1 focus:scale-95 cursor-pointer border border-transparent hover:border-orange-200"
                      >
                        <span className="text-sm">⚠️</span>
                        <span className="font-bold text-[10px]">Difícil</span>
                        <span className="text-[8px] text-orange-400 font-mono">Repetir</span>
                      </button>

                      {/* Médio */}
                      <button
                        onClick={() => handleMarkDomainSelection(DomainLevel.MEDIUM)}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-600 p-2.5 rounded-xl text-center transition-all flex flex-col items-center justify-center space-y-1 focus:scale-95 cursor-pointer border border-transparent hover:border-amber-200"
                      >
                        <span className="text-sm">⚡</span>
                        <span className="font-bold text-[10px]">Médio</span>
                        <span className="text-[8px] text-amber-500 font-mono">Revisar</span>
                      </button>

                      {/* Fácil */}
                      <button
                        onClick={() => handleMarkDomainSelection(DomainLevel.EASY)}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 p-2.5 rounded-xl text-center transition-all flex flex-col items-center justify-center space-y-1 focus:scale-95 cursor-pointer border border-transparent hover:border-blue-200"
                      >
                        <span className="text-sm">✨</span>
                        <span className="font-bold text-[10px]">Fácil</span>
                        <span className="text-[8px] text-blue-400 font-mono">Dominado</span>
                      </button>

                      {/* Muito Fácil */}
                      <button
                        onClick={() => handleMarkDomainSelection(DomainLevel.EASY)}
                        className="col-span-2 sm:col-span-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 p-2.5 rounded-xl text-center transition-all flex flex-col items-center justify-center space-y-1 focus:scale-95 cursor-pointer border border-transparent hover:border-emerald-200"
                      >
                        <span className="text-sm">🚀</span>
                        <span className="font-bold text-[10px]">M. Fácil</span>
                        <span className="text-[8px] text-emerald-500 font-mono">Fim</span>
                      </button>

                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Gerador de Card Dinâmico com IA */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-150 space-y-4 shadow-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-800">Criação Instantânea</h2>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Digite um termo de CPA e o Oráculo IA do Gemini gerará um flashcard de fixação técnica de acordo com as regras fiduciárias de 2026.
            </p>

            <form onSubmit={handleGenerateCustomCard} className="space-y-3">
              <input
                type="text"
                placeholder="Exemplo: Swap Reverso, NTN-B, CVM..."
                className="w-full text-xs text-slate-600 border border-slate-200 outline-none rounded-xl p-3 bg-slate-50 focus:border-slate-300 focus:bg-white transition-all font-medium"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                disabled={generatingCard}
              />
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold p-3 text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:shadow-none"
                disabled={generatingCard || !aiTopic.trim()}
              >
                {generatingCard ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Gerando ficha...
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    Adicionar ao Deck com IA
                  </>
                )}
              </button>
            </form>

            {aiResponseErr && (
              <p className="text-[10px] text-red-500 leading-relaxed bg-red-50 p-3 rounded-lg border border-red-105">
                {aiResponseErr}
              </p>
            )}
          </div>

          <div className="bg-[#0F172A] text-white rounded-3xl p-6 shadow-xs relative overflow-hidden border border-slate-850">
            <h3 className="text-[10px] font-bold text-blue-400 mb-2 font-mono uppercase tracking-wider">Algoritmo Metódico Anki</h3>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Fichas marcadas como <b>Esqueci</b> ou <b>Difícil</b> voltam para o início do seu deck circular para que você possa re-testá-las repetidamente até atingir a memorização completa sob suitability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
