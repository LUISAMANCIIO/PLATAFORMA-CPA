/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
// @ts-nocheck

import React, { useState, useEffect } from 'react';
import { UserProgress, Module, Question, Flashcard, GlossaryItem, DomainLevel, SimuladoResultado, AppUser } from './types';
import { cpaModules, cpaQuestions, cpaFlashcards, cpaGlossary } from './data/cpaData';

// Subcomponentes Modulares
import Dashboard from './components/Dashboard';
import Biblioteca from './components/Biblioteca';
import AnkiFlashcards from './components/AnkiFlashcards';
import BancoQuestoes from './components/BancoQuestoes';
import Simulados from './components/Simulados';
import MapaMental from './components/MapaMental';
import Glossario from './components/Glossario';
import BuscaGlobal from './components/BuscaGlobal';
import Admin from './components/Admin';
import Login from './components/Login';

// Icons
import {
  LogOut,
  Menu,
  X,
  Gauge,
  BookOpen,
  Brain,
  CheckCircle,
  Clock,
  Flame,
  Layout,
  Trophy,
  HelpCircle as QuestionIcon,
  Search,
  Settings,
  Award,
  Network
} from 'lucide-react';

interface ScreenErrorBoundaryProps {
  children: React.ReactNode;
}

interface ScreenErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class ScreenErrorBoundary extends React.Component<ScreenErrorBoundaryProps, ScreenErrorBoundaryState> {
  constructor(props: ScreenErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: ''
    };
  }

  static getDerivedStateFromError(error: Error): ScreenErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Falha inesperada ao renderizar a tela.'
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Erro de renderização da tela ativa:', error, errorInfo);
  }

  componentDidUpdate(prevProps: ScreenErrorBoundaryProps) {
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({
        hasError: false,
        errorMessage: ''
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white border border-red-200 rounded-3xl p-8 text-sm text-slate-700 space-y-3">
          <h2 className="font-bold text-red-600">Essa tela encontrou um erro.</h2>
          <p>Tente recarregar a página. Se continuar, me envie a mensagem abaixo.</p>
          <pre className="bg-red-50 border border-red-100 rounded-2xl p-4 text-xs text-red-700 whitespace-pre-wrap overflow-x-auto">
            {this.state.errorMessage}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

const LOCAL_STORAGE_KEY = 'cpa_anbima_expert_progress';
const USERS_STORAGE_KEY = 'cpa_platform_users';
const CURRENT_USER_STORAGE_KEY = 'cpa_current_user';

const defaultUsers = (): AppUser[] => ([
  {
    id: 'user_admin_default',
    username: 'admin',
    password: 'admin',
    role: 'admin',
    displayName: 'Administrador',
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'user_estudante_default',
    username: 'estudante',
    password: 'senha123',
    role: 'estudante',
    displayName: 'Estudante CPA',
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]);

const normalizeUsers = (savedUsers: AppUser[] | null | undefined): AppUser[] => {
  if (!Array.isArray(savedUsers) || savedUsers.length === 0) {
    return defaultUsers();
  }

  const normalized = savedUsers
    .filter((user) => user && typeof user.username === 'string' && typeof user.password === 'string')
    .map((user) => ({
      ...user,
      displayName: user.displayName || user.username,
      role: user.role === 'admin' ? 'admin' : 'estudante',
      active: user.active !== false,
      updatedAt: user.updatedAt || new Date().toISOString()
    }));

  return normalized.length > 0 ? normalized : defaultUsers();
};
const defaultProgress = (): UserProgress => ({
  nome: 'Estudante CPA',
  streak: 0,
  ultimoAcesso: new Date().toISOString().split('T')[0],
  tempoEstudadoMinutos: 0,
  aulasConcluidas: [],
  questoesFavoritas: [],
  flashcardsFavoritos: [],
  respostasSalvas: {},
  flashcardsDominio: {},
  registroTempoEstudo: {},
  registroAcertosErros: {},
  registroSimulados: []
});

const normalizeProgress = (savedProgress: Partial<UserProgress> | null | undefined): UserProgress => {
  return {
    ...defaultProgress(),
    ...(savedProgress || {}),
    aulasConcluidas: savedProgress?.aulasConcluidas || [],
    questoesFavoritas: savedProgress?.questoesFavoritas || [],
    flashcardsFavoritos: savedProgress?.flashcardsFavoritos || [],
    respostasSalvas: savedProgress?.respostasSalvas || {},
    flashcardsDominio: savedProgress?.flashcardsDominio || {},
    registroTempoEstudo: savedProgress?.registroTempoEstudo || {},
    registroAcertosErros: savedProgress?.registroAcertosErros || {},
    registroSimulados: savedProgress?.registroSimulados || []
  };
};

const isValidFlashcard = (value: unknown): value is Flashcard => {
  if (!value || typeof value !== 'object') return false;
  const card = value as Partial<Flashcard>;
  return Boolean(
    typeof card.id === 'string' &&
    typeof card.pergunta === 'string' &&
    typeof card.resposta === 'string' &&
    (typeof card.modulo === 'number' || typeof card.modulo === 'string')
  );
};

const isValidQuestion = (value: unknown): value is Question => {
  if (!value || typeof value !== 'object') return false;
  const question = value as Partial<Question>;
  return Boolean(
    typeof question.id === 'string' &&
    typeof question.enunciado === 'string' &&
    typeof question.explicacao === 'string' &&
    typeof question.correta === 'string' &&
    typeof question.modulo === 'number' &&
    Array.isArray(question.alternativas)
  );
};

const parseStoredFlashcards = (rawValue: string | null): Flashcard[] => {
  if (!rawValue) return [];

  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidFlashcard);
  } catch (error) {
    console.error('Falha ao carregar flashcards extras.', error);
    return [];
  }
};

const parseStoredQuestions = (rawValue: string | null): Question[] => {
  if (!rawValue) return [];

  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidQuestion);
  } catch (error) {
    console.error('Falha ao carregar questões extras.', error);
    return [];
  }
};

