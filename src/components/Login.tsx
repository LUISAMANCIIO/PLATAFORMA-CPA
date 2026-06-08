/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lock, User, ShieldAlert, ArrowRight, BookOpen, Eye, EyeOff } from 'lucide-react';
import { AppUser } from '../types';

interface LoginProps {
  users: AppUser[];
  onLogin: (user: AppUser) => void;
}

export default function Login({ users, onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Quick fill logins
  const handleQuickFill = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos do formulário de acesso.');
      return;
    }

    setIsLoading(true);

    // Simulate a brief authenticating delay for premium look-and-feel
    setTimeout(() => {
      const normalizedUser = username.toLowerCase().trim();
      const matchedUser = users.find((item) => {
        return item.username.toLowerCase() === normalizedUser && item.password === password && item.active !== false;
      });

      if (matchedUser) {
        onLogin(matchedUser);
      } else {
        setError('Usuário ou senha incorretos. Verifique suas credenciais de acesso.');
        setIsLoading(false);
      }
    }, 600);
  };

  return (
    <div id="login-screen-root" className="min-h-screen bg-gradient-to-tr from-slate-200 via-slate-300 to-blue-300/80 flex flex-col items-center justify-center p-4 md:p-8 font-sans relative overflow-hidden">
      
      {/* Dynamic atmospheric light spots */}
      <div className="absolute top-[-25%] left-[-15%] w-[60%] h-[60%] bg-blue-500/15 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[55%] bg-slate-500/20 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute top-[30%] right-[20%] w-[120px] h-[120px] bg-indigo-500/10 rounded-full blur-[60px] pointer-events-none"></div>
      
      {/* Decorative floating minimal elements */}
      <div className="absolute top-12 left-12 w-24 h-24 border border-blue-500/5 rounded-full pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-16 right-16 w-36 h-36 border-2 border-slate-500/5 rounded-3xl rotate-45 pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Main interactive login card - premium tech-inspired slate glass */}
        <div 
          id="login-card-container" 
          className="bg-white/95 backdrop-blur-xl border border-slate-300/80 rounded-[32px] p-6 md:p-9 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.12)] relative overflow-hidden transition-all duration-500 hover:shadow-[0_30px_60px_-10px_rgba(15,23,42,0.18)] hover:border-slate-400/80 animate-fade-in"
        >
          {/* Superior dynamic color block with neon glow line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-slate-500"></div>

          {/* Logo Brand Header Block */}
          <div className="flex flex-col items-center justify-center text-center space-y-3 mb-8 pt-2">
            <div className="relative group">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full blur-md opacity-25 group-hover:opacity-45 transition duration-500"></div>
              <img 
                src="https://lh3.googleusercontent.com/d/1yirOxfkhX8l1hMmpv0P-XGQw35LbqS-F" 
                alt="CPA Plataform Study" 
                referrerPolicy="no-referrer"
                className="relative h-28 md:h-32 w-auto object-contain contrast-[1.08] saturate-[1.10] brightness-[1.02] transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50/80 border border-blue-200/50 px-3.5 py-1 rounded-full uppercase tracking-widest font-mono inline-block shadow-xs">
                Sistemas de Alta Performance
              </span>
              <p className="text-xs text-slate-600 font-bold max-w-xs mx-auto leading-relaxed">
                Engenharia de estudos e simulações analíticas de alta performance.
              </p>
            </div>
          </div>
 
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Error Alerts with Redesign */}
            {error && (
              <div 
                id="login-error-alert" 
                className="bg-red-50 text-red-700 border border-red-200 rounded-2xl p-3.5 flex items-start gap-2.5 animate-fade-in shadow-sm"
              >
                <ShieldAlert className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
                <p className="text-xs font-semibold leading-relaxed">{error}</p>
              </div>
            )}
 
            {/* Username input with elegant slate label & custom structure */}
            <div className="space-y-2 group">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-extrabold text-slate-500 group-focus-within:text-blue-600 uppercase tracking-widest font-mono transition-colors">
                  Identificador / E-mail
                </label>
              </div>
              <div className="relative transition-all duration-350">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center p-0.5">
                  <User className="w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  id="login-input-username"
                  type="text"
                  placeholder="Seu usuário cadastrado"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isLoading}
                  className="w-full text-xs text-slate-800 bg-slate-50/50 hover:bg-slate-50 border border-slate-200/90 focus:border-blue-500 focus:bg-white outline-none rounded-2xl pl-12 pr-4 py-4 focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold placeholder:text-slate-400 placeholder:font-medium"
                  autoComplete="username"
                />
              </div>
            </div>
 
            {/* Password input with eye action toggle */}
            <div className="space-y-2 group">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-extrabold text-slate-500 group-focus-within:text-blue-600 uppercase tracking-widest font-mono transition-colors">
                  Código de Acesso
                </label>
              </div>
              <div className="relative transition-all duration-350">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center p-0.5">
                  <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  id="login-input-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="w-full text-xs text-slate-800 bg-slate-50/50 hover:bg-slate-50 border border-slate-200/90 focus:border-blue-500 focus:bg-white outline-none rounded-2xl pl-12 pr-12 py-4 focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold placeholder:text-slate-450"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  className="absolute right-4.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer outline-none flex items-center justify-center"
                  title={showPassword ? "Ocultar senha" : "Exibir senha"}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>
 
            {/* Premium, sleek gradient button */}
            <button
              id="login-submit-button"
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-700 hover:from-blue-500 hover:via-indigo-550 hover:to-slate-600 active:scale-[0.985] text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 active:shadow-md transition-all text-xs flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none font-mono tracking-widest uppercase mt-4 outline-none border border-white/10"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Acesso Autorizado...
                </span>
              ) : (
                <>
                  Entrar na Plataforma
                  <ArrowRight className="w-4.5 h-4.5 text-white/90" />
                </>
              )}
            </button>
          </form>
        </div>
 
        {/* Subdued beautiful footer */}
        <div className="text-center text-[9px] text-slate-600 font-extrabold tracking-widest font-mono flex items-center justify-center gap-1.5 uppercase opacity-90 transition-opacity hover:opacity-100">
          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
          <span>ESTUDOS DE ALTA PERFORMANCE • CPA PLATAFORM • 2026</span>
        </div>
      </div>
 
    </div>
  );
}
