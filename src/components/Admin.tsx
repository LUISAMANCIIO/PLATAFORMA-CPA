/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Question, GlossaryItem, AppUser } from '../types';
import {
  Settings,
  PlusCircle,
  Upload,
  HelpCircle,
  BrainCircuit,
  BookOpen,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Users,
  KeyRound,
  PencilLine,
  Trash2
} from 'lucide-react';

interface AdminProps {
  currentUser: AppUser | null;
  users: AppUser[];
  onCreateUser: (payload: { username: string; password: string; role: 'admin' | 'estudante'; displayName: string }) => Promise<void> | void;
  onUpdateUser: (userId: string, updates: Partial<AppUser>) => Promise<void> | void;
  onDeleteUser: (userId: string) => Promise<void> | void;
  onAddNewGeneratedQuestion: (newQ: Question) => void;
  onAddCustomFlashcard: (fc: { pergunta: string; resposta: string; modulo: number }) => void;
  onAddNewGlossaryItem: (item: GlossaryItem) => void;
}

export default function Admin({
  currentUser,
  users,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onAddNewGeneratedQuestion,
  onAddCustomFlashcard,
  onAddNewGlossaryItem
}: AdminProps) {
  const [adminTab, setAdminTab] = useState<'usuarios' | 'questao' | 'flashcard' | 'glossario' | 'import'>('usuarios');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [qEnunciado, setQEnunciado] = useState('');
  const [qModulo, setQModulo] = useState<number>(1);
  const [qAltA, setQAltA] = useState('');
  const [qAltB, setQAltB] = useState('');
  const [qAltC, setQAltC] = useState('');
  const [qAltD, setQAltD] = useState('');
  const [qCorreta, setQCorreta] = useState('A');
  const [qExplicacao, setQExplicacao] = useState('');

  const [fPergunta, setFPergunta] = useState('');
  const [fResposta, setFResposta] = useState('');
  const [fModulo, setFModulo] = useState<number>(1);

  const [gSigla, setGSigla] = useState('');
  const [gSignificado, setGSignificado] = useState('');
  const [gContexto, setGContexto] = useState('');

  const [jsonPayload, setJsonPayload] = useState('');

  const [newUserName, setNewUserName] = useState('');
  const [newUserDisplayName, setNewUserDisplayName] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'estudante'>('estudante');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingDisplayName, setEditingDisplayName] = useState('');
  const [editingPassword, setEditingPassword] = useState('');
  const [editingRole, setEditingRole] = useState<'admin' | 'estudante'>('estudante');

  const triggerFeedback = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setFeedbackMsg('');
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }

    setFeedbackMsg(msg);
    setErrorMsg('');
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  const startEditingUser = (user: AppUser) => {
    setEditingUserId(user.id);
    setEditingDisplayName(user.displayName);
    setEditingPassword(user.password);
    setEditingRole(user.role);
  };

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newUserName.trim() || !newUserPassword.trim() || !newUserDisplayName.trim()) {
      triggerFeedback('Preencha login, nome de exibicao e senha para criar o usuario.', true);
      return;
    }

    try {
      await onCreateUser({
        username: newUserName,
        password: newUserPassword,
        role: newUserRole,
        displayName: newUserDisplayName
      });

      setNewUserName('');
      setNewUserDisplayName('');
      setNewUserPassword('');
      setNewUserRole('estudante');
      triggerFeedback('Usuario cadastrado com sucesso.');
    } catch (error: any) {
      triggerFeedback(error.message || 'Nao foi possivel criar o usuario.', true);
    }
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingUserId || !editingDisplayName.trim() || !editingPassword.trim()) {
      triggerFeedback('Preencha os dados necessarios para atualizar o usuario.', true);
      return;
    }

    try {
      await onUpdateUser(editingUserId, {
        displayName: editingDisplayName,
        password: editingPassword,
        role: editingRole
      });

      setEditingUserId(null);
      setEditingDisplayName('');
      setEditingPassword('');
      triggerFeedback('Usuario atualizado com sucesso.');
    } catch (error: any) {
      triggerFeedback(error.message || 'Nao foi possivel atualizar o usuario.', true);
    }
  };

  const handleDeleteManagedUser = async (user: AppUser) => {
    try {
      await onDeleteUser(user.id);

      if (editingUserId === user.id) {
        setEditingUserId(null);
        setEditingDisplayName('');
        setEditingPassword('');
      }

      triggerFeedback(`Usuario ${user.displayName} removido com sucesso.`);
    } catch (error: any) {
      triggerFeedback(error.message || 'Nao foi possivel remover o usuario.', true);
    }
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();

    if (!qEnunciado.trim() || !qAltA.trim() || !qAltB.trim() || !qAltC.trim() || !qAltD.trim()) {
      triggerFeedback('Preencha os campos obrigatorios e alternativas de A a D.', true);
      return;
    }

    onAddNewGeneratedQuestion({
      id: `q_admin_${Date.now()}`,
      modulo: Number(qModulo),
      tipo: 'admin_injected',
      enunciado: qEnunciado,
      alternativas: [
        { key: 'A', text: qAltA },
        { key: 'B', text: qAltB },
        { key: 'C', text: qAltC },
        { key: 'D', text: qAltD }
      ],
      correta: qCorreta,
      explicacao: qExplicacao || 'Definicao e fundamentacao administrativa correspondente.',
      pagina: 144
    });

    setQEnunciado('');
    setQAltA('');
    setQAltB('');
    setQAltC('');
    setQAltD('');
    setQExplicacao('');
    triggerFeedback('Nova questao adicionada com sucesso ao banco.');
  };

  const handleSaveFlashcard = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fPergunta.trim() || !fResposta.trim()) {
      triggerFeedback('Preencha a pergunta e resposta do flashcard.', true);
      return;
    }

    onAddCustomFlashcard({
      pergunta: fPergunta,
      resposta: fResposta,
      modulo: Number(fModulo)
    });

    setFPergunta('');
    setFResposta('');
    triggerFeedback('Novo flashcard adicionado ao deck de revisao.');
  };

  const handleSaveGlossary = (e: React.FormEvent) => {
    e.preventDefault();

    if (!gSigla.trim() || !gSignificado.trim() || !gContexto.trim()) {
      triggerFeedback('Preencha todos os campos do termo do glossario.', true);
      return;
    }

    onAddNewGlossaryItem({
      sigla: gSigla.toUpperCase(),
      significado: gSignificado,
      contexto: gContexto
    });

    setGSigla('');
    setGSignificado('');
    setGContexto('');
    triggerFeedback('Novo termo incorporado com sucesso ao glossario inteligente.');
  };

  const handleImportJson = (e: React.FormEvent) => {
    e.preventDefault();

    if (!jsonPayload.trim()) {
      triggerFeedback('Cole um JSON valido antes de clicar em Importar.', true);
      return;
    }

    try {
      const parsed = JSON.parse(jsonPayload);

      if (parsed.questoes && Array.isArray(parsed.questoes)) {
        parsed.questoes.forEach((q: any) => {
          onAddNewGeneratedQuestion({
            id: q.id || `q_imported_${Date.now()}_${Math.random()}`,
            modulo: q.modulo || 1,
            tipo: q.tipo || 'imported',
            enunciado: q.enunciado || '',
            alternativas: q.alternativas || [],
            correta: q.correta || 'A',
            explicacao: q.explicacao || 'Resolucao importada.',
            pagina: q.pagina || 144
          });
        });
        triggerFeedback(`Importado com sucesso: ${parsed.questoes.length} questoes.`);
      } else if (parsed.flashcards && Array.isArray(parsed.flashcards)) {
        parsed.flashcards.forEach((fc: any) => {
          onAddCustomFlashcard({
            pergunta: fc.pergunta || '',
            resposta: fc.resposta || '',
            modulo: fc.modulo || 1
          });
        });
        triggerFeedback(`Importado com sucesso: ${parsed.flashcards.length} flashcards.`);
      } else if (parsed.glossario && Array.isArray(parsed.glossario)) {
        parsed.glossario.forEach((term: any) => {
          onAddNewGlossaryItem({
            sigla: term.sigla || '',
            significado: term.significado || '',
            contexto: term.contexto || ''
          });
        });
        triggerFeedback(`Importado com sucesso: ${parsed.glossario.length} termos ao glossario.`);
      } else {
        throw new Error('O JSON colado nao segue nenhum dos esquemas esperados de lote.');
      }

      setJsonPayload('');
    } catch (err: any) {
      console.error(err);
      triggerFeedback(err.message || 'Falha ao processar o JSON. Certifique-se de que a estrutura esteja correta.', true);
    }
  };

  return (
    <div className="space-y-8" id="cpa-admin-workspace">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" /> Area de Administracao e Customizacao
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Expanda o acervo de estudos da plataforma adicionando novas aulas, perguntas, usuarios e siglas.
          </p>
        </div>
      </div>

      {feedbackMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 text-xs leading-relaxed max-w-xl mx-auto shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <p>{feedbackMsg}</p>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center gap-3 text-xs leading-relaxed max-w-xl mx-auto shadow-sm">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-4 space-y-2 h-fit text-xs">
          <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-3 px-2">Acoes de Gestao</h3>

          <button onClick={() => setAdminTab('usuarios')} className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${adminTab === 'usuarios' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <Users className="w-4 h-4" /> Gerenciar Usuarios
          </button>

          <button onClick={() => setAdminTab('questao')} className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${adminTab === 'questao' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <HelpCircle className="w-4 h-4" /> Nova Questao
          </button>

          <button onClick={() => setAdminTab('flashcard')} className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${adminTab === 'flashcard' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <BrainCircuit className="w-4 h-4" /> Novo Flashcard
          </button>

          <button onClick={() => setAdminTab('glossario')} className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${adminTab === 'glossario' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <BookOpen className="w-4 h-4" /> Novo Termo Glossario
          </button>

          <button onClick={() => setAdminTab('import')} className={`w-full text-left p-3 rounded-xl transition-all font-semibold flex items-center gap-2.5 ${adminTab === 'import' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <Upload className="w-4 h-4" /> Importar JSON Lote
          </button>
        </div>

        <div className="lg:col-span-3 bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 min-h-[400px] text-xs">
          {adminTab === 'usuarios' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Gestao de Usuarios</h3>
                <p className="text-slate-400">Cadastre novos acessos, altere senhas e ajuste o perfil de cada usuario.</p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <form onSubmit={handleCreateUserSubmit} className="space-y-4 p-5 rounded-2xl border border-slate-100 bg-slate-50/70">
                  <div className="flex items-center gap-2 text-slate-800">
                    <PlusCircle className="w-4 h-4 text-blue-600" />
                    <h4 className="font-bold">Adicionar novo usuario</h4>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Nome de exibicao</label>
                    <input type="text" value={newUserDisplayName} onChange={(e) => setNewUserDisplayName(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 outline-none bg-white" placeholder="Ex: Maria Silva" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Login do usuario</label>
                    <input type="text" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 outline-none bg-white" placeholder="Ex: maria.silva" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Senha inicial</label>
                    <input type="text" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 outline-none bg-white" placeholder="Defina uma senha" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Perfil</label>
                    <select value={newUserRole} onChange={(e) => setNewUserRole(e.target.value as 'admin' | 'estudante')} className="w-full border border-slate-200 rounded-xl p-3 bg-white">
                      <option value="estudante">Estudante</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>

                  <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-3 rounded-xl transition-all cursor-pointer">
                    Criar usuario
                  </button>
                </form>

                <form onSubmit={handleSaveUserEdit} className="space-y-4 p-5 rounded-2xl border border-slate-100 bg-white">
                  <div className="flex items-center gap-2 text-slate-800">
                    <PencilLine className="w-4 h-4 text-amber-500" />
                    <h4 className="font-bold">Editar usuario selecionado</h4>
                  </div>

                  {!editingUserId ? (
                    <p className="text-slate-500 leading-relaxed">Selecione um usuario na lista abaixo para alterar senha, nome de exibicao ou perfil.</p>
                  ) : (
                    <>
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700">Nome de exibicao</label>
                        <input type="text" value={editingDisplayName} onChange={(e) => setEditingDisplayName(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 outline-none bg-slate-50" />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700">Nova senha</label>
                        <input type="text" value={editingPassword} onChange={(e) => setEditingPassword(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 outline-none bg-slate-50" />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700">Perfil</label>
                        <select value={editingRole} onChange={(e) => setEditingRole(e.target.value as 'admin' | 'estudante')} className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50">
                          <option value="estudante">Estudante</option>
                          <option value="admin">Administrador</option>
                        </select>
                      </div>

                      <div className="flex gap-3">
                        <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-3 rounded-xl transition-all cursor-pointer">
                          Salvar alteracoes
                        </button>
                        <button type="button" onClick={() => { setEditingUserId(null); setEditingDisplayName(''); setEditingPassword(''); }} className="border border-slate-200 text-slate-700 font-bold px-5 py-3 rounded-xl transition-all cursor-pointer">
                          Cancelar
                        </button>
                      </div>
                    </>
                  )}
                </form>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-800">
                  <Users className="w-4 h-4 text-blue-600" />
                  <h4 className="font-bold">Usuarios cadastrados</h4>
                </div>

                <div className="space-y-3">
                  {users.map((user) => (
                    <div key={user.id} className="border border-slate-100 rounded-2xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-50/60">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-800">{user.displayName}</span>
                          <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${user.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-700'}`}>
                            {user.role}
                          </span>
                          {currentUser?.id === user.id && (
                            <span className="text-[10px] uppercase font-bold px-2 py-1 rounded-full bg-emerald-100 text-emerald-700">
                              Sessao atual
                            </span>
                          )}
                        </div>
                        <p className="text-slate-500 font-mono">@{user.username}</p>
                        {user.email && (
                          <p className="text-slate-400 font-mono text-[10px]">{user.email}</p>
                        )}
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <button type="button" onClick={() => startEditingUser(user)} className="border border-slate-200 text-slate-700 px-3 py-2 rounded-xl font-semibold flex items-center gap-2 cursor-pointer">
                          <KeyRound className="w-4 h-4" /> Editar
                        </button>
                        <button type="button" onClick={() => handleDeleteManagedUser(user)} disabled={currentUser?.id === user.id} className={`px-3 py-2 rounded-xl font-semibold flex items-center gap-2 ${currentUser?.id === user.id ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-red-50 text-red-700 border border-red-200 cursor-pointer'}`}>
                          <Trash2 className="w-4 h-4" /> Excluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {adminTab === 'questao' && (
            <form onSubmit={handleSaveQuestion} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Adicionar Nova Questao ao Banco</h3>
                <p className="text-slate-400">Escreva uma questao de multipla escolha com alternativas A, B, C e D.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-3 space-y-1.5">
                  <label className="font-bold text-slate-700">Enunciado da Questao *</label>
                  <textarea rows={4} placeholder="Digite o enunciado detalhado da pergunta do exame..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white focus:border-slate-300" value={qEnunciado} onChange={(e) => setQEnunciado(e.target.value)} required />
                </div>

                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa A *</label>
                  <input type="text" placeholder="Opcao A..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800" value={qAltA} onChange={(e) => setQAltA(e.target.value)} required />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa B *</label>
                  <input type="text" placeholder="Opcao B..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800" value={qAltB} onChange={(e) => setQAltB(e.target.value)} required />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa C *</label>
                  <input type="text" placeholder="Opcao C..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800" value={qAltC} onChange={(e) => setQAltC(e.target.value)} required />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="font-bold text-slate-700">Alternativa D *</label>
                  <input type="text" placeholder="Opcao D..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800" value={qAltD} onChange={(e) => setQAltD(e.target.value)} required />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Associar ao Modulo *</label>
                  <select className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50" value={qModulo} onChange={(e) => setQModulo(Number(e.target.value))}>
                    <option value={1}>Modulo 1: Estrutura do SFN</option>
                    <option value={2}>Modulo 2: Produtos do Mercado Financeiro</option>
                    <option value={3}>Modulo 3: Relacionamento com o Cliente</option>
                    <option value={4}>Modulo 4: Inovacao e ESG/DeFi</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Alternativa Correta *</label>
                  <select className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50" value={qCorreta} onChange={(e) => setQCorreta(e.target.value)}>
                    <option value="A">Alternativa A</option>
                    <option value="B">Alternativa B</option>
                    <option value="C">Alternativa C</option>
                    <option value="D">Alternativa D</option>
                  </select>
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <label className="font-bold text-slate-700">Explicacao / Fundamentacao Tecnica</label>
                  <textarea rows={3} placeholder="Digite a justificativa detalhada que ampara o gabarito oficial..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white" value={qExplicacao} onChange={(e) => setQExplicacao(e.target.value)} />
                </div>
              </div>

              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer">
                Adicionar Questao
              </button>
            </form>
          )}

          {adminTab === 'flashcard' && (
            <form onSubmit={handleSaveFlashcard} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Adicionar Novo Flashcard Anki</h3>
                <p className="text-slate-400">Escreva um cartao com pergunta objetiva na frente e resposta curta no verso.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Pergunta da Frente *</label>
                  <input type="text" placeholder="Exemplo: Qual a diferenca do PGBL e VGBL?" className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white" value={fPergunta} onChange={(e) => setFPergunta(e.target.value)} required />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Resposta do Verso *</label>
                  <textarea rows={3} placeholder="Digite a definicao direta de fixacao..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white" value={fResposta} onChange={(e) => setFResposta(e.target.value)} required />
                </div>

                <div className="space-y-1.5 w-full md:w-1/3">
                  <label className="font-bold text-slate-700">Modulo Correspondente</label>
                  <select className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50" value={fModulo} onChange={(e) => setFModulo(Number(e.target.value))}>
                    <option value={1}>Modulo 1: Estrutura do SFN</option>
                    <option value={2}>Modulo 2: Produtos do Mercado Financeiro</option>
                    <option value={3}>Modulo 3: Relacionamento com o Cliente</option>
                    <option value={4}>Modulo 4: Inovacao e ESG/DeFi</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer">
                Criar Flashcard
              </button>
            </form>
          )}

          {adminTab === 'glossario' && (
            <form onSubmit={handleSaveGlossary} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Adicionar Termo ou Sigla ao Glossario</h3>
                <p className="text-slate-400">Insira abreviacoes financeiras com definicoes conceituais.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Sigla (ex: COAF) *</label>
                  <input type="text" placeholder="COAF..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white" value={gSigla} onChange={(e) => setGSigla(e.target.value)} required />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Significado por extenso *</label>
                  <input type="text" placeholder="Significado por extenso..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white" value={gSignificado} onChange={(e) => setGSignificado(e.target.value)} required />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="font-bold text-slate-700">Definicao contextual *</label>
                  <textarea rows={4} placeholder="Descreva a atuacao do termo no contexto da plataforma..." className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 focus:bg-white" value={gContexto} onChange={(e) => setGContexto(e.target.value)} required />
                </div>
              </div>

              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer">
                Adicionar Termo
              </button>
            </form>
          )}

          {adminTab === 'import' && (
            <form onSubmit={handleImportJson} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800">Importacao de Lote em Massa via JSON</h3>
                <p className="text-slate-400">Cole um bloco estruturado de objetos JSON para popular questoes, flashcards ou glossario.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 text-slate-650 leading-relaxed font-mono text-[10px] space-y-2 border border-slate-100">
                  <p className="font-bold text-slate-800">Formato correto do lote de carga:</p>
                  <p>Para Questoes: <code className="bg-slate-200 px-1 rounded">{'{ "questoes": [ { "modulo": 1, "enunciado": "...", "alternativas": [ {"key":"A","text":"..."} ], "correta": "A", "explicacao": "..." } ] }'}</code></p>
                  <p>Para Flashcards: <code className="bg-slate-200 px-1 rounded">{'{ "flashcards": [ { "modulo": 1, "pergunta": "...", "resposta": "..." } ] }'}</code></p>
                  <p>Para Glossario: <code className="bg-slate-200 px-1 rounded">{'{ "glossario": [ { "sigla": "...", "significado": "...", "contexto": "..." } ] }'}</code></p>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-blue-600" /> Bloco JSON de Carga *
                  </label>
                  <textarea rows={8} placeholder='{ "questoes": [ ... ] }' className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs bg-slate-50 text-slate-800 font-mono focus:bg-white" value={jsonPayload} onChange={(e) => setJsonPayload(e.target.value)} required />
                </div>
              </div>

              <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer">
                Importar Bloco em Massa
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
