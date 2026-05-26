import React, { useState, useEffect } from 'react';
import { SkinProfile, AnalysisResults, HistoryEntry, SkincareProduct } from './types';
import NavBar from './components/NavBar';
import SkinProfileWizard from './components/SkinProfileWizard';
import HomeScreen from './components/HomeScreen';
import FaceAnalysis from './components/FaceAnalysis';
import ProductScanner from './components/ProductScanner';
import RecommendationEngine from './components/RecommendationEngine';
import ProfileScreen from './components/ProfileScreen';
import SettingsScreen from './components/SettingsScreen';
import LoginScreen from './components/LoginScreen';
import RoutinePlanner from './components/RoutinePlanner';
import { Heart, Sparkles, Sun, Moon, Info, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('profil');
  const [profile, setProfile] = useState<SkinProfile | null>(null);
  const [lastAnalysis, setLastAnalysis] = useState<AnalysisResults | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [streakDays, setStreakDays] = useState<number>(3);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [scannedAlternatives, setScannedAlternatives] = useState<SkincareProduct[]>([]);

  // 1. Fetch caching from localStorage on mount
  useEffect(() => {
    const cachedEmail = localStorage.getItem('skinmatch_user_email');
    const cachedProfile = localStorage.getItem('skinmatch_user_profile');
    const cachedAnalysis = localStorage.getItem('skinmatch_last_analysis');
    const cachedStreak = localStorage.getItem('skinmatch_streak_days');
    const cachedTheme = localStorage.getItem('skinmatch_theme_dark');

    if (cachedEmail) setUserEmail(cachedEmail);
    if (cachedProfile) {
      setProfile(JSON.parse(cachedProfile));
      setActiveTab('home'); // Send to dashboard directly
    }
    if (cachedAnalysis) setLastAnalysis(JSON.parse(cachedAnalysis));
    if (cachedStreak) setStreakDays(parseInt(cachedStreak) || 3);
    if (cachedTheme === 'true') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // 2. Manage theme switches
  const handleToggleTheme = () => {
    const val = !isDarkMode;
    setIsDarkMode(val);
    if (val) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('skinmatch_theme_dark', String(val));
  };

  // 3. Save profile onboarding complete
  const handleOnboardingComplete = (newProfile: SkinProfile) => {
    setProfile(newProfile);
    localStorage.setItem('skinmatch_user_profile', JSON.stringify(newProfile));
    setActiveTab('home');
  };

  // 4. Save analysis results complete
  const handleAnalysisSuccess = (results: AnalysisResults) => {
    setLastAnalysis(results);
    localStorage.setItem('skinmatch_last_analysis', JSON.stringify(results));
    
    // Log in history list
    const newEntry: HistoryEntry = {
      date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
      overallScore: results.overallScore,
      metrics: results.metrics,
      routineAdherence: 85
    };
    const updatedHistory = [newEntry, ...history];
    setHistory(updatedHistory);
  };

  // 5. User signs in
  const handleLoginSuccess = (email: string) => {
    setUserEmail(email);
    localStorage.setItem('skinmatch_user_email', email);
    // If has profile already, go home, otherwise do onboarding
    if (profile) {
      setActiveTab('home');
    } else {
      setActiveTab('profil'); // Goes to Wizard
    }
  };

  // 6. User logs out
  const handleLogout = () => {
    setUserEmail(null);
    setProfile(null);
    setLastAnalysis(null);
    localStorage.removeItem('skinmatch_user_email');
    localStorage.removeItem('skinmatch_user_profile');
    localStorage.removeItem('skinmatch_last_analysis');
    setActiveTab('profil');
  };

  // 7. Dynamic products registry planner link
  const handleAddProductToRoutine = (product: SkincareProduct) => {
    setScannedAlternatives(prev => {
      if (prev.some(item => item.id === product.id)) return prev;
      return [...prev, product];
    });
  };

  // 8. Wipe out cache
  const handleClearCache = () => {
    localStorage.clear();
    setUserEmail(null);
    setProfile(null);
    setLastAnalysis(null);
    setStreakDays(3);
    setIsDarkMode(false);
    document.documentElement.classList.remove('dark');
    setActiveTab('profil');
    alert('Le cache dermatologique a été purgé avec succès ! App réinitialisée.');
  };

  return (
    <div className="min-h-screen transition-all duration-300 bg-[#0A0A0B] text-[#E0E0E0] w-full font-sans antialiased selection:bg-[#B088F9]/30 selection:text-white">
      
      {/* Absolute High-End Top Navigation Panel */}
      <header className="sticky top-0 z-40 bg-[#0A0A0B]/85 backdrop-blur-md border-b border-white/5 transition-all duration-300">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo brand with exact Sleek Interface coloring */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FFD1DC] to-[#B088F9] flex items-center justify-center shadow-lg shadow-[#B088F9]/10 transition-transform hover:scale-105 duration-300">
              <span className="text-[#0A0A0B] font-black text-xs italic tracking-tighter">SM</span>
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-white block leading-none">
                SkinMatch <span className="text-[#B088F9] font-black font-mono">AI</span>
              </span>
              <span className="text-[8px] text-zinc-400 font-semibold tracking-[0.15em] block mt-0.5 leading-none uppercase">LABORATOIRE</span>
            </div>
          </div>

          {/* Theme toggler + Status banner indicator */}
          <div className="flex items-center gap-2">
            <button
              id="theme-toggler-btn"
              onClick={handleToggleTheme}
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-[#B088F9] flex items-center justify-center select-none active:scale-95 transition-all border border-white/5 cursor-pointer"
              title="Changer de thème"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-[#FFD1DC]" /> : <Moon className="h-4.5 w-4.5 text-[#B088F9]" />}
            </button>
          </div>

        </div>
      </header>

      {/* Main Core View Area */}
      <main className="max-w-md mx-auto py-6 pb-28 min-h-[calc(100vh-64px)] relative overflow-x-hidden">
        
        {/* If user is not logged in, prompt Login */}
        {!userEmail ? (
          <div className="animate-fade-in py-8 px-2">
            <LoginScreen onLoginSuccess={handleLoginSuccess} />
          </div>
        ) : (
          /* Logged-in Segment */
          <div className="relative">
            
            {/* If profile doesn't exist, prompt beauty wizard onboarding */}
            {!profile ? (
              <div className="animate-fade-in px-4 py-4">
                <div className="text-center space-y-2 mb-6">
                  <span className="inline-block px-3 py-1 bg-rose-50 dark:bg-rose-955/20 text-rose-500 text-[10px] font-extrabold uppercase rounded-full tracking-wider">
                    Initialisation requise
                  </span>
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">Créez votre Passeport Beauté</h2>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-normal">
                    Répondez confidentiellement aux questions pour alimenter la sélection moléculaire de vos recommandations cosmétiques.
                  </p>
                </div>
                
                <SkinProfileWizard onComplete={handleOnboardingComplete} />
              </div>
            ) : (
              /* All tabs validated segment with framer transitions */
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === 'home' && (
                    <HomeScreen
                      profile={profile}
                      lastAnalysis={lastAnalysis}
                      history={history}
                      setActiveTab={setActiveTab}
                      streakDays={streakDays}
                    />
                  )}

                  {activeTab === 'analyse' && (
                    <FaceAnalysis
                      profile={profile}
                      lastAnalysis={lastAnalysis}
                      onAnalysisSuccess={handleAnalysisSuccess}
                    />
                  )}

                  {activeTab === 'scanner' && (
                    <ProductScanner
                      onAddProductToRoutine={handleAddProductToRoutine}
                    />
                  )}

                  {activeTab === 'recoms' && (
                    <RecommendationEngine
                      profile={profile}
                      onAddProductToRoutine={handleAddProductToRoutine}
                    />
                  )}

                  {activeTab === 'routine' && (
                    <RoutinePlanner
                      products={scannedAlternatives}
                      streakDays={streakDays}
                      setStreakDays={setStreakDays}
                    />
                  )}

                  {activeTab === 'profil' && (
                    <ProfileScreen
                      profile={profile}
                      userEmail={userEmail}
                      onEditProfile={() => setProfile(null)}
                      onLogout={handleLogout}
                      onAddProductToRoutine={handleAddProductToRoutine}
                    />
                  )}

                  {activeTab === 'settings' && (
                    <SettingsScreen
                      userEmail={userEmail}
                      onClearCache={handleClearCache}
                      isCustomKeyLoaded={process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY' : false}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            )}

            {/* Premium iPhone simulated bottom floating tab navigator bar */}
            <NavBar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              hasProfile={!!profile}
            />

          </div>
        )}
      </main>

    </div>
  );
}
