import React from 'react';
import { Home, Camera, Barcode, ShoppingBag, Calendar, User, Settings } from 'lucide-react';

interface NavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  hasProfile: boolean;
}

export default function NavBar({ activeTab, setActiveTab, hasProfile }: NavBarProps) {
  const navItems = [
    { id: 'home', label: 'Accueil', icon: Home, disabled: !hasProfile },
    { id: 'analyse', label: 'Analyse IA', icon: Camera, disabled: !hasProfile },
    { id: 'scanner', label: 'Scanner', icon: Barcode, disabled: !hasProfile },
    { id: 'recoms', label: 'Matches', icon: ShoppingBag, disabled: !hasProfile },
    { id: 'routine', label: 'Routine', icon: Calendar, disabled: !hasProfile },
    { id: 'profil', label: 'Profil', icon: User, disabled: false },
    { id: 'settings', label: 'Paramètres', icon: Settings, disabled: false },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0A0A0B]/85 backdrop-blur-md border-t border-white/5 pb-safe shadow-[0_-8px_30px_rgba(0,0,0,0.5)] transition-all">
      <div className="max-w-md mx-auto px-4 py-2">
        <ul className="flex items-center justify-between gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <li key={item.id} className="flex-1">
                <button
                  id={`nav-btn-${item.id}`}
                  onClick={() => !item.disabled && setActiveTab(item.id)}
                  disabled={item.disabled}
                  className={`w-full py-1.5 flex flex-col items-center justify-center rounded-xl transition-all relative ${
                    item.disabled 
                      ? 'opacity-25 cursor-not-allowed' 
                      : 'cursor-pointer active:scale-95'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#B088F9]" />
                  )}
                  <Icon 
                    className={`h-5 w-5 transition-transform ${
                      isActive 
                        ? 'text-[#B088F9] scale-110' 
                        : 'text-zinc-500 hover:text-zinc-400'
                    }`} 
                  />
                  <span 
                    className={`text-[9px] mt-1 font-medium transition-colors ${
                      isActive 
                        ? 'text-[#B088F9] font-semibold' 
                        : 'text-zinc-500'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
