/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { cpaGlossary } from '../data/cpaData';
import { GlossaryItem } from '../types';
import { 
  BookOpen, 
  Search, 
  HelpCircle, 
  X, 
  Lightbulb, 
  ChevronRight,
  TrendingUp,
  Bookmark
} from 'lucide-react';

export default function Glossario() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeItem, setActiveItem] = useState<GlossaryItem | null>(cpaGlossary[0]);

  // Filtragem dos itens de siglas
  const filteredGlossary = useMemo(() => {
    return cpaGlossary.filter(item => 
      item.sigla.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.significado.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.contexto.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  return (
    <div className="space-y-8" id="cpa-glossario-view">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" /> Glossário Inteligente do Mercado Financeiro
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Pesquisa instantânea de siglas, termos técnicos e premissas normativas para CPA.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-100 py-1.5 px-3 rounded-full">
          {cpaGlossary.length} termos integrados
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Barra de Busca e Lista de Siglas */}
        <div className="lg:col-span-1 space-y-4">
          {/* Busca */}
          <div className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar sigla..."
              className="text-xs outline-none bg-transparent w-full text-slate-600"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Lista Rolável */}
          <div className="bg-white rounded-2xl border border-slate-100 p-2 space-y-1.5 max-h-[460px] overflow-y-auto">
            {filteredGlossary.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">Nenhum termo encontrado.</p>
            ) : (
              filteredGlossary.map((item) => (
                <button
                  key={item.sigla}
                  onClick={() => setActiveItem(item)}
                  className={`w-full text-left p-3 rounded-xl transition-all text-xs flex items-center justify-between gap-3 ${
                    activeItem?.sigla === item.sigla
                      ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/10'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <span className="font-mono font-bold uppercase block text-xs">{item.sigla}</span>
                    <span className={`text-[10px] truncate max-w-[140px] block ${activeItem?.sigla === item.sigla ? 'text-blue-10/70' : 'text-slate-400'}`}>
                      {item.significado}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Quadro Analítico Detalhado do Item Selecionado */}
        <div className="lg:col-span-3">
          {activeItem ? (
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6 min-h-[340px] flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-4">
                  <span className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">
                    Sopa de Letrinhas Resolvida
                  </span>
                  <h2 className="text-3xl font-extrabold text-blue-900 mt-2 font-mono uppercase tracking-tight">{activeItem.sigla}</h2>
                  <h4 className="text-base text-slate-500 font-medium mt-1">{activeItem.significado}</h4>
                </div>

                <div className="space-y-2 leading-relaxed text-xs">
                  <p className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Bookmark className="w-4 h-4 text-blue-600" /> Definição e Aplicação na Prova:
                  </p>
                  <p className="text-slate-600 bg-slate-50 p-4 rounded-xl leading-relaxed whitespace-pre-wrap">
                    {activeItem.contexto}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 flex gap-3 text-xs text-amber-700 items-start mt-6">
                <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold">Por que esse termo importa?</h4>
                  <p className="text-amber-800 leading-relaxed mt-1">
                    O CPA Plataform Study recomenda testar intensamente os termos e siglas para não confundi-los. Mantenha um checklist mental das atribuições de bancos emissores e de devedores regulados no SFN.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-3xl text-center shadow-sm border border-slate-100 h-96 flex flex-col items-center justify-center space-y-4 text-slate-400">
              <BookOpen className="w-12 h-12 text-slate-300 animate-pulse" />
              <h3 className="font-semibold text-slate-600">Nenhum termo ativo</h3>
              <p className="text-xs">Selecione uma sigla corporativa à esquerda para ler os detalhes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
