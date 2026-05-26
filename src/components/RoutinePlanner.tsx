import React, { useState } from 'react';
import { SkincareProduct, SkincareRoutineItem } from '../types';
import { Sun, Moon, Calendar, CheckSquare, Square, Clock, Plus, Award, BarChart3, BellRing } from 'lucide-react';

interface RoutinePlannerProps {
  products: SkincareProduct[];
  streakDays: number;
  setStreakDays: React.Dispatch<React.SetStateAction<number>>;
}

export default function RoutinePlanner({ products, streakDays, setStreakDays }: RoutinePlannerProps) {
  const [activeSegment, setActiveSegment] = useState<'matin' | 'soir'>('matin');
  const [morningTime, setMorningTime] = useState('08:00');
  const [eveningTime, setEveningTime] = useState('22:15');
  const [notificationConfigured, setNotificationConfigured] = useState(false);

  // Default simulated items seeded from matching categories if any, or general luxury steps
  const getCategorizedProducts = (categoryName: string) => {
    return products.filter(p => p.category === categoryName);
  };

  const [morningRoutine, setMorningRoutine] = useState<SkincareRoutineItem[]>([
    {
      id: 'step-m1',
      time: '08:00',
      category: 'Nettoyant',
      productName: getCategorizedProducts('cleanser')[0]?.name || 'CeraVe Foaming Facial Cleanser',
      brand: getCategorizedProducts('cleanser')[0]?.brand || 'CeraVe',
      howToUse: 'Frictionner délicatement sous l\'eau tiède pendant 60 secondes complète.',
      isCompleted: false
    },
    {
      id: 'step-m2',
      time: '08:05',
      category: 'Sérum Humectant',
      productName: getCategorizedProducts('serum')[0]?.name || 'Glow Serum : Propolis + Niacinamide',
      brand: getCategorizedProducts('serum')[0]?.brand || 'Beauty of Joseon',
      howToUse: 'Tapoter 3 gouttes sur visage légèrement humide. Ne pas essuyer.',
      isCompleted: false
    },
    {
      id: 'step-m3',
      time: '08:08',
      category: 'Crème de jour',
      productName: getCategorizedProducts('moisturizer')[0]?.name || 'Plum Plump Hyaluronic Cream',
      brand: getCategorizedProducts('moisturizer')[0]?.brand || 'Glow Recipe',
      howToUse: 'Faire pénétrer de l\'intérieur vers l\'extérieur du visage.',
      isCompleted: false
    },
    {
      id: 'step-m4',
      time: '08:12',
      category: 'Protection Solaire (SPF)',
      productName: getCategorizedProducts('spf')[0]?.name || 'Relief Sun : Rice + Probiotics SPF50+',
      brand: getCategorizedProducts('spf')[0]?.brand || 'Beauty of Joseon',
      howToUse: 'Dose d\'index : l\'équivalent de deux doigts complets pour visage et cou.',
      isCompleted: false
    }
  ]);

  const [eveningRoutine, setEveningRoutine] = useState<SkincareRoutineItem[]>([
    {
      id: 'step-e1',
      time: '22:15',
      category: 'Nettoyant Doux',
      productName: getCategorizedProducts('cleanser')[0]?.name || 'Blueberry Bounce Gentle Cleanser',
      brand: getCategorizedProducts('cleanser')[0]?.brand || 'Glow Recipe',
      howToUse: 'Idéal en double nettoyage pour dissoudre filtres solaires et impuretés.',
      isCompleted: false
    },
    {
      id: 'step-e2',
      time: '22:20',
      category: 'Traitement Botanique',
      productName: getCategorizedProducts('treatment')[0]?.name || 'Skin Perfecting 2% BHA Liquid Exfoliant',
      brand: getCategorizedProducts('treatment')[0]?.brand || 'Paula\'s Choice',
      howToUse: 'Appliquer au coton ou aux doigts. Attendre 3 minutes avant le sérum.',
      isCompleted: false
    },
    {
      id: 'step-e3',
      time: '22:25',
      category: 'Sérum Réparateur',
      productName: getCategorizedProducts('serum')[1]?.name || 'Advanced Snail 96 Mucin Power Essence',
      brand: getCategorizedProducts('serum')[1]?.brand || 'COSRX',
      howToUse: 'Appliquer généreusement pour réparer l\'épiderme pendant la nuit.',
      isCompleted: false
    },
    {
      id: 'step-e4',
      time: '22:30',
      category: 'Crème Scellante / Crème barrière',
      productName: getCategorizedProducts('moisturizer')[0]?.name || 'Lait-Crème Concentré',
      brand: getCategorizedProducts('moisturizer')[0]?.brand || 'Embryolisse',
      howToUse: 'Sceller l\'eau en massant doucement de bas en haut.',
      isCompleted: false
    }
  ]);

  // Simulate calendar completion logs - Month grid days
  const sampleCalendarDays = Array.from({ length: 28 }, (_, i) => {
    const dayNum = i + 1;
    // status: 'full' (both routines finished), 'half' (only one finished), 'none'
    let status: 'full' | 'half' | 'none' = 'none';
    if (dayNum < 18) status = 'full';
    else if (dayNum <= 24) status = 'half';
    return { day: dayNum, status };
  });

  const handleToggleStep = (id: string, segment: 'matin' | 'soir') => {
    if (segment === 'matin') {
      const updated = morningRoutine.map(step => 
        step.id === id ? { ...step, isCompleted: !step.isCompleted } : step
      );
      setMorningRoutine(updated);
      checkStreakUpdate(updated, eveningRoutine);
    } else {
      const updated = eveningRoutine.map(step => 
        step.id === id ? { ...step, isCompleted: !step.isCompleted } : step
      );
      setEveningRoutine(updated);
      checkStreakUpdate(morningRoutine, updated);
    }
  };

  const checkStreakUpdate = (morning: typeof morningRoutine, evening: typeof eveningRoutine) => {
    const allMorningDone = morning.every(item => item.isCompleted);
    const allEveningDone = evening.every(item => item.isCompleted);
    if (allMorningDone && allEveningDone) {
      setStreakDays(prev => prev + 1);
    }
  };

  const getCompletedPercent = (routine: typeof morningRoutine) => {
    const done = routine.filter(i => i.isCompleted).length;
    return Math.round((done / routine.length) * 100) || 0;
  };

  const triggerNotificationConfig = () => {
    setNotificationConfigured(true);
    setTimeout(() => {
      setNotificationConfigured(false);
      alert(`Rappels configurés avec succès ! Votre smartphone enverra une notification discrète à ${morningTime} et ${eveningTime}.`);
    }, 1000);
  };

  return (
    <div className="space-y-6 pb-24 px-4 animate-fade-in text-zinc-900 dark:text-white">

      {/* Header */}
      <div>
        <span className="text-xs text-rose-500 font-bold uppercase tracking-wider block">Agenda de Beauté On-demand</span>
        <h1 className="text-3xl font-black tracking-tight mt-0.5">Votre Routine</h1>
        <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
          Cochez les étapes réalisées matin et soir pour entretenir votre barrière cutanée. SkinMatch AI suit de près votre pourcentage d'observance.
        </p>
      </div>

      {/* Observance stats card */}
      <div className="bg-gradient-to-r from-rose-500 to-rose-600 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-8 -mt-8" />
        <div className="relative flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-80 flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5" /> Fidélisation au traitement
            </span>
            <div className="text-2xl font-black">
              Observance : {Math.round((getCompletedPercent(morningRoutine) + getCompletedPercent(eveningRoutine)) / 2)}%
            </div>
            <p className="text-[10px] opacity-90 max-w-xs">
              Série en cours : <span className="font-extrabold">{streakDays} jours consécutifs</span>. Éclat assuré !
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md px-3.5 py-2.5 rounded-2xl text-center">
            <span className="text-lg block">🌟</span>
            <span className="text-[9px] font-bold uppercase">Niveau Pro</span>
          </div>
        </div>
      </div>

      {/* Segments toggle slider */}
      <div className="bg-zinc-100 dark:bg-zinc-905 p-1 rounded-2xl flex relative">
        <button
          id="segment-lever-morning"
          onClick={() => setActiveSegment('matin')}
          className={`flex-1 py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-2 active:scale-98 transition-all ${
            activeSegment === 'matin'
              ? 'bg-white dark:bg-zinc-900 text-rose-500 shadow-md'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Sun className="h-4 w-4" /> Matin ({getCompletedPercent(morningRoutine)}%)
        </button>
        <button
          id="segment-lever-evening"
          onClick={() => setActiveSegment('soir')}
          className={`flex-1 py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-2 active:scale-98 transition-all ${
            activeSegment === 'soir'
              ? 'bg-white dark:bg-zinc-900 text-purple-400 shadow-md'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Moon className="h-4 w-4" /> Soir ({getCompletedPercent(eveningRoutine)}%)
        </button>
      </div>

      {/* Custom Scheduler Clock Config */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/40 dark:border-zinc-90 w-full rounded-2.5xl p-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-rose-505" />
          <div>
            <span className="text-[10px] text-zinc-400 font-bold uppercase block leading-none">Rappel Alerte</span>
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-350 mt-1 block">
              Notif : {activeSegment === 'matin' ? 'Matin à ' + morningTime : 'Soir à ' + eveningTime}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="routine-time-input"
            type="time"
            value={activeSegment === 'matin' ? morningTime : eveningTime}
            onChange={(e) => activeSegment === 'matin' ? setMorningTime(e.target.value) : setEveningTime(e.target.value)}
            className="px-2 py-1 border border-zinc-150 text-xs rounded-xl focus:ring-1 focus:ring-rose-505 bg-zinc-50"
          />
          <button
            id="notif-bell-btn"
            onClick={triggerNotificationConfig}
            className="p-1 px-2.5 bg-rose-50 dark:bg-rose-955/20 text-rose-500 text-xs font-bold rounded-lg flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <BellRing className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Routine list schedule */}
      <div className="space-y-3">
        {(activeSegment === 'matin' ? morningRoutine : eveningRoutine).map((step, idx) => {
          const isDone = step.isCompleted;
          return (
            <div
              key={step.id}
              onClick={() => handleToggleStep(step.id, activeSegment)}
              className={`p-4 rounded-2.5xl border text-left flex items-start gap-3.5 transition-all cursor-pointer select-none active:scale-[0.99] ${
                isDone
                  ? 'bg-rose-50/10 dark:bg-zinc-950/40 border-rose-100/40 opacity-70'
                  : 'bg-white dark:bg-zinc-950 border-zinc-150/60 dark:border-zinc-900 hover:border-rose-300'
              }`}
            >
              {/* Box checkbox */}
              <div className="mt-1 flex-shrink-0">
                {isDone ? (
                  <CheckSquare className="h-5 w-5 text-rose-500 fill-rose-500/10" />
                ) : (
                  <Square className="h-5 w-5 text-zinc-300 dark:text-zinc-750" />
                )}
              </div>

              {/* Step info content */}
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-rose-450 dark:text-rose-350">
                    Étape {idx + 1} — {step.category}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-semibold">{step.time}</span>
                </div>
                <h4 className={`font-black text-xs leading-snug truncate ${isDone ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-white'}`}>
                  {step.productName}
                </h4>
                <p className="text-[10px] text-zinc-400 font-semibold block leading-none">{step.brand}</p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-normal mt-1 block">
                  {step.howToUse}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Compliance Monthly Calendar Grid widget */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-900 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-zinc-900 dark:text-zinc-200 tracking-tight text-sm uppercase">Historique d'Adhérence</h3>
          <span className="text-[10px] text-zinc-400 font-bold uppercase">Mai 2026</span>
        </div>

        {/* Days Circle grid */}
        <div className="grid grid-cols-7 gap-2 text-center">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, ix) => (
            <span key={ix} className="text-[10px] font-extrabold text-zinc-350 dark:text-zinc-600 block">{day}</span>
          ))}

          {sampleCalendarDays.map((cal) => (
            <div
              key={cal.day}
              className={`aspect-square w-full rounded-full flex items-center justify-center text-[10px] font-bold ${
                cal.status === 'full'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : cal.status === 'half'
                    ? 'bg-amber-400 text-zinc-900 shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500'
              }`}
            >
              {cal.day}
            </div>
          ))}
        </div>

        {/* Legend bar */}
        <div className="flex items-center justify-between text-[9px] font-bold text-zinc-400 pt-2 border-t border-zinc-50 dark:border-zinc-900 uppercase">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Complet (100%)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span>Partiel (50%)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-100" />
            <span>Manqué</span>
          </div>
        </div>
      </div>

    </div>
  );
}
