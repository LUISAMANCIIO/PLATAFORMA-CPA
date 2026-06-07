/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Module, Question, Flashcard, GlossaryItem } from '../types';
import { cpaModules, cpaFlashcards, cpaQuestions, cpaGlossary } from '../data/cpaData';
import { 
  Search, 
  BookOpen, 
  HelpCircle, 
  BrainCircuit, 
  FileText, 
  ArrowRight,
  Target,
  Bookmark
} from 'lucide-react';

interface BuscaGlobalProps {
  onNavigate: (aba: string) => void;
}

export default function BuscaGlobal({ onNavigate }: BuscaGlobalProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Busca em tudo
  const results = useMemo(() => {
    if (!searchTerm.trim() || searchTerm.length < 2) {
      return { aulas: [], questoes: [], flashcards: [], glossario: [], total: 0 };
    }

    const term = searchTerm.toLowerCase();

    // 1. Aulas
    const aulasMatches: { title: string; desc: string; modNum: number }[] = [];
    cpaModules.forEach(mod => {
      mod.aulas.forEach(aula => {
        if (
          aula.titulo.toLowerCase().includes(term) ||
          aula.descricao.toLowerCase().includes(term) ||
          aula.conteudoCompleto.toLowerCase().includes(term)
        ) {
          aulasMatches.push({
            title: aula.titulo,
            desc: aula.descricao,
            modNum: mod.numero
          });
        }
      });
    });

    // 2. Questões
    const questoesMatches = cpaQuestions.filter(q => 
      q.enunciado.toLowerCase().includes(term) ||
      q.explicacao.toLowerCase().includes(term)
    );

    // 3. Flashcards
    const flashcardsMatches = cpaFlashcards.filter(fc => 
      fc.pergunta.toLowerCase().includes(term) ||
      fc.resposta.toLowerCase().includes(term)
    );

    // 4. Glossário
    const glossarioMatches = cpaGlossary.filter(item => 
      item.sigla.toLowerCase().includes(term) ||
      item.significado.toLowerCase().includes(term) ||
      item.contexto.toLowerCase().includes(term)
    );

    const total = aulasMatches.length + questoesMatches.length + flashcardsMatches.length + glossarioMatches.length;

    return {
      aulas: aulasMatches,
      questoes: questoesMatches,
      flashcards: flashcardsMatches,
      glossario: glossarioMatches,
      total
    };
  }, [searchTerm]);

  return (
    <div className="space-y-8" id="cpa-busca-global-view">
      {/* Barra de Busca Gigante Estilo Google */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 max-w-3xl mx-auto space-y-4 text-center">
        <h1 className="text-xl font-extrabold text-slate-800">Busca Inteligente CPA</h1>
        <p className="text-xs text-slate-400">Insira siglas, termos ou trechos conceituais da apostila para pesquisar em todo o ecossistema.</p>
        
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Pesquise por LCI, Come-Cotas, SAC vs Price, DeFi, etc..."
            className="w-full text-sm outline-none bg-transparent text-slate-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {searchTerm.trim() !== '' && searchTerm.length >= 2 && (
          <p className="text-xs text-slate-500 font-mono">
            {results.total} resultados correlacionados encontrados
          </p>
        )}
      </div>

      {/* Resultados da Busca */}
      {searchTerm.trim() !== '' && searchTerm.length >= 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto text-xs">
          
          {/* Coluna 1: Glossário e Aulas */}
          <div className="space-y-6">
            {/* Glossário */}
            {results.glossario.length > 0 && (
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-50 pb-2">
                  <Bookmark className="w-4 h-4 text-blue-600" /> Siglas dadas no Glossário
                </h3>

                <div className="space-y-4">
                  {results.glossario.map(item => (
                    <div 
                      key={item.sigla} 
                      onClick={() => onNavigate('glossario')}
                      className="p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all border border-slate-100 cursor-pointer space-y-1.5"
                    >
                      <span className="font-mono font-bold text-blue-900 uppercase block">{item.sigla}</span>
                      <p className="font-semibold text-slate-700">{item.significado}</p>
                      <p className="text-slate-500 leading-relaxed text-[11px]">{item.contexto}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Aulas */}
            {results.aulas.length > 0 && (
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-50 pb-2">
                  <BookOpen className="w-4 h-4 text-indigo-500" /> Aulas e Conteúdos
                </h3>

                <div className="space-y-3">
                  {results.aulas.map((aula, idx) => (
                    <div 
                      key={idx}
                      onClick={() => onNavigate('biblioteca')}
                      className="p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer flex justify-between items-center gap-4"
                    >
                      <div>
                        <span className="text-[10px] font-mono text-blue-500 uppercase tracking-wide">Módulo {aula.modNum}</span>
                        <h4 className="font-bold text-slate-800 text-xs mt-0.5">{aula.title}</h4>
                        <p className="text-slate-400 text-[10px] mt-0.5 line-clamp-1">{aula.desc}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Coluna 2: Questões e Flashcards */}
          <div className="space-y-6">
            {/* Questões */}
            {results.questoes.length > 0 && (
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-50 pb-2">
                  <Target className="w-4 h-4 text-emerald-500" /> Questões de Prova CPA
                </h3>

                <div className="space-y-4">
                  {results.questoes.map(q => (
                    <div 
                      key={q.id}
                      onClick={() => onNavigate('questoes')}
                      className="p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full font-bold">Módulo {q.modulo}</span>
                        <span className="text-[9px] text-slate-400">CPA Exam</span>
                      </div>
                      <p className="text-slate-700 font-semibold line-clamp-3 leading-relaxed">{q.enunciado}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Flashcards */}
            {results.flashcards.length > 0 && (
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-50 pb-2">
                  <BrainCircuit className="w-4 h-4 text-pink-500" /> Flashcards Anki
                </h3>

                <div className="space-y-4">
                  {results.flashcards.map(fc => (
                    <div 
                      key={fc.id}
                      onClick={() => onNavigate('flashcards')}
                      className="p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer space-y-2 bg-pink-50/5"
                    >
                      <div>
                        <p className="text-[10px] font-mono font-bold text-pink-500 uppercase">Pergunta:</p>
                        <p className="text-slate-800 font-semibold mt-0.5">{fc.pergunta}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-mono font-bold text-emerald-500 uppercase">Resposta:</p>
                        <p className="text-slate-500 line-clamp-2 mt-0.5">{fc.resposta}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Página Inicial de Busca com Sugestões */}
      {(!searchTerm.trim() || searchTerm.length < 2) && (
        <div className="max-w-2xl mx-auto text-center py-6 space-y-4 text-xs text-slate-400">
          <BookOpen className="w-12 h-12 text-slate-200 mx-auto" />
          <h3 className="font-semibold text-slate-600">O que você gostaria de revisar hoje?</h3>
          <p className="max-w-md mx-auto">Insira palavras, conceitos fiduciários do Mercado, termos cambiais ou siglas do SFN. Sugerimos buscar pelos temos populares abaixo:</p>
          <div className="flex gap-2 flex-wrap justify-center pt-2">
            {['CMN', 'Compulsório', 'PGBL e VGBL', 'CVM 175', 'Tabela Regressiva', 'FGC', 'SAC vs Price'].map(tag => (
              <button
                key={tag}
                onClick={() => setSearchTerm(tag)}
                className="bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer text-slate-600 font-semibold px-3 py-1.5 rounded-full text-xs transition-all outline-none"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
