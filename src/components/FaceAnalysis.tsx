import React, { useState } from 'react';
import { SkinProfile, AnalysisResults } from '../types';
import { Camera, Upload, AlertCircle, Sparkles, RefreshCw, CheckCircle, HelpCircle } from 'lucide-react';

interface FaceAnalysisProps {
  profile: SkinProfile;
  lastAnalysis: AnalysisResults | null;
  onAnalysisSuccess: (results: AnalysisResults) => void;
}

export default function FaceAnalysis({ profile, lastAnalysis, onAnalysisSuccess }: FaceAnalysisProps) {
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<AnalysisResults | null>(lastAnalysis);
  const [simulated, setSimulated] = useState(false);

  // Demo skins to allow immediate premium interaction!
  const demoSkins = [
    {
      id: 'acne_oily',
      label: 'Acné & Sébum Sauvage',
      image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=400&auto=format&fit=crop',
      desc: 'Prototype clinique : Pores congestionnés et surproduction de sébum.'
    },
    {
      id: 'dry_dehydrated',
      label: 'Desquamation & Sécheresse',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=400&auto=format&fit=crop',
      desc: 'Prototype clinique : Barrière hydrolipidique altérée.'
    },
    {
      id: 'redness_sensitive',
      label: 'Rougeurs & Irritabilité',
      image: 'https://images.unsplash.com/photo-1621012430307-b4774b78d3cb?q=80&w=400&auto=format&fit=crop',
      desc: 'Prototype clinique : Érythème et réactivité cutanée extrême.'
    }
  ];

  const hotspots = [
    { id: 'zone-forehead', top: '18%', left: '48%', title: 'Front (Zone T)', metric: 'pores', label: 'Excès de sébum repéré. pH acide légèrement altéré' },
    { id: 'zone-cheek-l', top: '48%', left: '26%', title: 'Joue Gauche', metric: 'hydration', label: 'Taux hydrique : 45% (Déshydratation constatée)' },
    { id: 'zone-cheek-r', top: '50%', left: '72%', title: 'Joue Droite', metric: 'redness', label: 'Rougeur superficielle inflammatoire détectée' },
    { id: 'zone-chin', top: '75%', left: '50%', title: 'Menton', metric: 'texture', label: 'Micro-kystes superficiels. Renouvellement cellulaire lent' }
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        triggerSkinAnalysis(reader.result as string, false, 'custom');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectDemo = (skin: typeof demoSkins[0]) => {
    setSelectedImage(skin.image);
    triggerSkinAnalysis(skin.image, true, skin.id);
  };

  const triggerSkinAnalysis = async (imgBase64: string, isDemo: boolean, demoTag: string) => {
    setLoading(true);
    setActiveHotspot(null);
    try {
      const response = await fetch('/api/analyze-skin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skinProfile: profile,
          imageBase64: imgBase64,
          isDemoPhoto: isDemo,
          demoTag: demoTag
        })
      });

      const data = await response.json();
      if (data && data.result) {
        setDiagnostics(data.result);
        setSimulated(!!data.isSimulated);
        onAnalysisSuccess(data.result);
      }
    } catch (error) {
      console.error('Failed to parse facial scan', error);
    } finally {
      // Keep loader visible for aesthetic radar effect!
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    }
  };

  return (
    <div className="space-y-6 pb-24 px-4 animate-fade-in text-zinc-900 dark:text-white">
      
      {/* Title */}
      <div>
        <span className="text-xs text-rose-500 font-bold uppercase tracking-wider block">Analyseur de Visage Intelligent</span>
        <h1 className="text-3xl font-black tracking-tight mt-0.5">Diagnostic Clinique IA</h1>
        <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
          Prenez une photo de votre visage ou utilisez un échantillon ci-dessous pour lancer une analyse dermatologique instantanée de votre barrière cutanée.
        </p>
      </div>

      {!selectedImage ? (
        <div className="space-y-6">
          
          {/* File Upload Zone */}
          <div className="border bg-zinc-50/50 dark:bg-zinc-900 border-dashed border-zinc-250 dark:border-zinc-800 rounded-3xl p-10 text-center relative overflow-hidden group hover:border-rose-450 transition-all">
            <input
              id="face-camera-uploader"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-955/20 flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform mb-4">
                <Camera className="h-8 w-8" />
              </div>
              <p className="font-extrabold text-zinc-800 dark:text-zinc-200 text-sm">
                Prenez une photo de votre visage
              </p>
              <p className="text-zinc-400 text-[10px] mt-1.5 max-w-xs mx-auto leading-relaxed">
                Positionnez-vous face à la lumière, sans maquillage, et gardez une expression neutre.
              </p>
              
              <div className="mt-4 flex items-center gap-1 text-xs text-rose-500 font-bold bg-rose-50 dark:bg-rose-955/25 px-3 py-1.5 rounded-full">
                <Upload className="h-3 w-3" /> Ouvrir l'appareil photo
              </div>
            </div>
          </div>

          {/* Quick Demo Segment */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
              Démo : Tester avec un prototype de peau
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {demoSkins.map((demo) => (
                <button
                  id={`demo-skin-btn-${demo.id}`}
                  key={demo.id}
                  onClick={() => handleSelectDemo(demo)}
                  className="group relative rounded-2xl overflow-hidden aspect-square border border-zinc-200/60 dark:border-zinc-800 text-left cursor-pointer active:scale-95 transition-all"
                >
                  <img
                    src={demo.image}
                    alt={demo.label}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2.5 flex flex-col justify-end">
                    <span className="text-[10px] leading-tight text-white font-extrabold">
                      {demo.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Main Scanned Image container with Glowing Hotspots */}
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-900 bg-black aspect-[3/4] max-w-sm mx-auto">
            <img
              src={selectedImage}
              alt="Scan en cours"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-all ${loading ? 'blur-xs brightness-50' : ''}`}
            />

            {/* Glowing neon scanning radar overlay */}
            {loading && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60">
                
                {/* Rolling Green/Rose scan line */}
                <div className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent animate-scan shadow-[0_0_15px_#f43f5e]" />
                
                <div className="text-center space-y-3 p-4">
                  <div className="w-12 h-12 rounded-full border-2 border-t-rose-500 border-zinc-800 animate-spin mx-auto" />
                  <p className="text-rose-400 text-xs font-black tracking-widest uppercase animate-pulse">
                    MAPPING CLINIQUE IA...
                  </p>
                  <p className="text-[10px] text-zinc-400 max-w-xs leading-relaxed">
                    Cartographie des pores, mesure du sébum et du taux d'hydration de la barrière...
                  </p>
                </div>
              </div>
            )}

            {/* Interactive pinpoint targets once loaded */}
            {!loading && diagnostics && (
              <>
                {hotspots.map((spot) => {
                  const isActive = activeHotspot === spot.id;
                  return (
                    <div
                      key={spot.id}
                      className="absolute z-10 transition-all duration-300"
                      style={{ top: spot.top, left: spot.left }}
                    >
                      <button
                        id={`hotspot-${spot.id}`}
                        onClick={() => setActiveHotspot(isActive ? null : spot.id)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all relative ${
                          isActive 
                            ? 'bg-rose-500 text-white scale-125 shadow-[0_0_20px_#f43f5e]' 
                            : 'bg-black/60 text-rose-350 border border-rose-450 hover:bg-rose-500 hover:text-white'
                        }`}
                      >
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-30 pointer-events-none" />
                        <span className="text-[10px] font-bold">+</span>
                      </button>

                      {/* Tooltip detail */}
                      {isActive && (
                        <div className="absolute -left-12 bottom-9 w-44 bg-zinc-950/95 backdrop-blur-md border border-zinc-800 text-white text-xs p-3 rounded-2xl shadow-xl z-25 leading-normal animate-fade-in">
                          <span className="block font-black text-rose-400 text-[10px] uppercase tracking-wider mb-1">
                            {spot.title}
                          </span>
                          <span className="text-[10px] text-zinc-350">{spot.label}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => {
                setSelectedImage(null);
                setDiagnostics(null);
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-zinc-100 dark:bg-zinc-90s text-zinc-700 dark:text-zinc-350 font-bold rounded-xl text-xs active:scale-95 transition-all cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" /> Réinitialiser
            </button>
            <button
              id="face-camera-retry-btn"
              onClick={() => triggerSkinAnalysis(selectedImage, true, 'custom')}
              className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs active:scale-95 transition-all cursor-pointer"
            >
              <Camera className="h-4 w-4" /> Refaire l'analyse
            </button>
          </div>

          {/* Results section */}
          {!loading && diagnostics && (
            <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-900 rounded-3xl p-5 space-y-5 shadow-sm leading-relaxed animate-fade-in">
              
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3">
                <div>
                  <h3 className="font-extrabold text-zinc-900 dark:text-rose-50 text-base">Rapport Clinique Facial</h3>
                  <span className="text-[9px] text-zinc-400 block tracking-wide">
                    {simulated ? 'Score ajusté (Local rules)' : 'Détecté par Gemini Intelligent Expert'}
                  </span>
                </div>
                <div className="bg-rose-50 dark:bg-rose-955/20 text-rose-500 font-extrabold px-3 py-2 rounded-2xl text-lg flex flex-col items-center leading-none">
                  <span>{diagnostics.overallScore}</span>
                  <span className="text-[8px] uppercase tracking-widest mt-1 text-zinc-400">Score</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-zinc-550 dark:text-zinc-350 text-justify">
                {diagnostics.description}
              </p>

              {/* Concerns Tags */}
              <div className="space-y-2">
                <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  Imperfections majeures identifiées
                </span>
                <div className="flex flex-wrap gap-2">
                  {diagnostics.mainConcernsDetected.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 dark:bg-rose-955/15 text-rose-500 border border-rose-100/30 dark:border-rose-950/40 rounded-full text-xs font-semibold"
                    >
                      <Sparkles className="h-3 w-3" /> {c}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recommendations Doctor Tips */}
              <div className="space-y-2 pt-1">
                <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  Conseils d'amélioration du dôme protecteur
                </span>
                <ul className="space-y-2 text-xs">
                  {diagnostics.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle className="h-4.5 w-4.5 text-rose-500 flex-shrink-0 mt-0.5" />
                      <span className="text-zinc-650 dark:text-zinc-300 leading-normal">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
