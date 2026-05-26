import React, { useState, useRef, useEffect } from 'react';
import { SkinProfile, ChatMessage, SkincareProduct } from '../types';
import { User, Sparkles, Send, RefreshCw, AlertCircle, Sparkle, ShoppingBag, ShieldCheck } from 'lucide-react';

interface ProfileScreenProps {
  profile: SkinProfile;
  userEmail: string;
  onEditProfile: () => void;
  onLogout: () => void;
  onAddProductToRoutine: (product: SkincareProduct) => void;
}

export default function ProfileScreen({ profile, userEmail, onEditProfile, onLogout, onAddProductToRoutine }: ProfileScreenProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg',
      sender: 'assistant',
      text: "Bonjour ! Je suis votre dermo-conseiller SkinMatch AI. Votre passeport beauté indique une peau de nature " + (profile.skinType === 'oily' ? 'grasse' : profile.skinType === 'dry' ? 'sèche' : profile.skinType === 'combination' ? 'mixte' : profile.skinType === 'sensitive' ? 'sensible' : 'normale') + ".\nPosez-moi toutes vos questions sur les routines, les ingrédients ou les réactions cutanées !",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || chatLoading) return;

    const userText = userInput.trim();
    setUserInput('');

    // Append user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setChatLoading(true);

    try {
      const response = await fetch('/api/skincare-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          userProfile: profile
        })
      });

      const data = await response.json();
      if (data) {
        setMessages(prev => [...prev, {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          text: data.reply || "J'analyse vos formules de soin. Pouvez-vous préciser si vous utilisez des AHA ?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          products: data.products || []
        }]);
      }
    } catch (err) {
      console.error('Failed to query beauty chat bot:', err);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24 px-4 animate-fade-in text-zinc-900 dark:text-white">
      
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs text-rose-500 font-bold uppercase tracking-wider block">Passeport Beauté Numérique</span>
          <h1 className="text-3xl font-black tracking-tight mt-0.5">Votre Profil</h1>
        </div>
        
        <button
          onClick={onLogout}
          className="text-xs font-bold text-zinc-400 hover:text-rose-500 hover:underline cursor-pointer"
        >
          Déconnexion
        </button>
      </div>

      {/* Member Card with luxury details */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-900 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-955/20 text-rose-500 flex items-center justify-center font-extrabold flex-shrink-0">
            <User className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50 truncate leading-none">
              {userEmail}
            </h3>
            <span className="text-[10px] text-zinc-400 block mt-1.5 font-bold uppercase tracking-widest leading-none">
              PROFIL MEMBRE PREMIUM
            </span>
          </div>
        </div>

        {/* Diagnostic Properties list */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-900">
          <div>
            <span className="text-[9px] text-zinc-400 font-bold uppercase block tracking-wider">Type Biologique</span>
            <span className="text-xs font-extrabold text-rose-500 capitalize block mt-0.5">
              {profile.skinType === 'oily' ? 'Peau Grasse' : profile.skinType === 'dry' ? 'Peau Sèche' : profile.skinType === 'combination' ? 'Peau Mixte' : profile.skinType === 'sensitive' ? 'Peau Sensible' : 'Peau Normale'}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-zinc-400 font-bold uppercase block tracking-wider">Objectif Clé</span>
            <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200 block mt-0.5 truncate">
              {profile.skinConcerns.length > 0 ? profile.skinConcerns.map(c => c === 'acne' ? 'Acné' : c === 'wrinkles' ? 'Anti-âge' : c === 'dehydration' ? 'Hydratation' : c === 'redness' ? 'Sensibilité' : c).join(', ') : 'Régénération'}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-zinc-400 font-bold uppercase block tracking-wider">Allergies recensées</span>
            <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200 block mt-0.5 truncate">
              {profile.allergies.length > 0 ? profile.allergies.join(', ') : 'Aucune'}
            </span>
          </div>
          <div>
            <span className="text-[9px] text-zinc-400 font-bold uppercase block tracking-wider">Budget</span>
            <span className="text-xs font-extrabold text-zinc-850 dark:text-zinc-250 block mt-0.5 capitalize">
              {profile.budget === 'low' ? 'Accessible (€)' : profile.budget === 'medium' ? 'Intermédiaire (€€)' : 'Prestige (€€€)'}
            </span>
          </div>
        </div>

        <button
          id="profile-edit-trigger"
          onClick={onEditProfile}
          className="w-full py-2.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-90 w-full dark:bg-zinc-900 text-zinc-900 dark:text-white font-extrabold rounded-xl text-[10px] transition-colors flex items-center justify-center gap-1.5 border border-zinc-150/40 dark:border-zinc-800 cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" /> Réajuster mon profil beauté (Onboarding Wizard)
        </button>
      </div>

      {/* Consult Dermo Expert ChatGPT / Gemini Interface */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-900 rounded-3xl overflow-hidden shadow-sm flex flex-col h-[400px]">
        
        {/* Chat top header */}
        <div className="bg-rose-500/5 dark:bg-zinc-900/60 p-3.5 border-b border-zinc-105 dark:border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-rose-100 block">
              Dermo-Conseiller Virtuel IA
            </span>
          </div>
          <span className="text-[9px] bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-450 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Live Chat
          </span>
        </div>

        {/* Scrollable messages segment */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs max-h-[290px]">
          {messages.map((m) => {
            const isMe = m.sender === 'user';
            return (
              <div
                key={m.id}
                className={`flex flex-col max-w-[85%] ${
                  isMe ? 'ml-auto items-end animate-slice-left' : 'mr-auto items-start animate-slice-right'
                }`}
              >
                <div
                  className={`p-3.5 rounded-2.5xl leading-relaxed text-justify ${
                    isMe
                      ? 'bg-zinc-900 dark:bg-rose-550 text-white rounded-tr-none'
                      : 'bg-zinc-50 dark:bg-zinc-900 border border-zinc-150/30 text-zinc-900 dark:text-zinc-200 rounded-tl-none'
                  }`}
                >
                  <span className="block whitespace-pre-wrap">{m.text}</span>

                  {/* Recommendation pills injected in assistant chat bubbles if matching any items */}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-3.5 pt-2.5 border-t border-zinc-200/20 space-y-2">
                      <span className="text-[9px] font-extrabold uppercase text-rose-500 block">
                        Soins abordés & conseillés:
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {m.products.map((p) => (
                          <div
                            key={p.id}
                            className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white p-2.5 rounded-xl flex items-center justify-between border border-zinc-150"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="text-[8px] text-rose-500 font-bold block bg-rose-50 dark:bg-rose-955/20 px-1.5 py-0.5 rounded-md inline-block mb-1">
                                {p.brand}
                              </span>
                              <h5 className="font-extrabold text-[10px] truncate">{p.name}</h5>
                            </div>
                            <button
                              id={`chat-add-btn-${p.id}`}
                              onClick={() => {
                                onAddProductToRoutine(p);
                                alert(`${p.name} planifié.`);
                              }}
                              className="px-2.5 py-1 bg-zinc-900 dark:bg-rose-505 text-white text-[8px] font-black rounded-lg uppercase cursor-pointer"
                            >
                              Ajouter
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-[8px] text-zinc-400 font-bold mt-1 uppercase">
                  {m.timestamp}
                </span>
              </div>
            );
          })}

          {chatLoading && (
            <div className="flex items-center gap-2 mr-auto bg-zinc-50 p-3.5 rounded-2.5xl border text-zinc-400">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-200" />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-300" />
              </div>
              <span className="text-[10px]">Analyse dermatologique de la question...</span>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Input box */}
        <form onSubmit={handleSendMessage} className="p-2.5 border-t border-zinc-105 dark:border-zinc-900 flex gap-2">
          <input
            id="chat-user-input"
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Posez votre question (Ex: Peau qui tiraille après retinol ?)"
            className="flex-1 px-3.5 py-2.5 bg-zinc-55 dark:bg-zinc-900 border border-zinc-200 rounded-xl text-xs focus:ring-1 focus:ring-rose-500 outline-none text-zinc-950 dark:text-white"
          />
          <button
            id="chat-send-btn"
            type="submit"
            disabled={!userInput.trim() || chatLoading}
            className="w-10 h-10 rounded-xl bg-zinc-90 flex items-center justify-center text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-rose-500 disabled:opacity-45 cursor-pointer flex-shrink-0 transition-all active:scale-95"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
