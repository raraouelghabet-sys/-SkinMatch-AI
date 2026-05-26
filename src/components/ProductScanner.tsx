import React, { useState } from 'react';
import { SkincareProduct, ProductScanResult } from '../types';
import { Barcode, Search, AlertTriangle, ShieldCheck, HelpCircle, ArrowRight, Trash2 } from 'lucide-react';

interface ProductScannerProps {
  onAddProductToRoutine: (product: SkincareProduct) => void;
}

export default function ProductScanner({ onAddProductToRoutine }: ProductScannerProps) {
  const [loading, setLoading] = useState(false);
  const [inputText, setInputText] = useState('');
  const [scanResult, setScanResult] = useState<ProductScanResult | null>(null);
  const [simulated, setSimulated] = useState(false);

  // Ready-to-scan demo products
  const demoScans = [
    {
      id: 'demo-clean',
      name: 'Fluide Solaire Éco-Pro SPF50',
      ingredients: 'Mexoryl 400, Glycerin, Rice Extract, Probiotics, Water, Hyaluronic acid. No paraben.'
    },
    {
      id: 'demo-perfume',
      name: 'Gel Parfum Intense Luxe-Glow',
      ingredients: 'Water, Alcohol Denat, Linalool, Geraniol, Fragrance/Parfum, Synthetic colorant, Phenoxyethanol.'
    },
    {
      id: 'demo-sulfate',
      name: 'Mousse Nettoyante Décapante Forte',
      ingredients: 'Sodium Lauryl Sulfate (SLS), Methylisothiazolinone, Sodium Laureth Sulfate, Propylene Glycol, Triclosan, Parabens.'
    }
  ];

  const handleScan = async (queryText: string) => {
    if (!queryText.trim()) return;
    setLoading(true);
    try {
      const response = await fetch('/api/scan-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryText })
      });
      const data = await response.json();
      if (data && data.result) {
        setScanResult(data.result);
        setSimulated(!!data.isSimulated);
      }
    } catch (err) {
      console.error('Scanning error:', err);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 1500);
    }
  };

  const getSafetyColor = (classification: string) => {
    switch (classification) {
      case 'excellent': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30';
      case 'good': return 'text-sky-500 bg-sky-50 dark:bg-sky-950/20 border-sky-100 dark:border-sky-900/30';
      case 'moderate': return 'text-amber-500 bg-amber-50 dark:bg-amber-955/20 border-amber-100 dark:border-amber-900/20';
      case 'hazard': return 'text-rose-500 bg-rose-50 dark:bg-rose-955/20 border-rose-100 dark:border-rose-900/30';
      default: return 'text-zinc-500 bg-zinc-50 border-zinc-100';
    }
  };

  const explainSafetyClass = (classification: string) => {
    switch (classification) {
      case 'excellent': return 'Formulation irréprochable. Ingrédients hydratants, hypoallergéniques et respectueux de la barrière cutanée.';
      case 'good': return 'Cosmétique sûr dans l\'ensemble. Convient à la majorité des peaux avec de rares traces d\'agents texturants neutres.';
      case 'moderate': return 'Prudence requise. Présence notable de substances qui fatiguent, parfument ou sensibilisent les peaux réactives.';
      case 'hazard': return 'Formule agressive déconseillée. Contient des tensioactifs desséchants, de forts irritants ou des perturbateurs notoires.';
      default: return 'Sécurité standard.';
    }
  };

  return (
    <div className="space-y-6 pb-24 px-4 animate-fade-in text-zinc-900 dark:text-white">
      
      {/* Title */}
      <div>
        <span className="text-xs text-rose-500 font-bold uppercase tracking-wider block">Scanner de Formulation INCI</span>
        <h1 className="text-3xl font-black tracking-tight mt-0.5">Scanneur d'Ingrédients</h1>
        <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
          Copiez-collez une liste INCI ou choisissez une formule de démonstration pour décrypter d'éventuels agents irritants, allergènes ou toxiques cachés.
        </p>
      </div>

      {/* Manual Input Zone */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-150/55 dark:border-zinc-900 rounded-3xl p-5 shadow-sm space-y-4">
        
        <div className="space-y-1">
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
            Coller la liste d'ingrédients ou le nom
          </label>
          <textarea
            id="scanner-text-area"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ex: Ceramide NP, Squalane, Alcohol denat, Methylisothiazolinone..."
            className="w-full h-24 p-3 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs text-zinc-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-rose-500 placeholder-zinc-400"
          />
        </div>

        <button
          id="scanner-submit-btn"
          onClick={() => handleScan(inputText)}
          disabled={!inputText.trim() || loading}
          className="w-full py-3 bg-zinc-900 dark:bg-rose-500 hover:bg-zinc-850 dark:hover:bg-rose-600 disabled:opacity-45 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-t-transparent border-white animate-spin rounded-full" />
              <span>Décryptage moléculaire en cours...</span>
            </div>
          ) : (
            <>
              <Search className="h-4 w-4" /> Décoder les composants
            </>
          )}
        </button>
      </div>

      {/* Demoiselle sample fast scanner */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
          Tester le scanneur avec une formule clé en main
        </h3>
        
        <div className="space-y-2.5">
          {demoScans.map((demo) => (
            <button
              id={`search-demo-btn-${demo.id}`}
              key={demo.id}
              onClick={() => {
                setInputText(demo.ingredients);
                handleScan(demo.ingredients);
              }}
              className="w-full text-left p-3.5 bg-white dark:bg-zinc-950/60 border border-zinc-150/50 dark:border-zinc-900/80 rounded-2xl hover:border-rose-450 active:scale-[0.99] transition-all flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                  <Barcode className="h-4 w-4 text-rose-500" /> {demo.name}
                </span>
                <p className="text-[10px] text-zinc-400 line-clamp-1 max-w-xs block">
                  {demo.ingredients}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-zinc-350" />
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="p-8 text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            {/* Spinning radar design */}
            <div className="w-16 h-16 border-2 border-dashed border-rose-500 rounded-full animate-spin absolute" />
            <div className="w-10 h-10 bg-rose-500/10 rounded-full animate-pulse" />
          </div>
          <p className="text-rose-500 text-xs font-black uppercase tracking-widest animate-pulse">
            SÉPARATION CHIMIQUE EN COURS...
          </p>
        </div>
      )}

      {/* Detail scanner result */}
      {!loading && scanResult && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Safety overall rating card */}
          <div className={`p-5 rounded-3xl border ${getSafetyColor(scanResult.safetyClassification)} space-y-3 shadow-md`}>
            
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest block opacity-70">
                  Rapport de Formulation
                </span>
                <h3 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100">
                  {scanResult.productName}
                </h3>
                <span className="text-xs italic opacity-85 block">Par {scanResult.brand || 'Clinique Lab'}</span>
              </div>

              <div className="text-center">
                <span className="text-2xl font-black block">{scanResult.safetyScore}</span>
                <span className="text-[8px] font-bold uppercase tracking-widest opacity-80 block">Indice Pureté</span>
              </div>
            </div>

            <p className="text-xs text-zinc-650 dark:text-zinc-300 font-medium leading-relaxed">
              {explainSafetyClass(scanResult.safetyClassification)}
            </p>
          </div>

          {/* Hazardous chemicals alert list */}
          {scanResult.toxicComponentsFound.length > 0 && (
            <div className="p-4 bg-orange-50/50 dark:bg-rose-955/15 border border-orange-100 dark:border-rose-950/40 rounded-2.5xl flex items-start gap-3">
              <AlertTriangle className="h-5.5 w-5.5 text-orange-500 dark:text-rose-550 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-extrabold text-orange-850 dark:text-rose-350 block">
                  Composants douteux ou irritants détectés
                </span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {scanResult.toxicComponentsFound.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 bg-white dark:bg-zinc-900 border border-orange-200/50 dark:border-rose-900 text-[10px] rounded-lg text-orange-700 dark:text-rose-400 font-bold"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Detailed INCI analyzed list */}
          <div className="bg-white dark:bg-zinc-950 border border-zinc-150/50 dark:border-zinc-900 rounded-3xl p-5 shadow-sm space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Diagnostic détaillé par molécule
            </h3>

            <div className="space-y-3 divide-y divide-zinc-100 dark:divide-zinc-900">
              {scanResult.ingredientsAnalyzed.map((ing, index) => (
                <div key={index} className={`pt-3 ${index === 0 ? 'pt-0' : ''} flex items-start gap-3`}>
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                    ing.safety === 'clean' 
                      ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' 
                      : ing.safety === 'irritant' 
                        ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' 
                        : 'bg-rose-450 shadow-[0_0_8px_#f43f5e]'
                  }`} />
                  <div>
                    <div className="text-xs font-extrabold text-zinc-900 dark:text-zinc-150 flex items-center gap-2">
                      {ing.name}
                      <span className={`text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded-md font-bold ${
                        ing.safety === 'clean' 
                          ? 'bg-emerald-100/40 text-emerald-600' 
                          : ing.safety === 'irritant' 
                            ? 'bg-amber-100/40 text-amber-700' 
                            : 'bg-rose-100/40 text-rose-600'
                      }`}>
                        {ing.safety === 'clean' ? 'Sain' : ing.safety === 'irritant' ? 'Sensibilisant' : 'Irritant'}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                      {ing.explanation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended clean alternatives from the real database */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Notre sélection d'alternatives plus saines
            </h3>

            <div className="grid grid-cols-2 gap-3.5">
              {scanResult.alternativesRecommended.map((product) => (
                <div
                  key={product.id}
                  className="bg-white dark:bg-zinc-950 border border-zinc-150/40 dark:border-zinc-900 rounded-3xl p-3.5 flex flex-col justify-between shadow-sm relative group hover:border-rose-450 transition-all"
                >
                  <div className="space-y-2">
                    <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-zinc-50">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] text-rose-500 font-bold uppercase">{product.brand}</span>
                      <h4 className="font-extrabold text-zinc-900 dark:text-white text-xs truncate leading-snug">
                        {product.name}
                      </h4>
                      <span className="text-[10px] text-zinc-400 block mt-0.5">{product.price} €</span>
                    </div>
                  </div>

                  <button
                    id={`alternative-add-btn-${product.id}`}
                    onClick={() => {
                      onAddProductToRoutine(product);
                      alert(`${product.name} a été enregistré dans vos alternatives !`);
                    }}
                    className="w-full mt-3 py-1.5 bg-rose-50 dark:bg-rose-955/15 hover:bg-rose-100 dark:hover:bg-rose-955/25 text-rose-500 font-bold rounded-xl text-[10px] transition-all cursor-pointer text-center"
                  >
                    Ajouter à la Routine
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
