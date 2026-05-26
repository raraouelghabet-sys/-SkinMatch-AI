import React, { useState } from 'react';
import { Sliders, Sun, Moon, Database, ShieldAlert, BadgeInfo, BellRing, ChevronRight, Check } from 'lucide-react';

interface SettingsScreenProps {
  userEmail: string;
  onClearCache: () => void;
  isCustomKeyLoaded: boolean;
}

export default function SettingsScreen({ userEmail, onClearCache, isCustomKeyLoaded }: SettingsScreenProps) {
  const [morningAlarm, setMorningAlarm] = useState(true);
  const [eveningAlarm, setEveningAlarm] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = () => {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      alert('Modifications enregistrées ! Vos rappels de dôme protecteur ont été configurés.');
    }, 800);
  };

  return (
    <div className="space-y-6 pb-24 px-4 animate-fade-in text-zinc-900 dark:text-white">

      {/* Title */}
      <div>
        <span className="text-xs text-rose-500 font-bold uppercase tracking-wider block">Configuration de votre compte</span>
        <h1 className="text-3xl font-black tracking-tight mt-0.5">Paramètres</h1>
        <p className="text-zinc-500 text-xs mt-1">
          Ajustez les paramètres d'alerte, gérez votre session de membre de SkinMatch AI, et prenez connaissance de notre architecture.
        </p>
      </div>

      {/* Alarms Alerts Settings block */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-950 rounded-3xl p-5 shadow-sm space-y-4">
        <h3 className="font-extrabold text-[10px] text-zinc-400 uppercase tracking-widest block leading-none">
          HÉMISPHÈRE NOTIFICATIONS & ALERTES
        </h3>

        <div className="space-y-4 divide-y divide-zinc-50 dark:divide-zinc-900 text-xs">
          {/* Matin Alert toggle */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-50/50 dark:bg-zinc-900 text-orange-500 flex items-center justify-center">
                <Sun className="h-4.5 w-4.5" />
              </div>
              <div>
                <span className="font-bold block leading-none text-zinc-90 w-full mb-1">Rappel du Matin</span>
                <span className="text-[10px] text-zinc-400 block leading-none">Alerte à l'heure du réveil matinal</span>
              </div>
            </div>

            <button
              onClick={() => setMorningAlarm(!morningAlarm)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                morningAlarm ? 'bg-rose-500' : 'bg-zinc-200 dark:bg-zinc-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow-xs ${
                morningAlarm ? 'left-5.5' : 'left-0.5'
              }`} />
            </button>
          </div>

          {/* Soir Alert toggle */}
          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50/50 dark:bg-zinc-900 text-purple-400 flex items-center justify-center">
                <Moon className="h-4.5 w-4.5" />
              </div>
              <div>
                <span className="font-bold block leading-none text-zinc-90 w-full mb-1">Rappel du Soir (Double Cleanse)</span>
                <span className="text-[10px] text-zinc-400 block leading-none">Alerte avant le coucher hydratant</span>
              </div>
            </div>

            <button
              onClick={() => setEveningAlarm(!eveningAlarm)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                eveningAlarm ? 'bg-rose-500' : 'bg-zinc-200 dark:bg-zinc-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow-xs ${
                eveningAlarm ? 'left-5.5' : 'left-0.5'
              }`} />
            </button>
          </div>

          {/* Push alert toggle */}
          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-50/50 dark:bg-zinc-900 text-rose-500 flex items-center justify-center">
                <BellRing className="h-4.5 w-4.5" />
              </div>
              <div>
                <span className="font-bold block leading-none text-zinc-90 w-full mb-1">Push Notifications d'eau</span>
                <span className="text-[10px] text-zinc-400 block leading-none">Rappel régulier de boire de l'eau</span>
              </div>
            </div>

            <button
              onClick={() => setPushNotifs(!pushNotifs)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                pushNotifs ? 'bg-rose-500' : 'bg-zinc-200 dark:bg-zinc-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow-xs ${
                pushNotifs ? 'left-5.5' : 'left-0.5'
              }`} />
            </button>
          </div>
        </div>

        <button
          onClick={handleSaveSettings}
          className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-650 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-lg cursor-pointer"
        >
          {saved ? (
            <span className="flex items-center gap-1"><Check className="h-4 w-4" /> Changé enregistré</span>
          ) : (
            'Sauvegarder les alertes'
          )}
        </button>
      </div>

      {/* Technical architecture card */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-950 rounded-3xl p-5 shadow-sm space-y-4">
        <h3 className="font-extrabold text-[10px] text-zinc-400 uppercase tracking-widest block leading-none">
          ARCHITECTURE DU DESIGNER LAB
        </h3>

        <div className="space-y-3 leading-relaxed text-xs">
          
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-zinc-500">Moteur Intelligence Artificielle</span>
            <span className="font-mono text-zinc-900 dark:text-zinc-100 bg-zinc-50 px-2 py-0.5 rounded-lg border">
              gemini-3.5-flash
            </span>
          </div>

          <div className="flex justify-between items-center text-[11px]">
            <span className="text-zinc-500">Intégration d'API Key de membre</span>
            <span className={`text-[10px] font-bold ${isCustomKeyLoaded ? 'text-emerald-500' : 'text-amber-500'}`}>
              {isCustomKeyLoaded ? 'Activée (Sécurisée Serveur)' : 'Démo Active (Simulation)'}
            </span>
          </div>

          <div className="flex justify-between items-center text-[11px]">
            <span className="text-zinc-500">Rendu Interface mobile</span>
            <span className="font-mono text-zinc-900 dark:text-zinc-100 bg-zinc-50 px-2 py-0.5 rounded-lg border">
              Tailwind CSS & Motion
            </span>
          </div>

          <p className="text-[10px] text-zinc-400 leading-normal border-t border-zinc-50 pt-2.5">
            SkinMatch AI utilise une architecture certifiée « Server-Side proxying ». Aucune clé secrète n'est transmise d'aucune manière au navigateur.
          </p>
        </div>
      </div>

      {/* Dangerous caching reset */}
      <div className="bg-rose-50/10 border border-rose-100 dark:border-rose-950/40 rounded-3xl p-5 space-y-3.5">
        <h3 className="text-xs font-black text-rose-500 flex items-center gap-1.5 uppercase tracking-wider">
          <ShieldAlert className="h-5 w-5" /> Zone de réinitialisation
        </h3>

        <p className="text-[11px] text-zinc-500 leading-relaxed block">
          Souhaitez-vous intégralement réinitialiser votre compte membre, vider votre routine et déconnecter votre profil de dôme protecteur de cet appareil ?
        </p>

        <button
          id="clear-cache-btn"
          onClick={onClearCache}
          className="py-2.5 px-4 bg-rose-50 hover:bg-rose-100 dark:bg-rose-955/20 dark:hover:bg-rose-955/35 text-rose-600 dark:text-rose-450 font-bold text-[10px] rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all uppercase tracking-wide active:scale-95"
        >
          <Database className="h-3.5 w-3.5" /> Purger mon cache SkinMatch (Restart complete)
        </button>
      </div>

    </div>
  );
}
