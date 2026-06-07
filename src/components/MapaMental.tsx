/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Network, 
  ChevronDown, 
  ChevronRight, 
  Search, 
  Compass, 
  ArrowRight, 
  ShieldCheck, 
  Building,
  Maximize2,
  Minimize2,
  FolderOpen
} from 'lucide-react';

interface MindNode {
  id: string;
  label: string;
  role: string;
  description: string;
  details?: string[];
  expanded?: boolean;
  children?: MindNode[];
}

export default function MapaMental() {
  const [activeExplainNode, setActiveExplainNode] = useState<MindNode | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Dados da árvore do SFN oficiais do edital CPA
  const [sfnTree, setSfnTree] = useState<MindNode[]>([
    {
      id: 'sfn_root',
      label: 'Sistema Financeiro Nacional (SFN)',
      role: 'Órgão de Intermediação Máxima',
      description: 'Estruturado para promover a poupança, investimento e circulação segura de ativos no Brasil.',
      details: ['Normativo: Fixa diretrizes', 'Supervisor: Fiscaliza e executa', 'Operador: Bancos, Cooperativas, B3'],
      expanded: true,
      children: [
        {
          id: 'cmn',
          label: 'CMN - Conselho Monetário Nacional',
          role: 'Órgão Normativo Superior de Moeda e Crédito',
          description: 'Define as diretrizes e regras macroeconômicas de crédito, câmbio e metas de inflação. 100% Normativo.',
          details: ['Ministro da Fazenda (Presidente)', 'Ministro do Planejamento e Orçamento', 'Presidente do BACEN'],
          expanded: true,
          children: [
            {
              id: 'bacen',
              label: 'BACEN - Banco Central do Brasil',
              role: 'Entidade Supervisora de Moedas e Crédito',
              description: 'Executa e faz cumprir as regras do SFN, cuidando da inflação, bancos e câmbio.',
              details: ['Emite papel-moeda', 'Recebe compulsórios', 'Fiscaliza e pune bancos comerciais', 'Zela por estabilidade'],
              expanded: true
            },
            {
              id: 'cvm',
              label: 'CVM - Comissão de Valores Mobiliários',
              role: 'Entidade Supervisora de Mercado de Capitais',
              description: 'Regula investimentos em bolsa, ações, debêntures e fundos de investimento para garantir transparência.',
              details: ['Garante simetria de informação', 'Fiscaliza administradoras de bolsas', 'Regula e pune fraudes de mercado', 'Não cobre conta bancária comercial'],
              expanded: true
            }
          ]
        },
        {
          id: 'cnsp',
          label: 'CNSP - Conselho de Seguros Privados',
          role: 'Órgão Normativo de Seguros Privados',
          description: 'Aplica diretrizes e metas de constituição, organização e reservas de seguros civis e capitalização.',
          details: ['Regula as seguradoras nacionais', 'Previdência Aberta (PGBL/VGBL)', 'Capitalização e Resseguros'],
          expanded: true,
          children: [
            {
              id: 'susep',
              label: 'SUSEP - Superintendência de Seguros Privados',
              role: 'Entidade Supervisora de Seguros, Previdência e Capitalização',
              description: 'Fiscaliza e zela pelos interesses dos consumidores de seguros planos e capitalização.',
              details: ['Aprova novos planos de seguros', 'Fiscaliza reservas técnicas fiduciárias', 'Zela pela rentabilidade do sistema aberto'],
              expanded: true
            }
          ]
        },
        {
          id: 'cnpc',
          label: 'CNPC - Conselho de Previdência Complementar',
          role: 'Órgão Normativo de Previdência Fechada',
          description: 'Fixa diretrizes de regimes fechados (fundos de pensão de empresas ou cooperativas fechadas).',
          details: ['Define solvência de fundos corporativos', 'Regula previdência fechada (EFPC)'],
          expanded: true,
          children: [
            {
              id: 'previc',
              label: 'PREVIC - Superintendência Nac. Pr. Complementar',
              role: 'Entidade Supervisora de Previdência Fechada',
              description: 'Executor da fiscalização e do fomento de planos fechados corporativos (EFPCs).',
              details: ['Autoriza fundos de pensão corporativos', 'Media conciliação entre associados', 'Zela pelas reservas técnicas de pensão fechada'],
              expanded: true
            }
          ]
        }
      ]
    }
  ]);

  // Função recursiva para alternar a expansão de um nó
  const toggleNode = (nodeId: string, list: MindNode[]): MindNode[] => {
    return list.map(node => {
      if (node.id === nodeId) {
        return { ...node, expanded: !node.expanded };
      }
      if (node.children) {
        return { ...node, children: toggleNode(nodeId, node.children) };
      }
      return node;
    });
  };

  const handleToggle = (id: string) => {
    setSfnTree(prev => toggleNode(id, prev));
  };

  // Funções recursivas brutas para expandir/recolher todos de uma vez
  const setAllExpandedState = (expanded: boolean, list: MindNode[]): MindNode[] => {
    return list.map(node => {
      const children = node.children ? setAllExpandedState(expanded, node.children) : undefined;
      return { ...node, expanded, children };
    });
  };

  const handleExpandAll = () => {
    setSfnTree(prev => setAllExpandedState(true, prev));
  };

  const handleCollapseAll = () => {
    setSfnTree(prev => setAllExpandedState(false, prev));
  };

  // Verificar se o termo pesquisado bate com o rótulo ou cargo
  const nodeMatchesSearch = (node: MindNode, query: string): boolean => {
    if (!query) return false;
    const lowerQuery = query.toLowerCase();
    return node.label.toLowerCase().includes(lowerQuery) || 
           node.role.toLowerCase().includes(lowerQuery) ||
           node.description.toLowerCase().includes(lowerQuery);
  };

  // Renderização recursiva limpa da árvore executiva fiduciária com suporte de busca
  const renderNode = (node: MindNode, depth = 0) => {
    const hasChildren = node.children && node.children.length > 0;
    const isClickedExplain = activeExplainNode && activeExplainNode.id === node.id;
    const isSearchMatched = searchTerm ? nodeMatchesSearch(node, searchTerm) : false;

    return (
      <div key={node.id} className="space-y-3" style={{ marginLeft: `${depth * 14}px` }}>
        <div 
          onClick={() => {
            setActiveExplainNode(node);
            if (hasChildren && depth > 0 && !searchTerm) {
              handleToggle(node.id);
            }
          }}
          className={`p-3.5 rounded-xl border transition-all md:max-w-xl cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-xs ${
            isSearchMatched 
              ? 'ring-2 ring-blue-600 bg-blue-50 border-blue-400'
              : isClickedExplain
                ? 'bg-[#1E293B] border-slate-700 text-white shadow-sm'
                : 'bg-white border-slate-150 text-slate-800 hover:border-slate-350'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Building className={`w-4 h-4 mt-0.5 shrink-0 ${isClickedExplain ? 'text-blue-450' : 'text-slate-400'}`} />
            <div>
              <h4 className={`font-bold text-[11px] md:text-xs leading-tight ${isClickedExplain ? 'text-white' : 'text-slate-800'}`}>
                {node.label}
              </h4>
              <p className={`text-[10px] font-semibold font-mono mt-0.5 ${isClickedExplain ? 'text-slate-400' : 'text-slate-400'}`}>
                {node.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isSearchMatched && (
              <span className="bg-blue-600 text-white text-[8px] font-extrabold uppercase font-mono px-1.5 py-0.5 rounded animate-pulse">Match</span>
            )}
            {hasChildren && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggle(node.id);
                }}
                className={`p-1 rounded-md hover:bg-slate-100 outline-none cursor-pointer text-slate-450 hover:text-slate-850`}
              >
                {node.expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            )}
            <ArrowRight className="w-3.5 h-3.5 text-slate-300 hidden sm:block" />
          </div>
        </div>

        {/* Filhos recursivos contidos */}
        {hasChildren && (node.expanded || !!searchTerm) && (
          <div className="border-l-1.5 border-slate-200 pl-4 space-y-3">
            {node.children!.map(child => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in" id="cpa-mapas-mentais">
      
      {/* 1. Dashboard Superior de Controle */}
      <div className="bg-white p-5 rounded-2xl border border-slate-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
        <div>
          <h2 className="text-sm font-extrabold text-slate-850 flex items-center gap-2 uppercase tracking-wider font-mono">
            <Network className="w-5 h-5 text-blue-600" /> Mapa Diretor SFN Interativo
          </h2>
          <p className="text-xs text-slate-450 leading-relaxed mt-1">
            Pesquise órgãos de CPA ou expanda e colapse a árvore conceitual regulatória para estudar suas competências.
          </p>
        </div>
        
        {/* Controles do Menu */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Busca */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Pesquisar órgão (CVM, BACEN, meta)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent outline-none text-slate-650 w-full font-medium"
            />
          </div>

          <button 
            onClick={handleExpandAll}
            title="Expandir Árvore Completa"
            className="p-2 border border-slate-200 hover:border-slate-350 bg-white rounded-xl text-slate-600 hover:text-slate-900 cursor-pointer text-xs flex items-center gap-1 shrink-0 font-bold font-mono"
          >
            <Maximize2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">EXPANDIR</span>
          </button>

          <button 
            onClick={handleCollapseAll}
            title="Recolher Árvore Completa"
            className="p-2 border border-slate-200 hover:border-slate-350 bg-white rounded-xl text-slate-600 hover:text-slate-900 cursor-pointer text-xs flex items-center gap-1 shrink-0 font-bold font-mono"
          >
            <Minimize2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">RECOLHER</span>
          </button>
        </div>
      </div>

      {/* 2. Grid de Conteúdo Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Árvore do SFN (2/3 colunas) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-50 p-5 md:p-7 rounded-3xl border border-slate-150 space-y-4 overflow-x-auto min-h-[460px]">
            {sfnTree.map(root => renderNode(root))}
          </div>
        </div>

        {/* Painel de Prerrogativas Fiduciárias (1/3 coluna) */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-150 space-y-5 text-xs min-h-[280px] shadow-xs">
            {activeExplainNode ? (
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[9px] font-mono font-bold text-blue-700 uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                    DIRETRIZ OFICIAL CPA
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-800 mt-3">{activeExplainNode.label}</h3>
                  <p className="text-[10px] text-slate-450 font-mono mt-0.5 font-bold uppercase">{activeExplainNode.role}</p>
                </div>

                <div className="space-y-2 leading-normal">
                  <p className="font-extrabold text-slate-850 font-mono text-[9.5px] uppercase tracking-wider">Atribuição & Prerrogativas:</p>
                  <p className="text-slate-650 font-medium bg-slate-50/50 p-3 rounded-lg border border-slate-100">{activeExplainNode.description}</p>
                </div>

                {activeExplainNode.details && activeExplainNode.details.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-extrabold text-slate-800 font-mono text-[9.5px] uppercase tracking-wider">Tópicos Críticos para a CPA:</p>
                    <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
                      {activeExplainNode.details.map((detail, idx) => (
                        <li key={idx} className="font-medium">{detail}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center space-y-3.5 h-64 text-slate-405">
                <Compass className="w-10 h-10 text-slate-350 animate-pulse" />
                <h4 className="font-extrabold text-slate-700 uppercase tracking-wider font-mono text-[10px]">Aguardando seleção</h4>
                <p className="text-[10.5px] leading-relaxed max-w-[200px] text-slate-450">Toque em qualquer órgão ou autarquia regulada na árvore ao lado para consolidar as funções de aprovação.</p>
              </div>
            )}
          </div>

          <div className="bg-[#0f172a] text-white p-5 rounded-2xl border border-slate-800 shadow-xs flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#10b981] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[10px] font-bold text-[#10b981] font-mono uppercase tracking-widest mb-1">Relação Superior SFN</h4>
              <p className="text-[10.5px] text-slate-300 leading-relaxed font-sans">
                Conselhos Normativos (CMN, CNSP, CNPC) apenas deliberam políticas regulatórias de governos. Supervisoras (BACEN, CVM, SUSEP, PREVIC) colocam em prática e punem infratores fiduciários.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
