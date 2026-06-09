/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum DomainLevel {
  UNSTUDIED = 'unstudied',
  HARD = 'hard',
  MEDIUM = 'medium',
  EASY = 'easy'
}

export interface Flashcard {
  id: string;
  modulo: number | string;
  pagina?: number;
  pergunta: string;
  resposta: string;
  tipo: 'conceito' | 'glossario' | string;
  dominio?: DomainLevel;
  favorito?: boolean;
  revisadoEm?: string;
  historico?: ('easy' | 'medium' | 'hard' | 'again' | 'easy_again')[];
}

export interface Question {
  id: string;
  pagina?: number;
  modulo: number;
  tipo: 'extraida' | 'gerada_flashcard' | string;
  enunciado: string;
  alternativas: { key: string; text: string }[];
  correta: string; // 'A' | 'B' | 'C' | 'D'
  explicacao: string;
  favorito?: boolean;
  userAnswer?: string;
  respondidoEm?: string;
  status?: 'correct' | 'incorrect' | 'unanswered';
}

export interface GlossaryItem {
  sigla: string;
  significado: string;
  contexto: string;
}

export interface Lesson {
  id: string;
  modulo: number;
  titulo: string;
  descricao: string;
  conteudoCompleto: string;
  resumo: string;
}

export interface Module {
  id: string;
  numero: number;
  titulo: string;
  pagina_inicio: number;
  pagina_fim: number;
  aulas: Lesson[];
}

export interface SimuladoResultado {
  id: string;
  data: string;
  tipo: 'completo' | 'modulo' | 'rapido' | 'custom';
  moduloSelected?: number | string;
  totalQuestoes: number;
  acertos: number;
  rate: number;
}

export interface AppUser {
  id: string;
  username: string;
  email?: string;
  password: string;
  role: 'admin' | 'estudante';
  displayName: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProgress {
  nome: string;
  streak: number;
  ultimoAcesso: string;
  tempoEstudadoMinutos: number;
  aulasConcluidas: string[]; // ids das aulas concluidas
  questoesFavoritas: string[]; // ids das questoes
  flashcardsFavoritos: string[]; // ids dos flashcards
  respostasSalvas: { [questionId: string]: { answer: string; correct: boolean } };
  flashcardsDominio: { [flashcardId: string]: DomainLevel };
  registroTempoEstudo: { [dataStr: string]: number }; // data -> minutos: ex "2026-06-07" -> 45
  registroAcertosErros: { [dataStr: string]: { acertos: number; erros: number } };
  registroSimulados?: SimuladoResultado[]; // histórico de simulados salvos para cálculo de probabilidade e prontidão
}
