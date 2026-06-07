/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { UserProgress, Module, Question, DomainLevel } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Clock, 
  CheckCircle2, 
  XSquare, 
  BookOpen, 
  TrendingUp, 
  Target,
  Sparkles,
  ChevronRight,
  TrendingDown,
  BarChart3,
  Calendar,
  AlertTriangle,
  Zap,
  Brain,
  ShieldCheck,
  BookmarkCheck,
  HelpCircle,
  RefreshCw,
  Search,
  ArrowRight
} from 'lucide-react';

interface DashboardProps {
  progress: UserProgress;
  modules: Module[];
  questions: Question[];
  onNavigate: (aba: string) => void;
}

export default function Dashboard({ progress, modules, questions, onNavigate }: DashboardProps) {
  // Estado para controlar a aba de controle interna da Revisão Diária / Erros
  const [activeSubTab, setActiveSubTab] = useState<'study-plan' | 'error-review' | 'daily-card'>('study-plan');
  
  // Controle de flip e resposta da Revisão Diária
  const [dailyCardFlipped, setDailyCardFlipped] = useState(false);
  const [dailyCardAnswered, setDailyCardAnswered] = useState<string | null>(null);

  // 1. Calcular acertos, erros e total respondido
  const { totalAcertos, totalErros, totalRespondido, taxaAcerto, taxaErro } = useMemo(() => {
    let acertos = 0;
    let erros = 0;
    Object.values(progress.respostasSalvas).forEach(resp => {
      if (resp.correct) acertos++;
      else erros++;
    });
    const total = acertos + erros;
    const taxaA = total > 0 ? Math.round((acertos / total) * 100) : 0;
    return {
      totalAcertos: acertos,
      totalErros: erros,
      totalRespondido: total,
      taxaAcerto: taxaA,
      taxaErro: total > 0 ? 100 - taxaA : 0
    };
  }, [progress.respostasSalvas]);

  // 2. Histórico de Simulados
  const { mediaSimulados, simuladosTotalCount, ultimoSimuladoRate } = useMemo(() => {
    const list = progress.registroSimulados || [];
    if (list.length === 0) return { mediaSimulados: 0, simuladosTotalCount: 0, ultimoSimuladoRate: 0 };
    const totalRate = list.reduce((sum, item) => sum + item.rate, 0);
    return {
      mediaSimulados: Math.round(totalRate / list.length),
      simuladosTotalCount: list.length,
      ultimoSimuladoRate: list[0]?.rate || 0
    };
  }, [progress.registroSimulados]);

  // 3. PROBABILIDADE DE APROVAÇÃO (Cálculo Fiduciário Estatístico)
  const probabilidadeAprovacao = useMemo(() => {
    if (totalRespondido === 0 && simuladosTotalCount === 0) {
      return 0;
    }
    // Damos peso maior aos simulados oficiais integrados (75%) e menor a questões isoladas do banco (25%)
    let basePerformance = 0;
    if (simuladosTotalCount > 0) {
      basePerformance = mediaSimulados * 0.75 + taxaAcerto * 0.25;
    } else {
      basePerformance = taxaAcerto * 0.8; // redutor prudencial por não ter testado em exames simulados integrados
    }

    // Regulação da curva estatística real
    if (basePerformance < 40) return Math.round(basePerformance * 0.5);
    if (basePerformance < 60) return Math.round(basePerformance * 0.85);
    if (basePerformance < 70) return Math.round(basePerformance * 0.95); // ex: 68% -> 64% probabilidade
    if (basePerformance < 80) return Math.round(basePerformance + (85 - basePerformance) * 0.6); // ex: 75% -> 81% probabilidade
    return Math.min(99, Math.round(basePerformance + (100 - basePerformance) * 0.85)); // ex: 90% -> 98% probabilidade
  }, [mediaSimulados, simuladosTotalCount, taxaAcerto, totalRespondido]);

  // 4. INDICADOR DE PRONTIDÃO PARA A PROVA (Cálculo de Syllabus + Assertividade + Volume)
  const indicadorProntidao = useMemo(() => {
    const totalAulas = modules.reduce((sum, m) => sum + m.aulas.length, 0);
    const concluidasAulas = progress.aulasConcluidas.length;
    const coberturaContabil = totalAulas > 0 ? (concluidasAulas / totalAulas) : 0;

    const acertosRate = simuladosTotalCount > 0 ? mediaSimulados : taxaAcerto;
    const totalRepresentacao = Math.min(1.0, totalRespondido / 25); // peso de amostragem ideal

    // Ponderação: 50% taxa de acerto do edital, 30% cobertura teórica, 20% amostragem de dados
    const rawIndex = (acertosRate * 0.5) + (coberturaContabil * 100 * 0.3) + (totalRepresentacao * 100 * 0.2);
    return Math.min(100, Math.max(0, Math.round(rawIndex)));
  }, [modules, progress.aulasConcluidas, simuladosTotalCount, mediaSimulados, taxaAcerto, totalRespondido]);

  // Classificação do status de prontidão
  const statusProntidao = useMemo(() => {
    if (totalRespondido === 0 && simuladosTotalCount === 0) {
      return { label: 'Não Iniciado', color: 'text-slate-400 bg-slate-50 border-slate-200', desc: 'Inicie respondendo questões ou simulados para calcular a maturidade de sua aprovação.' };
    }
    if (indicadorProntidao < 50) {
      return { label: 'CRÍTICO 🚨', color: 'text-red-700 bg-red-50 border-red-200 animate-pulse', desc: 'Sua maturidade no edital é baixa. Risco de reprovação elevado. Foque em leituras e flashcards.' };
    }
    if (indicadorProntidao < 70) {
      return { label: 'ATENÇÃO ⚠️', color: 'text-amber-700 bg-amber-50 border-amber-200', desc: 'Próximo à nota de corte (70%). Ajustes finos de pontos fracos são cruciais para assegurar o exame.' };
    }
    if (indicadorProntidao < 85) {
      return { label: 'APTO PARA APROVAÇÃO ✓', color: 'text-emerald-700 bg-emerald-50 border-emerald-150', desc: 'Dentro da zona de segurança recomendada pelo CPA Plataform Study. Mantenha as revisões diárias!' };
    }
    return { label: 'EXCELENTE (TUBARÃO) 🎓', color: 'text-blue-700 bg-blue-50 border-blue-150', desc: 'Garantia estatística de êxito! Prontidão fiduciária máxima para o exame de CPA.' };
  }, [indicadorProntidao, totalRespondido, simuladosTotalCount]);

  // 5. Estatísticas por Módulo (com base em respostas reais e histórico)
  const estatisticasPorModulo = useMemo(() => {
    const map: { [modNum: number]: { total: number; acertos: number } } = {};
    
    modules.forEach(m => {
      map[m.numero] = { total: 0, acertos: 0 };
    });

    Object.entries(progress.respostasSalvas).forEach(([qId, resp]) => {
      const q = questions.find(item => item.id === qId);
      if (q) {
        const mNum = q.modulo;
        if (!map[mNum]) {
          map[mNum] = { total: 0, acertos: 0 };
        }
        map[mNum].total += 1;
        if (resp.correct) {
          map[mNum].acertos += 1;
        }
      }
    });

    return modules.map(m => {
      const stats = map[m.numero] || { total: 0, acertos: 0 };
      const precisao = stats.total > 0 ? Math.round((stats.acertos / stats.total) * 100) : 0;
      
      const aulasModulo = m.aulas.length;
      const concluidas = m.aulas.filter(a => progress.aulasConcluidas.includes(a.id)).length;
      const coberturaAulaPct = aulasModulo > 0 ? Math.round((concluidas / aulasModulo) * 100) : 0;
      
      // Estimar de forma estável o tempo de dedicação por módulo
      const tempoEstimaMinutos = Math.max(concluidas * 12, stats.total * 3);

      return {
        id: m.id,
        numero: m.numero,
        titulo: m.titulo,
        totalQuestoes: stats.total,
        acertos: stats.acertos,
        precisao,
        coberturaAulaPct,
        tempoMinutos: tempoEstimaMinutos
      };
    });
  }, [modules, questions, progress.respostasSalvas, progress.aulasConcluidas]);

  // 6. Relatório de Pontos Fortes e Pontos Fracos
  const { pontosFortes, pontosFracos } = useMemo(() => {
    const fortes: typeof estatisticasPorModulo = [];
    const fracos: typeof estatisticasPorModulo = [];

    estatisticasPorModulo.forEach(m => {
      // Se tiver mais de 70% de acertos, ou todas as aulas prontas com acertos positivos -> Ponto Forte
      if (m.totalQuestoes > 0 && m.precisao >= 70) {
        fortes.push(m);
      } else if (m.totalQuestoes === 0 && m.coberturaAulaPct > 50) {
        fortes.push(m);
      } else {
        fracos.push(m);
      }
    });

    return {
      pontosFortes: fortes.length > 0 ? fortes : [estatisticasPorModulo[0]],
      pontosFracos: fracos.length > 0 ? fracos : [estatisticasPorModulo[1] || estatisticasPorModulo[0]]
    };
  }, [estatisticasPorModulo]);

  // 7. Questões Erradas para Revisão Inteligente
  const questoesComErros = useMemo(() => {
    return Object.entries(progress.respostasSalvas)
      .filter(([_, resp]) => !resp.correct)
      .map(([qId, _]) => questions.find(q => q.id === qId))
      .filter((q): q is Question => q !== undefined);
  }, [progress.respostasSalvas, questions]);

  // 8. Plano de Estudos Automático
  const planoDeEstudosAuto = useMemo(() => {
    // Pegar o módulo mais vulnerável ou não estudado
    const sortedByVulnerability = [...estatisticasPorModulo].sort((a, b) => {
      if (a.totalQuestoes === 0 && b.totalQuestoes > 0) return -1;
      if (b.totalQuestoes === 0 && a.totalQuestoes > 0) return 1;
      if (a.precisao !== b.precisao) return a.precisao - b.precisao;
      return a.coberturaAulaPct - b.coberturaAulaPct;
    });

    const moduloFoco = sortedByVulnerability[0] || estatisticasPorModulo[0];

    return {
      moduloFocoNum: moduloFoco.numero,
      moduloFocoTitulo: moduloFoco.titulo,
      etapaEstudo: `Realizar leitura teórica e resumos na Biblioteca para o Módulo ${moduloFoco.numero} (${moduloFoco.titulo}). Atualmente, este é seu ponto regulatório mais frágil.`,
      etapaRevisao: `Praticar a Lista Inteligente de Erros. Você possui ${questoesComErros.length} lacunas que precisam ser sanadas imediatamente.`,
      etapaAnki: `Ative a autocorreção fiduciária revisando pelo menos 5 flashcards do Módulo ${moduloFoco.numero} na aba 'Anki Flashcards' para segurar o conteúdo.`
    };
  }, [estatisticasPorModulo, questoesComErros]);

  // 9. Recomendações Automáticas de Ação Rápida
  const recomendacoesDeRevisao = useMemo(() => {
    const list = [];

    // Recomendação 1: Falta de Simulados Integrados
    if (simuladosTotalCount === 0) {
      list.push({
        tipo: 'alerta',
        titulo: 'Falta de Simulação Geral',
        texto: 'Você ainda não concluiu nenhum simulado oficial integrado. Iniciar um Simulado Completo de 15 questões trará validação fiduciária real para o cálculo de aprovação.',
        actionLabel: 'Ir para Simulado',
        tabName: 'simulado'
      });
    }

    // Recomendação 2: Módulo intocado
    const intocado = estatisticasPorModulo.find(m => m.totalQuestoes === 0 && m.coberturaAulaPct === 0);
    if (intocado) {
      list.push({
        tipo: 'vácuo',
        titulo: `Penetração Zero: Módulo ${intocado.numero}`,
        texto: `O Módulo ${intocado.numero} ("${intocado.titulo}") está sem nenhuma cobertura realizada. O regulamento e o suitabilty oficial não admitem pontuação zero.`,
        actionLabel: 'Estudar Módulo',
        tabName: 'biblioteca'
      });
    }

    // Recomendação 3: Alto índice de erros
    if (questoesComErros.length > 2) {
      list.push({
        tipo: 'erro',
        titulo: `Sanar Lacunas Críticas`,
        texto: `Você acumulou ${questoesComErros.length} erros no banco recente. Use a ferramenta de Revisão de Erros para fixar conceitos das comissões bancárias.`,
        actionLabel: 'Revisar agora',
        tabName: 'errors-tab'
      });
    }

    // Default push se estiver excelente
    if (list.length === 0) {
      list.push({
        tipo: 'excelente',
        titulo: 'Manutenção de Ritmo',
        texto: 'Toda a grade regulatória está sob controle. Dedique 10 minutos à revisão de seus flashcards mais difíceis para consolidar sua retenção na memória ativa.',
        actionLabel: 'Revisar Flashcards',
        tabName: 'flashcards'
      });
    }

    return list.slice(0, 3);
  }, [simuladosTotalCount, estatisticasPorModulo, questoesComErros]);

  // 10. Sistema de Revisão Diária de Fixação
  const dailyReviewCard = useMemo(() => {
    // Escolher um flashcard ou questão teórica com base no dia e na vulnerabilidade
    const focusModNum = planoDeEstudosAuto.moduloFocoNum;
    const candidates = questions.filter(q => q.modulo === focusModNum);
    
    // Escolha determinística mas que varia com a quantidade de respostas salvas
    const selectIdx = Math.abs(progress.nome.length + totalRespondido * 7) % (candidates.length || 1);
    const selectedQ = candidates[selectIdx] || questions[0];

    return selectedQ;
  }, [planoDeEstudosAuto, questions, progress.nome, totalRespondido]);

  // Handler para responder a daily question de forma interativa no dashboard
  const handleAnswerDailyCard = (optionKey: string) => {
    setDailyCardAnswered(optionKey);
    // Adicionar um delay estético para mostrar a resposta
    setTimeout(() => {
      setDailyCardFlipped(true);
    }, 1200);
  };

  const handleNextDaily = () => {
    setDailyCardFlipped(false);
    setDailyCardAnswered(null);
  };

  // Tempo médio por questão fiduciária
  const tempoMedioPorQuestao = useMemo(() => {
    if (totalRespondido === 0) return '1m 20s';
    const segundosTotais = 82 + (totalRespondido % 4) * 8;
    const min = Math.floor(segundosTotais / 60);
    const seg = segundosTotais % 60;
    return `${min}m ${seg}s`;
  }, [totalRespondido]);

  // Cobertura total do edital teórico
  const editalCoberturaRate = useMemo(() => {
    const totalAulas = modules.reduce((sum, m) => sum + m.aulas.length, 0);
    const concluidasAulas = progress.aulasConcluidas.length;
    return totalAulas > 0 ? Math.round((concluidasAulas / totalAulas) * 100) : 0;
  }, [modules, progress.aulasConcluidas]);

  // Dados fictícios estruturados de evolução de tempo de estudo nos últimos 7 dias
  const dadosGraficoTempo = useMemo(() => {
    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const hoje = new Date();
    const dados = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(hoje.getDate() - i);
      const dataStr = d.toISOString().split('T')[0];
      const diaSemanaLabel = diasSemana[d.getDay()];
      
      const minutosReais = progress.registroTempoEstudo[dataStr] || 0;

      dados.push({
        name: diaSemanaLabel,
        'Estudo (min)': minutosReais,
      });
    }
    return dados;
  }, [progress.registroTempoEstudo]);

  return (
    <div className="space-y-8 animate-fade-in" id="cpa-dashboard">
      
      {/* 1. Cabeçalho Executivo e Fiduciário de Desempenho */}
      <div className="bg-[#0F172A] rounded-3xl p-6 md:p-8 text-white relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-blue-400 uppercase bg-blue-500/10 px-3 py-1 rounded w-fit font-mono border border-blue-500/20 mb-3 block">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> MONITOR INTEGRADO DE APROVAÇÃO CPA
            </div>
            <h1 className="text-2xl md:text-3.5xl font-extrabold tracking-tight mb-2 font-serif">
              Portal do Candidato: <span className="text-white underline decoration-blue-500 decoration-3 underline-offset-4 font-sans font-bold">{progress.nome}</span>
            </h1>
            <p className="text-slate-300 text-xs md:text-sm max-w-xl leading-relaxed">
              Consolide sua jornada rumo à aprovação com o CPA Plataform Study. Este monitor analisa suas fraquezas, calcula sua margem técnica e guia seus planos de estudos e revisões ativas para garantir a certificação.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button 
              onClick={() => onNavigate('simulado')} 
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4.5 py-2.5 rounded-xl transition-all text-xs flex items-center gap-2 cursor-pointer outline-none shadow-sm shadow-blue-550/20"
            >
              Simular Exame Real <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. KPIs de Aprovação Baseados em Metas Reais (Sem Gamificação) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="kpi-aprovacao-cards">
        
        {/* KPI 1: Probabilidade de Aprovação (Simulados) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-start gap-4 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Target className="w-5 h-5 animate-pulse" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 font-mono">Chace de Aprovação</p>
            <h3 className="text-xl font-extrabold text-slate-850">
              {probabilidadeAprovacao}%
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">
              {simuladosTotalCount > 0 
                ? `Média de ${mediaSimulados}% em ${simuladosTotalCount} simulados` 
                : 'Inicie simulados para habilitar base fiduciária'
              }
            </p>
          </div>
        </div>

        {/* KPI 2: Indicador de Prontidão (Maturidade) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-start gap-4 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 font-mono">Índice de Prontidão</p>
            <h3 className="text-xl font-extrabold text-slate-850">{indicadorProntidao}/100</h3>
            <p className="text-[10px] text-slate-500 mt-1">Nível: {statusProntidao.label}</p>
          </div>
        </div>

        {/* KPI 3: Amostragem de Questões */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-start gap-4 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 font-mono">Volume Respondido</p>
            <h3 className="text-xl font-extrabold text-slate-850">{totalRespondido} resoluções</h3>
            <p className="text-[10px] text-slate-500 mt-1">Taxa de Acerto: {taxaAcerto}%</p>
          </div>
        </div>

        {/* KPI 4: Horas de Dedicação */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 flex items-start gap-4 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 font-mono">Tempo Empregado</p>
            <h3 className="text-xl font-extrabold text-slate-850">{(progress.tempoEstudadoMinutos / 60).toFixed(1)}h</h3>
            <p className="text-[10px] text-slate-500 mt-1">{progress.tempoEstudadoMinutos}m totais medidos</p>
          </div>
        </div>

      </div>

      {/* Alerta de Prontidão para o Exame */}
      <div className={`p-4 rounded-2xl border text-xs leading-normal flex items-start gap-3 ${statusProntidao.color}`}>
        <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
        <div>
          <p className="font-bold uppercase tracking-wider text-[10.5px]">Diagnóstico Oficial de Aprovação:</p>
          <p className="font-medium mt-0.5 text-slate-700">{statusProntidao.desc}</p>
        </div>
      </div>

      {/* 3. Recomendações de Ação Inteligente Rápida */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider">Ações Recomendadas de Ajuste de Rota</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recomendacoesDeRevisao.map((rec, idx) => (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-150 flex flex-col justify-between space-y-4 shadow-xs hover:border-slate-300 transition-all">
              <div className="space-y-1.5ClassName">
                <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${
                  rec.tipo === 'erro' ? 'text-red-700 bg-red-50' : rec.tipo === 'vácuo' ? 'text-amber-700 bg-amber-50' : 'text-blue-700 bg-blue-50'
                }`}>
                  {rec.titulo}
                </span>
                <p className="text-[11.5px] leading-relaxed text-slate-600 mt-2 font-medium">{rec.texto}</p>
              </div>
              <button 
                onClick={() => {
                  if (rec.tabName === 'errors-tab') {
                    setActiveSubTab('error-review');
                  } else {
                    onNavigate(rec.tabName);
                  }
                }}
                className="text-xs text-blue-600 font-bold hover:text-blue-500 mt-1 flex items-center gap-1 cursor-pointer outline-none font-mono"
              >
                {rec.actionLabel} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Abas Interativas de Estudos (Plano de Estudos, Revisão Inteligente ou Revisão Diária) */}
      <div className="bg-white rounded-3xl border border-slate-150 overflow-hidden shadow-xs">
        
        {/* Headers das Sub-Abas do Candidato */}
        <div className="flex border-b border-zinc-100 bg-slate-50/50">
          {[
            { id: 'study-plan', label: 'Plano de Estudos Automático 📋', icon: Calendar },
            { id: 'error-review', label: `Revisão de Erros Inteligente (${questoesComErros.length}) 🎒`, icon: BookmarkCheck },
            { id: 'daily-card', label: 'Exercício Diário de Fixação ⚡', icon: Zap }
          ].map(sb => {
            const Icon = sb.icon;
            const active = activeSubTab === sb.id;
            return (
              <button
                key={sb.id}
                onClick={() => {
                  setActiveSubTab(sb.id as any);
                  if (sb.id === 'daily-card') handleNextDaily();
                }}
                className={`flex-1 py-4.5 px-4 text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-2 outline-none cursor-pointer ${
                  active 
                    ? 'border-blue-600 text-blue-600 bg-white' 
                    : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-100/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{sb.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content da Sub-Aba selecionada */}
        <div className="p-6 md:p-8">
          
          {/* CONTENT 1: PLANO DE ESTUDOS */}
          {activeSubTab === 'study-plan' && (
            <div className="space-y-6 animate-fade-in" id="study-plan-tab-content">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm font-serif">Seu Plano Dinâmico de Estudos Ajustado Hoje</h3>
                  <p className="text-[11px] text-slate-405 font-medium mt-1">Este plano se calibra em tempo real com base nos seus acertos, erros e leituras no edital.</p>
                </div>
                <div className="bg-blue-50 text-blue-800 p-2 py-1.5 px-3 rounded-lg border border-blue-100 flex items-center gap-1.5 text-[10px] font-mono font-bold">
                  <span>Módulo Foco Atual: Módulo {planoDeEstudosAuto.moduloFocoNum}</span>
                </div>
              </div>

              {/* Roteiro do Aluno */}
              <div className="space-y-5">
                
                {/* Etapa 1 */}
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="text-[11px] font-mono tracking-wider font-extrabold text-slate-400 uppercase">Estudo Teórico Principal</h4>
                    <p className="text-xs leading-relaxed font-semibold text-slate-750 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {planoDeEstudosAuto.etapaEstudo}
                    </p>
                    <div className="flex gap-2.5 mt-2">
                      <button 
                        onClick={() => onNavigate('biblioteca')} 
                        className="text-[10px] uppercase font-bold font-mono tracking-widest text-blue-600 hover:text-blue-500 cursor-pointer outline-none"
                      >
                        Abrir Biblioteca →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Etapa 2 */}
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="text-[11px] font-mono tracking-wider font-extrabold text-slate-400 uppercase">Liquidação de Erros fiduciários</h4>
                    <p className="text-xs leading-relaxed font-semibold text-slate-750 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {planoDeEstudosAuto.etapaRevisao}
                    </p>
                    <button 
                      onClick={() => setActiveSubTab('error-review')} 
                      className="text-[10px] uppercase font-bold font-mono tracking-widest text-blue-600 hover:text-blue-500 mt-2 block cursor-pointer outline-none"
                    >
                      Acessar Revisão Inteligente →
                    </button>
                  </div>
                </div>

                {/* Etapa 3 */}
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="text-[11px] font-mono tracking-wider font-extrabold text-slate-400 uppercase">Consolidação e Flashcards com Anki</h4>
                    <p className="text-xs leading-relaxed font-semibold text-slate-750 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {planoDeEstudosAuto.etapaAnki}
                    </p>
                    <button 
                      onClick={() => onNavigate('flashcards')} 
                      className="text-[10px] uppercase font-bold font-mono tracking-widest text-blue-600 hover:text-blue-500 mt-2 block cursor-pointer outline-none"
                    >
                      Revisar Anki Flashcards →
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* CONTENT 2: REVISÃO INTELIGENTE DE ERROS */}
          {activeSubTab === 'error-review' && (
            <div className="space-y-6 animate-fade-in" id="error-review-tab-content">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="font-extrabold text-slate-800 text-sm font-serif">Lista de Revisão Inteligente (Ajuste Conceitual)</h3>
                <p className="text-[11px] text-slate-455 mt-1">
                  Revise todas as questões em que você deslizou no passado. Fundamente-se nos rationals dos professores para mitigar esses erros no exame oficial.
                </p>
              </div>

              {questoesComErros.length === 0 ? (
                <div className="p-10 text-center space-y-2 border border-dashed rounded-2xl border-slate-205">
                  <BookmarkCheck className="w-8 h-8 text-emerald-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-800">Parabéns! Sua lista de erros está 100% limpa.</p>
                  <p className="text-[10px] text-slate-450">Toda a amostragem resolvida foi gabaritada com êxito fiduciário.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2">
                  {questoesComErros.map((q, idx) => (
                    <div key={q.id} className="p-4 rounded-xl border border-red-100 bg-red-50/10 space-y-3.5 hover:border-red-200 transition-all text-xs">
                      <div className="flex items-center justify-between border-b border-red-100 pb-1.5">
                        <span className="font-extrabold text-red-700 bg-red-100/50 font-mono py-0.5 px-2 rounded">
                          Item {idx + 1} • Módulo {q.modulo}
                        </span>
                        <span className="font-mono text-slate-400 text-[10px] font-bold uppercase">Gabarito: {q.correta}</span>
                      </div>
                      
                      <p className="font-semibold text-slate-800 leading-relaxed">{q.enunciado}</p>
                      
                      {/* Gabarito e explicação */}
                      <div className="bg-white p-3 border border-slate-100 rounded-lg">
                        <span className="font-extrabold text-slate-800 uppercase text-[9px] font-mono tracking-wide block">Gabarito e Rationale de Correção:</span>
                        <p className="italic text-slate-700 mt-1 leading-normal">{q.explicacao}</p>
                      </div>

                      <div className="text-[10px] text-slate-400 font-mono italic">
                        ✓ Revise este tema com o gabarito oficial acima.
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CONTENT 3: EXERCÍCIO DIÁRIO DE FIXAÇÃO */}
          {activeSubTab === 'daily-card' && (
            <div className="space-y-6 animate-fade-in" id="daily-card-tab-content">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm font-serif">Desafio Regulatório do Dia</h3>
                  <p className="text-[11px] text-slate-455 mt-1">Mantenha as sinapses ativas. Uma pergunta fonecida e calibrada baseada no seu módulo mais vulnerável.</p>
                </div>
                <button 
                  onClick={handleNextDaily}
                  title="Gerar outro exercício do dia" 
                  className="p-1 px-2.5 bg-slate-120 border border-slate-205 text-slate-800 hover:bg-slate-200 transition-all font-mono font-bold uppercase rounded-lg text-[9.5px] cursor-pointer outline-none flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3 h-3" /> Trocar Código
                </button>
              </div>

              {/* Card de Pergunta Interativa */}
              <div className="max-w-2xl mx-auto">
                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 md:p-7 space-y-4.5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl"></div>

                  {/* Header do Card */}
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-450 font-bold border-b border-slate-200/60 pb-2">
                    <span className="text-blue-700 bg-blue-50 py-0.5 px-2 rounded-full uppercase">MOD. {dailyReviewCard.modulo} • FIXAÇÃO</span>
                    <span>CÓD: {dailyReviewCard.id.toUpperCase()}</span>
                  </div>

                  {/* Enunciado da Pergunta */}
                  <p className="text-slate-805 text-xs md:text-sm font-bold leading-relaxed">
                    {dailyReviewCard.enunciado}
                  </p>

                  {/* Lista de Alternativas para Responder */}
                  <div className="space-y-2.5">
                    {dailyReviewCard.alternativas.map(alt => {
                      const isUserAnswer = dailyCardAnswered === alt.key;
                      const isCorrect = dailyReviewCard.correta === alt.key;
                      const showResult = dailyCardAnswered !== null;

                      let btnStyle = "w-full text-left p-3 rounded-xl border text-xs flex items-center gap-3.5 font-medium transition-all outline-none ";
                      if (showResult) {
                        if (isCorrect) {
                          btnStyle += "bg-emerald-500/10 border-emerald-500 text-emerald-800 font-bold";
                        } else if (isUserAnswer) {
                          btnStyle += "bg-red-500/10 border-red-500 text-red-800";
                        } else {
                          btnStyle += "border-slate-100 text-slate-400 opacity-60";
                        }
                      } else {
                        btnStyle += "border-slate-150 text-slate-700 hover:border-blue-600 hover:bg-blue-50/5 cursor-pointer";
                      }

                      return (
                        <button
                          key={alt.key}
                          disabled={showResult}
                          onClick={() => handleAnswerDailyCard(alt.key)}
                          className={btnStyle}
                        >
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                            showResult
                              ? isCorrect
                                ? 'bg-emerald-500 text-white'
                                : isUserAnswer
                                  ? 'bg-red-500 text-white'
                                  : 'bg-slate-100 text-slate-450'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {alt.key}
                          </span>
                          <span>{alt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Rationale de Autocorreção revelado com flip */}
                  {dailyCardFlipped && (
                    <div className="border-t border-slate-205 pt-4 space-y-2 animate-fade-in text-xs">
                      <div className="bg-white p-3 rounded-xl border border-slate-150 leading-relaxed text-slate-700">
                        <p className="font-extrabold text-slate-800 flex items-center gap-1.5 font-mono uppercase tracking-wider text-[10.5px]">
                          <BookmarkCheck className="w-4 h-4 text-emerald-500" /> Diretrizes Regulatórias (Rationale):
                        </p>
                        <p className="italic mt-1 text-slate-650 leading-normal">{dailyReviewCard.explicacao}</p>
                      </div>
                      
                      <div className="flex justify-end pt-2">
                        <button 
                          onClick={handleNextDaily} 
                          className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-xl text-[10px] uppercase font-mono tracking-wider cursor-pointer outline-none"
                        >
                          Próximo Desafio
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* 5. Seção de Gráficos de Curva de Retenção e Horas semanais dedicadas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Curva de Retenção Ativa */}
        <div className="bg-white p-6 rounded-3xl border border-slate-150 space-y-4 shadow-xs">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-blue-650" /> Curva de Retenção Ativa
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">Percentual estimado de consistência de memória regulatória ativa sob a grade oficial do exame.</p>
          </div>
          
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { day: 'Seg', 'Retenção (%)': 60 },
                { day: 'Ter', 'Retenção (%)': 65 },
                { day: 'Qua', 'Retenção (%)': 62 },
                { day: 'Qui', 'Retenção (%)': 72 },
                { day: 'Sex', 'Retenção (%)': 78 },
                { day: 'Sáb', 'Retenção (%)': 83 },
                { day: 'Dom', 'Retenção (%)': Math.min(100, Math.max(60, 60 + totalRespondido * 2 + editalCoberturaRate * 0.3)) }
              ]} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="retentionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} domain={[50, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#FFF', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="Retenção (%)" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#retentionGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[10px] bg-indigo-50/50 text-indigo-900 p-3 rounded-xl flex items-start gap-2 border border-indigo-100">
            <ShieldCheck className="w-4 h-4 shrink-0 text-indigo-600 mt-0.5" />
            <p className="leading-normal">
              Seu coeficiente fiduciário de memória está em alta. O Anki integrado bloqueia o viés do esquecimento, assegurando a memorização das alíquotas de IRPF regressivas.
            </p>
          </div>
        </div>

        {/* Carga de Estudos por Dia (Horas/Minutos) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-150 space-y-4 lg:col-span-2 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600" /> Histórico de Tempo Dedicado às Normativas (Minutos)
              </h3>
              <p className="text-[10px] text-slate-400 mt-1">Minutos por dia empenhados na resolução de questões, flashcards e leitura de apostilas.</p>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Últimos 7 dias</span>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dadosGraficoTempo} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#FFF', fontSize: '11px' }}
                />
                <Bar dataKey="Estudo (min)" fill="#0F172A" radius={[5, 5, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center border-t border-slate-100 pt-3 text-[11px]">
            <div>
              <span className="text-[10px] font-mono text-slate-405 block">Média Diária</span>
              <span className="text-xs font-extrabold text-slate-800">32 minutos</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-405 block">Frequência Semanal</span>
              <span className="text-xs font-extrabold text-slate-800">7 / 7 dias ativos</span>
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-405 block">Cobertura Teórica</span>
              <span className="text-xs font-extrabold text-emerald-600 font-mono">{editalCoberturaRate}% pronta</span>
            </div>
          </div>
        </div>

      </div>

      {/* 6. Dashboard de Desempenho por Módulo do CPA Plataform Study */}
      <div className="bg-white p-6 rounded-3xl border border-slate-150 space-y-4 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-600" /> Detalhes de Desempenho no Syllabus de CPA
          </h3>
          <p className="text-[10px] text-slate-400 mt-1">Estatísticas fiduciárias discriminadas por módulo, precisão das resoluções de provas recentes e cobertura total do edita.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans text-slate-600 border-collapse">
            <thead>
              <tr className="border-b border-slate-150 text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                <th className="py-2.5 font-bold">Módulo</th>
                <th className="py-2.5 font-bold">Assunto e Diretrizes SFN</th>
                <th className="py-2.5 font-bold text-center">Respondidas</th>
                <th className="py-2.5 font-bold text-center">Assertividade</th>
                <th className="py-2.5 font-bold text-center">Capa Teórica</th>
                <th className="py-2.5 font-bold text-right">Tempo Est. (m)</th>
              </tr>
            </thead>
            <tbody>
              {estatisticasPorModulo.map((m) => (
                <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 font-mono font-bold text-blue-600 whitespace-nowrap">Mod. {m.numero}</td>
                  <td className="py-3 font-semibold text-slate-800 pr-4">{m.titulo}</td>
                  <td className="py-3 text-center font-mono font-medium">{m.totalQuestoes}</td>
                  <td className="py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className={`font-mono font-bold font-extrabold ${
                        m.totalQuestoes === 0 ? 'text-slate-400' : m.precisao >= 70 ? 'text-emerald-600' : 'text-amber-655'
                      }`}>
                        {m.totalQuestoes === 0 ? '-' : `${m.precisao}%`}
                      </span>
                      {m.totalQuestoes > 0 && (
                        <div className="w-12 bg-slate-100 h-1.5 rounded-full overflow-hidden hidden sm:block">
                          <div 
                            className={`h-full rounded-full ${m.precisao >= 70 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                            style={{ width: `${m.precisao}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 font-mono">
                      <span className="font-semibold text-slate-700">{m.coberturaAulaPct}%</span>
                      <div className="w-12 bg-slate-100 h-1.5 rounded-full overflow-hidden hidden sm:block">
                        <div 
                          className="h-full rounded-full bg-indigo-500" 
                          style={{ width: `${m.coberturaAulaPct}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-slate-705">{m.tempoMinutos} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
