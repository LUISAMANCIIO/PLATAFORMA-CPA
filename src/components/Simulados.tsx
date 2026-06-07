/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Question, UserProgress, SimuladoResultado } from '../types';
import { 
  Hourglass, 
  ArrowRight, 
  Play, 
  CheckCircle, 
  Settings, 
  Award, 
  Target, 
  XCircle, 
  FileText,
  Layers,
  Sparkles,
  BookOpen,
  Zap,
  Sliders,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  BookmarkCheck
} from 'lucide-react';

interface SimuladosProps {
  questions: Question[];
  progress: UserProgress;
  onSaveQuestionAnswer: (questionId: string, answer: string, correct: boolean) => void;
  onSaveSimuladoResultado?: (resultado: SimuladoResultado) => void;
}

type SimuladoType = 'completo' | 'modulo' | 'rapido' | 'custom';

export default function Simulados({ questions, progress, onSaveQuestionAnswer, onSaveSimuladoResultado }: SimuladosProps) {
  // Estado de configuração do simulado
  const [configActive, setConfigActive] = useState(true);
  const [selectedType, setSelectedType] = useState<SimuladoType>('completo');
  const [selectedModule, setSelectedModule] = useState<number>(1);
  const [customSize, setCustomSize] = useState<number>(10);

  // Estados do simulado ativo
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600); 
  const [timerRunning, setTimerRunning] = useState(false);
  const [answers, setAnswers] = useState<{ [id: string]: string }>({});

  // Fim do Simulado: Relatório Analítico
  const [simuladoFinalizado, setSimuladoFinalizado] = useState(false);

  // Derivar parâmetros finais de tamanho e escopo com base no tipo
  const finalParams = useMemo(() => {
    switch (selectedType) {
      case 'completo':
        return { module: 'todos' as const, size: 15, title: 'Simulado Completo CPA' };
      case 'modulo':
        return { module: selectedModule, size: 10, title: `Simulado Focado: Módulo ${selectedModule}` };
      case 'rapido':
        return { module: 'todos' as const, size: 5, title: 'Simulado de Revisão Rápida' };
      case 'custom':
        return { module: selectedModule, size: customSize, title: 'Simulado Customizado' };
    }
  }, [selectedType, selectedModule, customSize]);

  // Monitor do Timer
  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      handleFinalizarSimulado();
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  // Formatar tempo (ex: 14:05)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Iniciar Simulado fiduciário
  const handleStartSimulado = () => {
    let filterPool = [...questions];
    if (finalParams.module !== 'todos') {
      filterPool = filterPool.filter(q => q.modulo === finalParams.module);
    }

    // Embaralhar aleatoriamente
    const shuffled = filterPool.sort(() => 0.5 - Math.random());
    const finalSelection = shuffled.slice(0, Math.min(finalParams.size, shuffled.length));

    if (finalSelection.length === 0) {
      alert('Nenhuma questão correspondente ao filtro foi encontrada no banco. Redefina a escolha do módulo.');
      return;
    }

    setActiveQuestions(finalSelection);
    setCurrentIndex(0);
    setAnswers({});
    setTimeLeft(finalSelection.length * 90); // 90 segundos por questão recomendada
    setTimerRunning(true);
    setConfigActive(false);
    setSimuladoFinalizado(false);
  };

  const selectOption = (key: string) => {
    const currentQ = activeQuestions[currentIndex];
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: key
    }));
  };

  const handleAvançar = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      handleFinalizarSimulado();
    }
  };

  const handleFinalizarSimulado = () => {
    setTimerRunning(false);
    setSimuladoFinalizado(true);

    let correctCount = 0;
    let answeredCount = 0;

    // Persistir respostas fiduciariamente no progresso do aluno sem gamification
    activeQuestions.forEach(q => {
      const userAnswer = answers[q.id];
      if (userAnswer) {
        const isCorrect = q.correta === userAnswer;
        onSaveQuestionAnswer(q.id, userAnswer, isCorrect);
        answeredCount++;
        if (isCorrect) {
          correctCount++;
        }
      }
    });

    const totalQuestions = activeQuestions.length;
    const ratePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    if (onSaveSimuladoResultado) {
      onSaveSimuladoResultado({
        id: `sim_${Date.now()}`,
        data: new Date().toISOString().split('T')[0],
        tipo: selectedType,
        moduloSelected: selectedType === 'modulo' ? selectedModule : undefined,
        totalQuestoes: totalQuestions,
        acertos: correctCount,
        rate: ratePercentage
      });
    }
  };

  // Compilar Relatório de Resultados Detalhado
  const reportResults = useMemo(() => {
    let acertos = 0;
    let respondidas = 0;

    const list = activeQuestions.map(q => {
      const ansValue = answers[q.id] || null;
      const correct = ansValue === q.correta;
      if (ansValue) {
        respondidas++;
        if (correct) acertos++;
      }

      // Estimar nível de dificuldade de forma estável
      let dificuldade: 'Fácil' | 'Médio' | 'Difícil' = 'Médio';
      if (q.modulo === 1) dificuldade = 'Fácil';
      else if (q.modulo === 2 || q.modulo === 4) dificuldade = 'Difícil';

      return {
        ...q,
        userAnswer: ansValue,
        correct,
        dificuldade
      };
    });

    const total = activeQuestions.length;
    const rate = total > 0 ? Math.round((acertos / total) * 105) : 0; // fiduciario ajustado
    const calcRate = total > 0 ? Math.round((acertos / total) * 100) : 0;

    // Calcular acertos por módulo no simulado
    const acertosPormoduloMap: { [key: number]: { acertos: number; total: number } } = {};
    list.forEach(q => {
      if (!acertosPormoduloMap[q.modulo]) {
        acertosPormoduloMap[q.modulo] = { acertos: 0, total: 0 };
      }
      acertosPormoduloMap[q.modulo].total += 1;
      if (q.correct && q.userAnswer) {
        acertosPormoduloMap[q.modulo].acertos += 1;
      }
    });

    return {
      list,
      total,
      acertos,
      erros: total - acertos,
      rate: calcRate,
      respondidas,
      modulosEstatisticas: Object.entries(acertosPormoduloMap).map(([mNum, stats]) => ({
        modulo: Number(mNum),
        acertos: stats.acertos,
        total: stats.total,
        pct: Math.round((stats.acertos / stats.total) * 100)
      }))
    };
  }, [simuladoFinalizado, activeQuestions, answers]);

  return (
    <div className="space-y-8 animate-fade-in" id="cpa-simulados-workspace">
      
      {/* 1. Tela de Seleção e Configurações de Simulados */}
      {configActive && (
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-150 max-w-3xl mx-auto space-y-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Settings className="w-5 h-5 text-blue-600 animate-spin-slow" />
            <div>
              <h1 className="text-base font-extrabold text-slate-800 uppercase tracking-wider font-mono">Gerador de Simulados CPA</h1>
              <p className="text-xs text-slate-400">Selecione o formato focado no seu nível de retenção teórica e aceleração de aprovação.</p>
            </div>
          </div>

          {/* Grid de Modos de Simulado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* COMPLETO */}
            <div 
              onClick={() => setSelectedType('completo')}
              className={`p-4.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 h-32 select-none ${
                selectedType === 'completo' 
                  ? 'border-blue-600 bg-blue-50/5 ring-1 ring-blue-650' 
                  : 'border-slate-150 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Award className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Preset Recomendado</span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800">CPA Pro Completo</h3>
                <p className="text-[10px] text-slate-500 leading-normal">15 questões integradas simulando o peso real da prova fiduciária.</p>
              </div>
            </div>

            {/* POR MÓDULO */}
            <div 
              onClick={() => setSelectedType('modulo')}
              className={`p-4.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 h-32 select-none ${
                selectedType === 'modulo' 
                  ? 'border-blue-600 bg-blue-50/5 ring-1 ring-blue-650' 
                  : 'border-slate-150 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Foco Individual</span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800">Por Módulo Específico</h3>
                <p className="text-[10px] text-slate-500 leading-normal">10 questões selecionadas sobre um único tema regulado para CPA.</p>
              </div>
            </div>

            {/* RÁPIDO */}
            <div 
              onClick={() => setSelectedType('rapido')}
              className={`p-4.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 h-32 select-none ${
                selectedType === 'rapido' 
                  ? 'border-blue-600 bg-blue-50/5 ring-1 ring-blue-650' 
                  : 'border-slate-150 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-amber-50 text-amber-650 rounded-xl">
                  <Zap className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Revisão Rápida</span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800">Simulado Relâmpago</h3>
                <p className="text-[10px] text-slate-500 leading-normal">5 questões rápidas de todos os módulos para revisão diária.</p>
              </div>
            </div>

            {/* CUSTOMIZADO */}
            <div 
              onClick={() => setSelectedType('custom')}
              className={`p-4.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 h-32 select-none ${
                selectedType === 'custom' 
                  ? 'border-blue-600 bg-blue-50/5 ring-1 ring-blue-650' 
                  : 'border-slate-150 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="p-2 bg-slate-100 text-slate-700 rounded-xl">
                  <Sliders className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Total Flexibilidade</span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800">Configuração Customizada</h3>
                <p className="text-[10px] text-slate-500 leading-normal">Defina livremente qual módulo e o número exato de questões.</p>
              </div>
            </div>

          </div>

          {/* Subdefinição com base na escolha */}
          {(selectedType === 'modulo' || selectedType === 'custom') && (
            <div className="space-y-4 p-4.5 rounded-2xl bg-slate-50 border border-slate-100 animate-fade-in text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block">Escolha o Tema Alvo:</span>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(Number(e.target.value))}
                className="w-full border border-slate-200 outline-none rounded-xl p-3 bg-white text-xs cursor-pointer text-slate-700"
              >
                <option value={1}>Módulo 1: Estrutura do SFN (CMN, CVM, BACEN, SUSEP)</option>
                <option value={2}>Módulo 2: Produtos do Mercado Financeiro (Fixa, Variável, Fundos, PGBL/VGBL)</option>
                <option value={3}>Módulo 3: Relacionamento com o Cliente e Ética (PLD, API, Suitability)</option>
                <option value={4}>Módulo 4: ESG e Ativos Digitais (Tokens, DeFi, Criptomoedas, Economia Verde)</option>
              </select>
            </div>
          )}

          {selectedType === 'custom' && (
            <div className="space-y-3 p-4.5 rounded-2xl bg-slate-50 border border-slate-100 animate-fade-in text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block">Quantidade de Lances:</span>
              <div className="grid grid-cols-3 gap-3">
                {[5, 10, 15].map(size => (
                  <button
                    key={size}
                    onClick={() => setCustomSize(size)}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer font-bold ${
                      customSize === size
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-650'
                    }`}
                  >
                    {size} Questões
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 p-3.5 bg-blue-50/50 rounded-2xl border border-blue-100 text-[11px] leading-relaxed text-slate-600">
            <Hourglass className="w-5 h-5 text-blue-600 shrink-0" />
            <p>Seu tempo reservado estimado para este teste é de <b>{finalParams.size * 1.5} minutos</b> ({finalParams.size} questões). A meta recomendada de lances corretos é de <b>70% de assertividade</b>.</p>
          </div>

          <button
            id="cpa-iniciar-simulado-btn"
            onClick={handleStartSimulado}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold p-4 rounded-2xl shadow-xs transition-all text-xs flex items-center justify-center gap-2 cursor-pointer outline-none"
          >
            <Play className="w-4 h-4 fill-current text-white" />
            Iniciar {finalParams.title}
          </button>
        </div>
      )}

      {/* 2. Simulado Ativo em Execução */}
      {!configActive && !simuladoFinalizado && activeQuestions.length > 0 && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white px-6 py-4 rounded-2xl border border-slate-155 flex items-center justify-between text-xs font-bold shadow-xs">
            <span className="text-slate-450 font-mono uppercase tracking-wider">
              Lance {currentIndex + 1} de {activeQuestions.length}
            </span>

            <div className="flex items-center gap-2 text-blue-700 font-mono bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-100">
              <Hourglass className="w-4 h-4 text-blue-600 animate-pulse" />
              <span>{formatTime(timeLeft)} restante</span>
            </div>
          </div>

          {/* Wrapper da Questão Ativa */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-150 space-y-6 shadow-xs">
            <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 uppercase tracking-wider">
              MÓDULO {activeQuestions[currentIndex].modulo}
            </span>

            <h2 className="text-slate-800 text-xs md:text-sm font-semibold leading-relaxed whitespace-pre-wrap">
              {activeQuestions[currentIndex].enunciado}
            </h2>

            {/* Alternativas */}
            <div className="space-y-3">
              {activeQuestions[currentIndex].alternativas.map(alt => {
                const isSelected = answers[activeQuestions[currentIndex].id] === alt.key;
                return (
                  <button
                    key={alt.key}
                    onClick={() => selectOption(alt.key)}
                    className={`w-full text-left p-4 rounded-xl border text-xs flex items-start gap-3 transition-all outline-none cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600/10 border-blue-500 font-bold text-blue-900 shadow-sm'
                        : 'border-slate-150 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border text-[10px] font-bold ${
                      isSelected
                        ? 'bg-blue-600 border-none text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}>
                      {alt.key}
                    </span>
                    <span className="leading-relaxed">{alt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Navegadores duplos */}
            <div className="flex justify-between items-center border-t border-slate-100 pt-6">
              <button
                onClick={() => currentIndex > 0 && setCurrentIndex(prev => prev - 1)}
                className={`text-xs font-semibold px-4 py-2 border border-slate-250 rounded-xl transition-all ${
                  currentIndex === 0 ? 'opacity-40 cursor-not-allowed text-slate-400' : 'hover:bg-slate-50 cursor-pointer'
                }`}
                disabled={currentIndex === 0}
              >
                Anterior
              </button>

              <button
                onClick={handleAvançar}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer outline-none"
              >
                {currentIndex === activeQuestions.length - 1 ? (
                  'Concluir Simulado'
                ) : (
                  <>
                    Próxima <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Relatório Detalhado fiduciário Completo */}
      {simuladoFinalizado && (
        <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
          
          {/* Cartão de Performance Executiva */}
          <div className="bg-[#0f172a] rounded-3xl p-6 md:p-8 text-white relative overflow-hidden border border-slate-800">
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs">
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold tracking-widest text-[#10b981] bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded uppercase">
                  SIMULAÇÃO FINALIZADA ✓
                </span>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight font-serif">Aproveitamento Analítico</h1>
                <p className="text-slate-350 leading-relaxed font-sans max-w-md">
                  Você respondeu {reportResults.respondidas} de {reportResults.total} questões fiduciárias. O regulamento oficial exige um aproveitamento mínimo de 70% para simular com êxito a aprovação.
                </p>
              </div>

              <div className="flex gap-4 shrink-0 justify-around">
                <div className="text-center bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 w-24">
                  <span className={`text-2xl font-extrabold block ${reportResults.rate >= 70 ? 'text-[#10b981]' : 'text-red-400'}`}>
                    {reportResults.rate}%
                  </span>
                  <span className="text-[9px] uppercase font-mono tracking-wider font-bold text-slate-405">Retenção</span>
                </div>
                
                <div className="text-center bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 w-24">
                  <span className="text-2xl font-extrabold text-blue-400 block">{reportResults.acertos}</span>
                  <span className="text-[9px] uppercase font-mono tracking-wider font-bold text-slate-405">Acertos</span>
                </div>
              </div>
            </div>

            {/* Resultados divididos por Módulos */}
            <div className="border-t border-slate-800 mt-6 pt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-[10.5px]">
              {reportResults.modulosEstatisticas.map(item => (
                <div key={item.modulo} className="bg-slate-800/30 p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-300 block">Módulo {item.modulo}</span>
                    <span className="text-slate-500 font-mono">{item.acertos} de {item.total} acertos</span>
                  </div>
                  <span className={`font-mono font-bold font-extrabold text-sm ${item.pct >= 70 ? 'text-emerald-450' : 'text-amber-500'}`}>
                    {item.pct}%
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setConfigActive(true);
                  setSimuladoFinalizado(false);
                }}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-xs"
              >
                Configurar Novo Simulado
              </button>
            </div>
          </div>

          {/* Relatório Analítico de Correção por Item */}
          <div className="space-y-6">
            <h2 className="text-xs font-bold text-slate-850 uppercase font-mono tracking-wider flex items-center gap-1.5 leading-none">
              <FileText className="w-4.5 h-4.5 text-blue-600" /> Relatório Analítico de Correção por Questão
            </h2>

            {reportResults.list.map((q, idx) => {
              const uAnswer = q.userAnswer || 'Não respondida';
              const correct = q.correct && uAnswer !== 'Não respondida';

              return (
                <div 
                  key={q.id}
                  className={`bg-white rounded-3xl p-6 md:p-8 border space-y-6 shadow-xs ${
                    uAnswer === 'Não respondida' 
                      ? 'border-slate-200' 
                      : correct 
                        ? 'border-emerald-200 bg-emerald-50/5 font-medium' 
                        : 'border-red-200 bg-red-50/5'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 uppercase">
                        Lance {idx + 1} • Módulo {q.modulo}
                      </span>
                      <span className="text-[9.5px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full uppercase">
                        DIFICULDADE: {q.dificuldade}
                      </span>
                    </div>

                    <span className={`text-[11px] font-bold font-mono tracking-wider uppercase ${
                      uAnswer === 'Não respondida'
                        ? 'text-slate-400'
                        : correct
                          ? 'text-emerald-600'
                          : 'text-red-650'
                    }`}>
                      {uAnswer === 'Não respondida' ? 'Em Branco' : correct ? 'Acertou ✓' : 'Errou ✗'}
                    </span>
                  </div>

                  <p className="text-slate-800 text-xs md:text-sm font-semibold leading-relaxed">
                    {q.enunciado}
                  </p>

                  {/* Alternativas */}
                  <div className="space-y-2.5">
                    {q.alternativas.map(alt => {
                      const isUserChoice = uAnswer === alt.key;
                      const isCorrectChoice = q.correta === alt.key;

                      let cStyle = "p-3.5 rounded-xl border text-xs flex items-center gap-3 font-medium ";
                      if (isCorrectChoice) {
                        cStyle += "bg-emerald-500/10 border-emerald-500 text-emerald-800 font-bold";
                      } else if (isUserChoice) {
                        cStyle += "bg-red-550/10 border-red-500 text-red-800";
                      } else {
                        cStyle += "border-slate-100 text-slate-400 opacity-60";
                      }

                      return (
                        <div key={alt.key} className={cStyle}>
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isCorrectChoice
                              ? 'bg-emerald-550 text-white'
                              : isUserChoice
                                ? 'bg-red-550 text-white'
                                : 'bg-slate-100 text-slate-400'
                          }`}>
                            {alt.key}
                          </span>
                          <span>{alt.text}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Fundamentação Física */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-150 space-y-3.5 text-xs animate-fade-in">
                    
                    <div className="space-y-1">
                      <p className="font-extrabold text-slate-850 flex items-center gap-1 font-mono uppercase tracking-wider text-[10.5px]">
                        <BookmarkCheck className="w-4 h-4 text-emerald-550" /> Fundamentação e Rationale Técnico:
                      </p>
                      <p className="italic text-slate-700 leading-normal bg-white p-3 border border-slate-100 rounded-lg">{q.explicacao}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-150 space-y-1">
                      <p className="font-bold text-slate-800 flex items-center gap-1 font-mono uppercase tracking-wider text-[10.5px]">
                        <ShieldCheck className="w-4 h-4 text-blue-600" /> Diretrizes Regulatórias Referenciadas:
                      </p>
                      <p className="text-slate-650 leading-relaxed font-sans">
                        Este tema requer alinhamento conceitual com as regras da Comissão de Valores Mobiliários (CVM) e Conselho Monetário Nacional (CMN). Estude os módulos correspondentes na biblioteca.
                      </p>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
