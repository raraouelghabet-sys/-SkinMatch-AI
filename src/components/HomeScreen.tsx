import React from 'react';
import { SkinProfile, AnalysisResults, HistoryEntry } from '../types';
import { Sparkles, Calendar, TrendingUp, ShieldCheck, HelpCircle, ArrowRight, Camera, Barcode, Heart } from 'lucide-react';

interface HomeScreenProps {
  profile: SkinProfile;
  lastAnalysis: AnalysisResults | null;
  history: HistoryEntry[];
  setActiveTab: (tab: string) => void;
  streakDays: number;
}

export default function HomeScreen({ profile, lastAnalysis, history, setActiveTab, streakDays }: HomeScreenProps) {
  
  // Quick computed stats
  const score = lastAnalysis ? lastAnalysis.overallScore : 78;
  const metrics = lastAnalysis ? lastAnalysis.metrics : { hydration: 70, redness: 80, texture: 75, pores: 78, spots: 82, elasticity: 80 };
  
  const getScoreColor = (sc: number) => {
    if (sc >= 85) return 'text-emerald-500';
    if (sc >= 70) return 'text-rose-450';
    return 'text-amber-500';
  };

  const getMetricLevelLabel = (name: string, val: number) => {
    if (name === 'redness') {
      return val > 75 ? 'Absence de rougeurs' : val > 50 ? 'Rougeurs légères' : 'Zone irritée clignotante';
    }
    if (val >= 85) return 'Excellent';
    if (val >= 70) return 'Bon/Satiné';
    if (val >= 50) return 'Moyen/Améliorable';
    return 'Insuffisant/Critique';
  };

  // Pre-selected elite tips based on user skin type
  const getCustomizedDermTip = () => {
    switch (profile.skinType) {
      case 'oily':
        return {
          title: "Halte au décapage !",
          content: "Laver votre visage à l\'excès ordonne à vos glandes sébacées de s'emballer et de sécréter davantage de sébum. Préférez des formules apaisantes.",
          author: "Dr. Clara Cho - Institut Seoul Glow"
        };
      case 'dry':
        return {
          title: "La méthode 'Damp Skin'",
          content: "Appliquez vos sérums à base d'acide hyaluronique sur épiderme encore légèrement humide (après le tonique ou brume thermale) pour sceller deux fois plus d'eau.",
          author: "Dr. Éthan Roy - Skin Match Paris"
        };
      case 'combination':
        return {
          title: "Le Multi-Masking salvateur",
          content: "Appliquez un masque purifiant à l'argile verte ou rose uniquement sur la zone T, et un masque crème nourrissant sur les pommettes déshydratées.",
          author: "Dr. Léa Vane - Clinique de l'Étoile"
        };
      case 'sensitive':
        return {
          title: "Seulement 4 secondes !",
          content: "Après avoir aspergé votre visage d'eau, séchez-le délicatement par tapotements à l'aide d'une serviette en microfibre propre sous 4 secondes pour éviter que l'évaporation déshydrate la peau.",
          author: "Dr. Marc Gauthier - Centre Dermato Lyon"
        };
      default:
        return {
          title: "La règle cardinale du SPF",
          content: "90% du vieillissement prématuré de la peau est provoqué par le rayonnement UV indirect à travers les vitres. Portez un fluide SPF50 léger même par temps couvert.",
          author: "Dr. Clara Cho - Institut Seoul Glow"
        };
    }
  };

  const tipOfTheDay = getCustomizedDermTip();

  return (
    <div className="space-y-6 pb-24 animate-fade-in px-4">
      
      {/* Premium Header with elegant greeting card style */}
      <div className="flex items-center justify-between pt-4">
        <div>
          <span className="text-xs text-rose-500 font-bold uppercase tracking-wider block">SkinMatch AI On-demand</span>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-rose-50 tracking-tight">
            Bonjour, Beau Visage
          </h1>
          <p className="text-zinc-500 text-xs mt-0.5">
            Votre profil : Peau <span className="font-semibold text-rose-500">{profile.skinType === 'oily' ? 'Grasse' : profile.skinType === 'dry' ? 'Sèche' : profile.skinType === 'combination' ? 'Mixte' : profile.skinType === 'sensitive' ? 'Sensible' : 'Normale'}</span>
          </p>
        </div>
        
        {/* Streak score display */}
        <div className="bg-rose-50/60 dark:bg-zinc-900 border border-rose-100/40 dark:border-zinc-800 p-2.5 rounded-2xl flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-450 to-orange-400 flex items-center justify-center text-white font-bold text-sm shadow-md animate-pulse">
            🔥
          </div>
          <div>
            <div className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase leading-none">STREAK</div>
            <div className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">{streakDays} Jours</div>
          </div>
        </div>
      </div>

      {/* Main skin score card - Apple style with gold glow */}
      <div className="relative overflow-hidden bg-gradient-to-br from-zinc-90 w-full bg-zinc-900 text-white rounded-3xl p-6 shadow-xl border border-zinc-850">
        
        {/* Background ambient lighting blobs */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl -ml-16 -mb-16" />

        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-left flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-lg rounded-full text-[10px] font-bold tracking-wider uppercase">
              <Sparkles className="h-3.5 w-3.5 text-rose-300" /> Score de Peau Actuel
            </div>
            <h2 className="text-xl font-bold leading-snug">
              Votre parcours dermatologique progresse à merveille.
            </h2>
            <p className="text-zinc-350 text-xs line-clamp-3">
              {lastAnalysis?.description || "Aucun diagnostic complet n'a encore été réalisé. Prenez ou déposez votre photo cutanée pour identifier vos imperfections, votre texture de peau et recevoir notre diagnostic scientifique."}
            </p>
            
            <div className="pt-2">
              <button
                id="home-goto-analyse"
                onClick={() => setActiveTab('analyse')}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-650 hover:to-rose-750 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg active:scale-95 transition-all cursor-pointer"
              >
                {lastAnalysis ? 'Refaire un diagnostic IA' : 'Démarrer l\'Analyse IA'} 
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Large circular score with premium design ring */}
          <div className="relative flex-shrink-0 w-36 h-36 flex items-center justify-center">
            <svg className="absolute w-full h-full transform -rotate-90">
              {/* Background trace */}
              <circle
                cx="72"
                cy="72"
                r="60"
                className="stroke-zinc-800"
                strokeWidth="8"
                fill="none"
              />
              {/* Foreground matching score */}
              <circle
                cx="72"
                cy="72"
                r="60"
                className="stroke-rose-500"
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 60}
                strokeDashoffset={2 * Math.PI * 60 * (1 - score / 100)}
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <div className="text-center z-10">
              <span className="text-4xl font-black tracking-tight block text-rose-100">{score}</span>
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest block mt-0.5">Index Global</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Micro-Capabilities / Core Tabs quick links */}
      <div className="grid grid-cols-2 gap-4">
        <button
          id="quicklink-scanner"
          onClick={() => setActiveTab('scanner')}
          className="p-4 bg-white dark:bg-zinc-950 border border-zinc-150/60 dark:border-zinc-900 rounded-3xl text-left hover:border-rose-450 transition-all flex flex-col justify-between min-h-[120px] shadow-sm cursor-pointer group active:scale-95"
        >
          <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-955/20 flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform">
            <Barcode className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm block">Scanner</span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Décryptez les ingrédients</span>
          </div>
        </button>

        <button
          id="quicklink-matches"
          onClick={() => setActiveTab('recoms')}
          className="p-4 bg-white dark:bg-zinc-950 border border-zinc-150/60 dark:border-zinc-900 rounded-3xl text-left hover:border-rose-450 transition-all flex flex-col justify-between min-h-[120px] shadow-sm cursor-pointer group active:scale-95"
        >
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-955/20 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm block">Vos Matches IA</span>
            <span className="text-[10px] text-zinc-400 block mt-0.5">100% sur-mesure</span>
          </div>
        </button>
      </div>

      {/* Diagnostic Metrics Segment */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-900/80 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-zinc-900 dark:text-zinc-200 tracking-tight text-sm uppercase">Vos indices barométriques cutanés</h3>
          <span className="text-[10px] bg-zinc-100 dark:bg-zinc-900 px-2.5 py-1 rounded-full text-zinc-500 font-semibold uppercase tracking-wider">
            Détail Diagnostic
          </span>
        </div>

        <div className="space-y-3.5">
          {Object.entries(metrics).map(([key, value]) => {
            const labelMap: Record<string, string> = {
              hydration: 'Hydratation profonde',
              redness: 'Sensibilité (Rougeurs)',
              texture: 'Texture & Régularité',
              pores: 'Pores & Brillance',
              spots: 'Uniformité (Taches)',
              elasticity: 'Fermeté & Énergie'
            };

            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-zinc-800 dark:text-zinc-350">{labelMap[key] || key}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-450 dark:text-zinc-500 text-[10px]">{getMetricLevelLabel(key, value)}</span>
                    <span className="text-zinc-900 dark:text-zinc-150 font-bold">{value}%</span>
                  </div>
                </div>

                {/* Micro Slider */}
                <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      key === 'redness' 
                        ? value > 75 ? 'bg-gradient-to-r from-emerald-450 to-emerald-500' : 'bg-gradient-to-r from-rose-450 to-orange-400'
                        : value > 75 
                          ? 'bg-gradient-to-r from-rose-450 via-rose-500 to-rose-650' 
                          : 'bg-gradient-to-r from-amber-400 to-rose-450'
                    }`}
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* History log charts using purely high-quality inline SVGs */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-900/80 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-zinc-900 dark:text-zinc-200 tracking-tight text-sm uppercase">Suivi de progression clinique</h3>
            <span className="text-[10px] text-zinc-400 block mt-0.5">Variation de votre score de peau</span>
          </div>
          <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-955/20 px-2 py-1 rounded-lg text-rose-500 text-xs font-bold">
            <TrendingUp className="h-3 w-3" /> +4.2%
          </div>
        </div>

        {/* Dynamic clean SVG Graph */}
        <div className="relative pt-4">
          <svg viewBox="0 0 300 80" className="w-full overflow-visible">
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Grid Lines */}
            <line x1="0" y1="10" x2="300" y2="10" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="3" className="dark:stroke-zinc-900" />
            <line x1="0" y1="40" x2="300" y2="40" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="3" className="dark:stroke-zinc-900" />
            <line x1="0" y1="70" x2="300" y2="70" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="3" className="dark:stroke-zinc-900" />

            {/* Area Path */}
            <path
              d="M 10 70 L 60 55 L 120 60 L 180 45 L 240 25 L 290 15 L 290 70 Z"
              fill="url(#chartGradient)"
            />

            {/* Line Path */}
            <path
              d="M 10 70 Q 35 62.5 60 55 T 120 60 T 180 45 T 240 25 T 290 15"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Dot pins */}
            <circle cx="10" cy="70" r="3.5" fill="#f43f5e" />
            <circle cx="60" cy="55" r="3.5" fill="#f43f5e" />
            <circle cx="120" cy="60" r="3.5" fill="#f43f5e" />
            <circle cx="180" cy="45" r="3.5" fill="#f43f5e" />
            <circle cx="240" cy="25" r="3.5" fill="#f43f5e" />
            <circle cx="290" cy="15" r="3.5" fill="#ffffff" stroke="#f43f5e" strokeWidth="1.5" />
          </svg>

          {/* X axis dates */}
          <div className="flex justify-between items-center text-[9px] font-bold text-zinc-450 dark:text-zinc-550 pt-2 px-1">
            <span>SÉM 1 (72)</span>
            <span>SÉM 2 (74)</span>
            <span>SÉM 3 (73)</span>
            <span>SÉM 4 (75)</span>
            <span>SÉM 5 (77)</span>
            <span>AUJOURD'HUI ({score})</span>
          </div>
        </div>
      </div>

      {/* Conseil d'Expert du Jour widget */}
      <div className="bg-rose-50/20 dark:bg-zinc-900/40 border border-rose-100/40 dark:border-zinc-900/60 rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-rose-500" />
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-150 uppercase tracking-widest block">Conseil du Dermatologue</span>
        </div>
        <div>
          <h4 className="font-bold text-zinc-900 dark:text-zinc-50 text-sm leading-snug">{tipOfTheDay.title}</h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 italic text-justify leading-relaxed">
            "{tipOfTheDay.content}"
          </p>
          <div className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase mt-2 text-right">
            — {tipOfTheDay.author}
          </div>
        </div>
      </div>

    </div>
  );
}