export default function App() {
  // Estado para autenticação de usuário
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('cpa_is_logged_in') === 'true';
  });
  const [users, setUsers] = useState<AppUser[]>(() => {
    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);

    if (!savedUsers) {
      return defaultUsers();
    }

    try {
      return normalizeUsers(JSON.parse(savedUsers));
    } catch (error) {
      console.error('Falha ao carregar usuários salvos. Restaurando padrão.', error);
      return defaultUsers();
    }
  });
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const savedUser = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (!savedUser) return null;

    try {
      return JSON.parse(savedUser);
    } catch (error) {
      console.error('Falha ao restaurar o usuário autenticado.', error);
      return null;
    }
  });
  const [userRole, setUserRole] = useState<'admin' | 'estudante'>(() => {
    return (localStorage.getItem('cpa_user_role') as 'admin' | 'estudante') || 'admin';
  });

  // Estado para a aba atual
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Estados dos dados mutáveis da plataforma (recebem os estáticos de cpaData + dinâmicos inseridos pela IA/Admin)
  const [questions, setQuestions] = useState<Question[]>(cpaQuestions);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(cpaFlashcards);
  const [glossary, setGlossary] = useState<GlossaryItem[]>(cpaGlossary);

  // Estado Centralizado de progresso do aluno fiduciário (simplificado sem gamificação)
  const [progress, setProgress] = useState<UserProgress>(defaultProgress);

  // Carregar progresso do localStorage de início fiduciário com v2 de limpeza forçada
  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(normalizeUsers(users)));

    if (localStorage.getItem('cpa_clean_progress_v3') !== 'true') {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      localStorage.removeItem('cpa_extra_questions');
      localStorage.removeItem('cpa_extra_flashcards');
      localStorage.setItem('cpa_clean_progress_v3', 'true');
      setProgress(defaultProgress());
      setQuestions(cpaQuestions);
      setFlashcards(cpaFlashcards);
      return;
    }

    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const decoded = JSON.parse(saved);
        const normalized = normalizeProgress(decoded);
        setProgress(normalized);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
      } catch (e) {
        console.error('Falha de leitura do progresso salvo. Mantendo defaults.', e);
      }
    }

    // Carregar questões/flashcards extras do localStorage se existirem
    const extraQuestions = parseStoredQuestions(localStorage.getItem('cpa_extra_questions'));
    if (extraQuestions.length > 0) {
      setQuestions([...cpaQuestions, ...extraQuestions]);
      localStorage.setItem('cpa_extra_questions', JSON.stringify(extraQuestions));
    }

    const extraFlashcards = parseStoredFlashcards(localStorage.getItem('cpa_extra_flashcards'));
    if (extraFlashcards.length > 0) {
      setFlashcards([...cpaFlashcards, ...extraFlashcards]);
      localStorage.setItem('cpa_extra_flashcards', JSON.stringify(extraFlashcards));
    }

    if (currentUser) {
      const refreshedCurrentUser = normalizeUsers(users).find((item) => item.id === currentUser.id) || null;
      setCurrentUser(refreshedCurrentUser);
      if (refreshedCurrentUser) {
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(refreshedCurrentUser));
      }
    }
  }, []);

  useEffect(() => {
    const normalizedUsers = normalizeUsers(users);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(normalizedUsers));

    if (!currentUser) return;

    const refreshedCurrentUser = normalizedUsers.find((item) => item.id === currentUser.id) || null;

    if (!refreshedCurrentUser || refreshedCurrentUser.active === false) {
      setCurrentUser(null);
      setIsLoggedIn(false);
      localStorage.removeItem('cpa_is_logged_in');
      localStorage.removeItem('cpa_user_role');
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
      return;
    }

    setCurrentUser(refreshedCurrentUser);
    setUserRole(refreshedCurrentUser.role);
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(refreshedCurrentUser));
  }, [users]);

  useEffect(() => {
    if (!currentUser || !isLoggedIn) return;

    setProgress((prev) => {
      const nextProgress = { ...prev, nome: currentUser.displayName || prev.nome };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextProgress));
      return nextProgress;
    });
  }, [currentUser, isLoggedIn]);

  // Render checks must happen after all hook declarations
  if (!isLoggedIn) {
    return (
      <Login 
        users={users}
        onLogin={(user) => {
          setIsLoggedIn(true);
          setCurrentUser(user);
          setUserRole(user.role);
          localStorage.setItem('cpa_is_logged_in', 'true');
          localStorage.setItem('cpa_user_role', user.role);
          localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
          
          if (user.role === 'estudante') {
            setProgress(prev => {
              const updated = { ...prev, nome: user.displayName || 'Estudante CPA' };
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
              return updated;
            });
            // Switch to dashboard tab if they were previously somehow on admin page
            setActiveTab('dashboard');
          } else {
            setProgress(prev => {
              const updated = { ...prev, nome: user.displayName || 'Administrador' };
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
              return updated;
            });
          }
        }} 
      />
    );
  }

  // Salvar progresso
  const saveProgressState = (newProg: UserProgress) => {
    setProgress(newProg);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newProg));
  };

  // 1. AÇÃO: Concluir Aula
  const handleToggleLessonCompletion = (lessonId: string) => {
    const list = [...progress.aulasConcluidas];
    const isCompleted = list.includes(lessonId);
    let updatedList: string[];

    if (isCompleted) {
      updatedList = list.filter(id => id !== lessonId);
    } else {
      updatedList = [...list, lessonId];
    }

    const nextProgress: UserProgress = {
      ...progress,
      aulasConcluidas: updatedList
    };

    saveProgressState(nextProgress);
  };

  // 2. AÇÃO: Marcar Domínio Flashcard
  const handleUpdateFlashcardDomain = (id: string, domain: DomainLevel) => {
    const updatedDominios = {
      ...progress.flashcardsDominio,
      [id]: domain
    };

    const nextProgress: UserProgress = {
      ...progress,
      flashcardsDominio: updatedDominios
    };

    saveProgressState(nextProgress);
  };

  // 3. AÇÃO: Favoritar Flashcard
  const handleToggleFlashcardFavorite = (id: string) => {
    const list = [...progress.flashcardsFavoritos];
    const updated = list.includes(id) ? list.filter(itemId => itemId !== id) : [...list, id];
    
    saveProgressState({
      ...progress,
      flashcardsFavoritos: updated
    });
  };

  // 4. AÇÃO: Responder Questão do Banco
  const handleSaveQuestionAnswer = (questionId: string, answer: string, correct: boolean) => {
    const updatedRespostas = {
      ...progress.respostasSalvas,
      [questionId]: { answer, correct }
    };

    const nextProgress: UserProgress = {
      ...progress,
      respostasSalvas: updatedRespostas
    };

    saveProgressState(nextProgress);
  };

  // 4.1 AÇÃO: Salvar Resultado de Simulado no Histórico fiduciário
  const handleSaveSimuladoResultado = (resultado: SimuladoResultado) => {
    const list = progress.registroSimulados || [];
    const nextProgress: UserProgress = {
      ...progress,
      registroSimulados: [resultado, ...list]
    };
    saveProgressState(nextProgress);
  };

  // 5. AÇÃO: Favoritar Questão
  const handleToggleQuestionFavorite = (id: string) => {
    const list = [...progress.questoesFavoritas];
    const updated = list.includes(id) ? list.filter(itemId => itemId !== id) : [...list, id];
    
    saveProgressState({
      ...progress,
      questoesFavoritas: updated
    });
  };

  // 6. AÇÃO: Injetar nova questão via IA / Admin
  const handleAddNewGeneratedQuestion = (newQ: Question) => {
    const nextList = [...questions, newQ];
    setQuestions(nextList);
    // Salvar persistido na partição extra do localStorage
    const adminExtra = nextList.filter(item => item.id.includes('ia') || item.id.includes('admin') || item.id.includes('imported'));
    localStorage.setItem('cpa_extra_questions', JSON.stringify(adminExtra));
  };

  // 7. AÇÃO: Injetar novo flashcard via IA / Admin
  const handleAddCustomFlashcard = (fc: { pergunta: string; resposta: string; modulo: number }) => {
    const newCard: Flashcard = {
      id: `fc_generado_${Date.now()}`,
      modulo: fc.modulo,
      pergunta: fc.pergunta,
      resposta: fc.resposta,
      tipo: 'conceitual_ia',
      dominio: DomainLevel.UNSTUDIED,
      favorito: false
    };

    const nextList = [...flashcards, newCard];
    setFlashcards(nextList);

    const userExtra = nextList.filter(item => item.id.includes('fc_generado'));
    localStorage.setItem('cpa_extra_flashcards', JSON.stringify(userExtra));
  };

  // 8. AÇÃO: Injetar termo ao glossário local
  const handleAddNewGlossaryItem = (item: GlossaryItem) => {
    const nextList = [item, ...glossary];
    setGlossary(nextList);
  };

  const handleCreateUser = (payload: { username: string; password: string; role: 'admin' | 'estudante'; displayName: string }) => {
    const normalizedUsername = payload.username.trim().toLowerCase();

    if (users.some((item) => item.username.toLowerCase() === normalizedUsername)) {
      throw new Error('Já existe um usuário com esse login.');
    }

    const newUser: AppUser = {
      id: `user_${Date.now()}`,
      username: normalizedUsername,
      password: payload.password,
      role: payload.role,
      displayName: payload.displayName.trim() || payload.username.trim(),
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setUsers((prev) => [...prev, newUser]);
  };

  const handleUpdateUser = (userId: string, updates: Partial<AppUser>) => {
    setUsers((prev) => {
      const nextUsers = prev.map((item) => {
        if (item.id !== userId) return item;

        return {
          ...item,
          ...updates,
          username: updates.username ? updates.username.trim().toLowerCase() : item.username,
          displayName: updates.displayName ? updates.displayName.trim() : item.displayName,
          updatedAt: new Date().toISOString()
        };
      });

      const duplicateUsername = nextUsers.filter((item) => item.username === (updates.username || '').trim().toLowerCase()).length > 1;
      if (updates.username && duplicateUsername) {
        throw new Error('Esse login já está sendo usado por outro usuário.');
      }

      return nextUsers;
    });
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = users.find((item) => item.id === userId);
    if (!userToDelete) return;

    const adminCount = users.filter((item) => item.role === 'admin' && item.active !== false).length;

    if (userToDelete.role === 'admin' && adminCount <= 1) {
      throw new Error('É necessário manter pelo menos um usuário administrador ativo.');
    }

    setUsers((prev) => prev.filter((item) => item.id !== userId));
  };

  // Renderizador principal das abas
  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard progress={progress} modules={cpaModules} questions={questions} onNavigate={setActiveTab} />;
      case 'biblioteca':
        return <Biblioteca modules={cpaModules} progress={progress} onToggleLessonCompletion={handleToggleLessonCompletion} onNavigate={setActiveTab} onAddCustomFlashcard={handleAddCustomFlashcard} questions={questions} flashcards={flashcards} onSaveQuestionAnswer={handleSaveQuestionAnswer} onUpdateFlashcardDomain={handleUpdateFlashcardDomain} onToggleFlashcardFavorite={handleToggleFlashcardFavorite} onToggleQuestionFavorite={handleToggleQuestionFavorite} />;
      case 'flashcards':
        return <AnkiFlashcards initialFlashcards={flashcards} progress={progress} onUpdateFlashcardDomain={handleUpdateFlashcardDomain} onToggleFlashcardFavorite={handleToggleFlashcardFavorite} onAddCustomFlashcard={handleAddCustomFlashcard} />;
      case 'questoes':
        return <BancoQuestoes initialQuestions={questions} progress={progress} onSaveQuestionAnswer={handleSaveQuestionAnswer} onToggleQuestionFavorite={handleToggleQuestionFavorite} onAddNewGeneratedQuestion={handleAddNewGeneratedQuestion} />;
      case 'simulado':
        return <Simulados questions={questions} progress={progress} onSaveQuestionAnswer={handleSaveQuestionAnswer} onSaveSimuladoResultado={handleSaveSimuladoResultado} />;
      case 'mapas':
        return <MapaMental />;
      case 'glossario':
        return <Glossario />;
      case 'busca':
        return <BuscaGlobal onNavigate={setActiveTab} />;
      case 'admin':
        if (userRole !== 'admin') {
          return <Dashboard progress={progress} modules={cpaModules} questions={questions} onNavigate={setActiveTab} />;
        }
        return <Admin currentUser={currentUser} users={users} onCreateUser={handleCreateUser} onUpdateUser={handleUpdateUser} onDeleteUser={handleDeleteUser} onAddNewGeneratedQuestion={handleAddNewGeneratedQuestion} onAddCustomFlashcard={handleAddCustomFlashcard} onAddNewGlossaryItem={handleAddNewGlossaryItem} />;
      default:
        return <Dashboard progress={progress} modules={cpaModules} questions={questions} onNavigate={setActiveTab} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Estatísticas', icon: Gauge },
    { id: 'biblioteca', label: 'Biblioteca', icon: BookOpen },
    { id: 'flashcards', label: 'Anki Flashcards', icon: Brain },
    { id: 'questoes', label: 'Questões', icon: QuestionIcon },
    { id: 'simulado', label: 'Simulado', icon: CheckCircle },
    { id: 'mapas', label: 'Mapas Mentais', icon: Network },
    { id: 'glossario', label: 'Glossário', icon: Layout },
    { id: 'busca', label: 'Busca Global', icon: Search },
    ...(userRole === 'admin' ? [{ id: 'admin', label: 'Administração', icon: Settings }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans text-slate-800" id="cpa-workspace-root">
      
      {/* 1. SIDEBAR FOR DESKTOP */}
      <aside className="w-68 bg-[#090D1A] text-slate-350 hidden lg:flex flex-col justify-between h-screen sticky top-0 z-30 shrink-0 select-none border-r border-[#151B2E]">
        
        {/* Core Sidebar Header (Snug Logo area) */}
        <div>
          <div className="p-6 border-b border-[#121829] flex items-center justify-center bg-[#070A14]">
            <img 
              src="https://lh3.googleusercontent.com/d/1yirOxfkhX8l1hMmpv0P-XGQw35LbqS-F" 
              alt="CPA Plataform Study" 
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain contrast-[1.08] saturate-[1.10] brightness-[1.02]"
            />
          </div>

          <div className="p-4.5 space-y-5">
            <div className="px-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider font-mono">Navegação de Estudos</span>
            </div>
            
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left p-2.5 px-3.5 rounded-xl transition-all font-medium text-xs flex items-center gap-3.5 outline-none cursor-pointer ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/10 font-semibold' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5 shrink-0" />
                    <span className="text-xs">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Core Sidebar Footer (User details slot) */}
        <div className="p-4.5 border-t border-[#121829] bg-[#070A14]/60 flex items-center justify-between gap-3 text-slate-400">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-650 flex items-center justify-center font-bold text-white text-xs shadow-md border border-white/5">
              {progress.nome.substring(0, 2).toUpperCase()}
            </div>
            <div className="max-w-[120px]">
              <p className="font-extrabold text-xs text-slate-200 line-clamp-1">{progress.nome}</p>
              <span className="text-[9.5px] text-slate-500 font-bold block uppercase tracking-wider font-mono">Premium Access</span>
            </div>
          </div>
          <button 
            id="logout-button-sidebar"
            onClick={() => {
              setIsLoggedIn(false);
              setCurrentUser(null);
              localStorage.removeItem('cpa_is_logged_in');
              localStorage.removeItem('cpa_user_role');
              localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
            }}
            title="Sair da Conta"
            className="p-2 hover:bg-slate-905 hover:text-red-400 text-slate-550 rounded-xl transition-all cursor-pointer outline-none border border-transparent hover:border-red-950/20"
          >
            <LogOut className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE VIEW (Holds topbar + active view contents) */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        
        {/* Workspace dynamic context Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 sticky top-0 z-20 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            {/* Mobile menu Toggle */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl hover:bg-slate-100 transition-all text-slate-700 outline-none lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            
            {/* Context greetings: Welcome text on desktop, logo teaser on mobile */}
            <div className="hidden lg:block">
              <h2 className="text-sm font-extrabold text-slate-800 tracking-tight font-serif">
                🧑‍🎓 Portal de Estudos CPA
              </h2>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider font-mono">
                {activeTab === 'dashboard' ? 'Métricas Geral & Progresso' : `Módulo de ${activeTab}`}
              </p>
            </div>

            <div className="lg:hidden">
              <img 
                src="https://lh3.googleusercontent.com/d/1yirOxfkhX8l1hMmpv0P-XGQw35LbqS-F" 
                alt="CPA Plataform Study" 
                referrerPolicy="no-referrer"
                className="h-9 w-auto object-contain contrast-[1.08] saturate-[1.10] brightness-[1.02]"
              />
            </div>
          </div>

          {/* Quick Stats Grid widgets */}
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-blue-700 font-bold bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-100">
              <Flame className="w-3.5 h-3.5 fill-current text-blue-600" />
              <span>{progress.streak} {progress.streak === 1 ? 'dia' : 'dias'}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-slate-650 font-bold bg-slate-100 py-1.5 px-3 rounded-xl border border-slate-200">
              <span>⏱️ {progress.tempoEstudadoMinutos} min total</span>
            </div>
            
            <div className="w-px h-6 bg-slate-200 hidden md:block"></div>

            {/* Quick compact User widget (Mobile visible context) */}
            <div className="flex items-center gap-2 pl-1 hidden sm:flex">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-900 leading-none">{progress.nome}</p>
                <p className="text-[9px] text-slate-450 font-semibold uppercase mt-0.5 tracking-wider">CPA PRO</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-650 uppercase text-xs">
                {progress.nome.substring(0, 2).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* 3. MOBILE SIDEBAR OVERLAY */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div 
              className="w-68 bg-[#090D1A] text-slate-350 p-5 h-full flex flex-col justify-between text-xs space-y-6 shadow-2xl animate-slide-in relative border-r border-[#151B2E]"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="pb-5 mb-5 border-b border-[#121829] flex items-center justify-between">
                  <img 
                    src="https://lh3.googleusercontent.com/d/1yirOxfkhX8l1hMmpv0P-XGQw35LbqS-F" 
                    alt="CPA Plataform Study" 
                    referrerPolicy="no-referrer"
                    className="h-10 w-auto object-contain contrast-[1.08] saturate-[1.10] brightness-[1.02]"
                  />
                  <button 
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 px-2.5 rounded-lg text-slate-400 hover:bg-slate-900 outline-none hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full text-left p-2.5 px-3.5 rounded-xl font-medium flex items-center gap-3 transition-colors outline-none ${
                          isActive 
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/10' 
                            : 'text-slate-400 hover:text-white hover:bg-slate-900'
                        }`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t border-[#121829] pt-4 flex items-center justify-between gap-2 text-slate-400">
                <button 
                  id="logout-button-mobile"
                  onClick={() => {
                    setIsLoggedIn(false);
                    setCurrentUser(null);
                    localStorage.removeItem('cpa_is_logged_in');
                    localStorage.removeItem('cpa_user_role');
                    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 font-mono text-[10px] uppercase font-bold text-red-500 hover:text-red-400 transition-colors cursor-pointer outline-none"
                >
                  <LogOut className="w-4 h-4" /> Sair
                </button>
                <div className="text-[9px] text-slate-500 font-mono text-right">
                  CPA STUDY 2026
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. MAIN CENTRAL CONTENT STAGE */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <ScreenErrorBoundary>
            {renderActiveScreen()}
          </ScreenErrorBoundary>
        </main>
      </div>

    </div>
  );
}
