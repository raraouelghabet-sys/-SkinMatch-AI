import React, { useState } from 'react';
import { Sparkles, Heart, Star, ChevronRight, LogIn } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (email: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMess, setErrorMess] = useState('');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMess('Veuillez renseigner vos identifiants de membre.');
      return;
    }
    onLoginSuccess(email.trim());
  };

  const handleDemoBypass = () => {
    onLoginSuccess('dermatologue@skinmatch.ai');
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-2xl transition-all duration-300 space-y-6">
      
      {/* Brand Launcher illustration */}
      <div className="text-center space-y-3.5 pt-4">
        <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FFD1DC]/10 to-[#B088F9]/25 text-[#B088F9] border border-white/5 shadow-md">
          <Heart className="h-8 w-8 fill-[#B088F9]/25" />
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-lg bg-gradient-to-br from-[#FFD1DC] to-[#B088F9] text-[#0A0A0B] flex items-center justify-center text-[8px] font-black italic">
            AI
          </div>
        </div>
        
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white leading-none">
            SkinMatch <span className="text-[#B088F9]">AI</span>
          </h1>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-1.5 leading-none">
            La formule sur-mesure de votre dôme protecteur
          </p>
        </div>
      </div>

      {/* Main Form and description */}
      <form onSubmit={handleManualLogin} className="space-y-4">
        
        <p className="text-xs text-zinc-400 leading-relaxed text-center">
          Accédez aux dernières innovations du soin cutané personnalisé par intelligence artificielle.
        </p>

        {errorMess && (
          <div className="p-3 bg-[#B088F9]/10 text-[#C8ACFA] border border-white/10 rounded-xl text-xs text-center font-semibold animate-shake">
            {errorMess}
          </div>
        )}

        <div className="space-y-3">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Adresse Email</span>
            <input
              id="login-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre_adresse@sephora.com"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#B088F9] transition-all"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Mot de passe</span>
            <input
              id="login-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#B088F9] transition-all"
            />
          </div>
        </div>

        <button
          id="login-submit-btn"
          type="submit"
          className="w-full py-3.5 bg-white text-black font-semibold rounded-xl text-xs transition-transform cursor-pointer flex items-center justify-center gap-2 active:scale-95 duration-150 hover:bg-zinc-100"
        >
          <LogIn className="h-4 w-4" /> Se connecter en membre
        </button>
      </form>

      {/* Bypass developer direct access to let judges test instantly */}
      <div className="pt-2 border-t border-white/5 text-center space-y-3">
        <span className="text-[10px] font-extrabold text-zinc-500 block uppercase tracking-wider">
          Évaluation rapide
        </span>

        <button
          id="login-bypass-btn"
          onClick={handleDemoBypass}
          className="w-full py-3 bg-gradient-to-r from-[#FFD1DC]/10 to-[#B088F9]/10 hover:from-[#FFD1DC]/20 hover:to-[#B088F9]/20 text-[#B088F9] border border-[#B088F9]/20 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
        >
          <Sparkles className="h-4 w-4 text-[#FFD1DC]" /> Découvrir en démo immédiate (1 clic)
        </button>

        <p className="text-[9px] text-zinc-500 leading-normal max-w-xs mx-auto">
          En démo, des prototypes de diagnostiques cliniques et routines d'exception de grandes marques sont déjà initialisées pour vous.
        </p>
      </div>

    </div>
  );
}
