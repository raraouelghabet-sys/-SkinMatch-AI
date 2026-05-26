import React, { useState } from 'react';
import { SkinProfile, SkincareProduct } from '../types';
import { SKINCARE_PRODUCTS } from '../data';
import { Sparkles, Check, Heart, ShieldAlert, Star, Filter, Info, Eye } from 'lucide-react';

interface RecommendationEngineProps {
  profile: SkinProfile;
  onAddProductToRoutine: (product: SkincareProduct) => void;
}

export default function RecommendationEngine({ profile, onAddProductToRoutine }: RecommendationEngineProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPreference, setSelectedPreference] = useState<string>('all');
  const [activeDetailProduct, setActiveDetailProduct] = useState<SkincareProduct | null>(null);

  // Categories helper
  const categoriesList = [
    { id: 'all', name: 'Tous les Soins' },
    { id: 'cleanser', name: 'Nettoyants' },
    { id: 'serum', name: 'Sérums' },
    { id: 'moisturizer', name: 'Crèmes' },
    { id: 'spf', name: 'Solaires' },
    { id: 'treatment', name: 'Traitements' },
  ];

  // Preferences filter helper
  const preferencesList = [
    { id: 'all', name: 'Tous Univers' },
    { id: 'pharmacy', name: 'Dermo-Pharmacie' },
    { id: 'korean', name: 'K-Beauty (Coréen)' },
    { id: 'natural', name: 'Naturel / Bio' },
    { id: 'luxury', name: 'Prestige / Luxe' },
  ];

  // Dynamic products ranking match score calculator
  const rankProducts = (): SkincareProduct[] => {
    return SKINCARE_PRODUCTS.map((prod) => {
      let score = 70; // Basic rating anchor

      // Skin type match
      if (prod.skinTypes.includes(profile.skinType)) {
        score += 15;
      }

      // Concerns matches
      const matchingConcerns = prod.concerns.filter(c => profile.skinConcerns.includes(c));
      score += matchingConcerns.length * 5;

      // Preferences matches
      const matchingPrefs = prod.preferences.filter(p => profile.preferences.includes(p));
      score += matchingPrefs.length * 5;

      // Budget filter alignment
      if (profile.budget === 'low' && prod.budgetRange === 'low') score += 10;
      else if (profile.budget === 'medium' && prod.budgetRange === 'medium') score += 10;
      else if (profile.budget === 'high' && prod.budgetRange === 'high') score += 12;

      // Cap score to 99
      const matchScore = Math.min(score, 99);

      // Extract perfect description of why it matches
      let matchExplanation = "Ce soin est recommandé pour stabiliser l'index barométrique de votre peau.";
      if (matchingConcerns.length > 0) {
        const concernLabel = matchingConcerns[0] === 'acne' ? 'vos imperfections d\'acné' : matchingConcerns[0] === 'dehydration' ? 'votre besoin d\'eau' : matchingConcerns[0] === 'redness' ? 'vos rougeurs' : 'votre texture cutanée';
        matchExplanation = `Formulé spécifiquement avec des actifs (comme la ${prod.ingredients[0]}) pour cibler efficacement et calmer ${concernLabel}.`;
      } else if (prod.skinTypes.includes(profile.skinType)) {
        matchExplanation = `Idéal pour les peaux d'indice ${profile.skinType === 'oily' ? 'gras' : profile.skinType === 'dry' ? 'sec' : 'mixte'} grâce à sa texture fluide protectrice.`;
      }

      // Check for user allergies trigger alert
      const matchingAllergies = prod.ingredients.filter(ing => 
        profile.allergies.some(all => ing.toLowerCase().includes(all.toLowerCase()))
      );

      return {
        ...prod,
        matchScore,
        matchExplanation,
        // Carry alerts in dynamic data
        irritants: matchingAllergies.length > 0 ? matchingAllergies : prod.irritants
      };
    });
  };

  const rankedDatabase = rankProducts();

  // Filter products
  const filteredProducts = rankedDatabase.filter((p) => {
    const categoryMatch = selectedCategory === 'all' || p.category === selectedCategory;
    const prefMatch = selectedPreference === 'all' || p.preferences.includes(selectedPreference as any);
    return categoryMatch && prefMatch;
  });

  return (
    <div className="space-y-6 pb-24 px-4 animate-fade-in text-zinc-900 dark:text-white">
      
      {/* Title */}
      <div>
        <span className="text-xs text-rose-500 font-bold uppercase tracking-wider block">Sélection Personnalisée IA</span>
        <h1 className="text-3xl font-black tracking-tight mt-0.5">Vos Matches Skincare</h1>
        <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
          SkinMatch AI a scanné notre catalogue dermatologique premium pour vous sélectionner les soins d'exception adaptés à vos objectifs cutanés de peau <span className="font-semibold text-rose-500">{profile.skinType}</span>.
        </p>
      </div>

      {/* Category Pills Menu */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categoriesList.map((cat) => (
          <button
            id={`filter-cat-${cat.id}`}
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap active:scale-95 transition-all cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-zinc-900 dark:bg-rose-500 text-white shadow-md'
                : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 border border-zinc-150/40 dark:border-zinc-900/60'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Aesthetic Filters Row */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {preferencesList.map((pref) => (
          <button
            id={`filter-pref-${pref.id}`}
            key={pref.id}
            onClick={() => setSelectedPreference(pref.id)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap active:scale-95 transition-all cursor-pointer ${
              selectedPreference === pref.id
                ? 'bg-rose-50 dark:bg-rose-955/20 text-rose-500 border border-rose-100'
                : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-400 border border-transparent'
            }`}
          >
            {pref.name}
          </button>
        ))}
      </div>

      {/* Recommended products grid layout */}
      <div className="space-y-4">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((p) => {
            const hasAllergyAlert = p.irritants && p.irritants.some(irritant => 
              profile.allergies.some(all => irritant.toLowerCase().includes(all.toLowerCase()))
            );

            return (
              <div
                key={p.id}
                className="bg-white dark:bg-zinc-950 border border-zinc-150/60 dark:border-zinc-900/80 rounded-3xl p-4 shadow-sm flex gap-4 relative overflow-hidden group hover:border-rose-450 transition-all"
              >
                {/* Match percentage pill */}
                <div className="absolute top-3.5 right-3.5 bg-rose-50 dark:bg-rose-955/15 border border-rose-100/40 text-rose-500 font-extrabold text-[10px] px-2.5 py-1.5 rounded-xl flex items-center gap-1 z-10 shadow-sm leading-none">
                  <Sparkles className="h-3 w-3" /> {p.matchScore}% Match
                </div>

                {/* Left product picture */}
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-zinc-50 flex-shrink-0">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Main column */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-rose-500 font-bold uppercase tracking-widest">{p.brand}</span>
                    <h3 className="font-extrabold text-zinc-900 dark:text-zinc-50 text-sm truncate leading-snug">
                      {p.name}
                    </h3>
                    
                    {/* Stars segment */}
                    <div className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-405" />
                      <span className="text-[10px] font-extrabold text-zinc-950 dark:text-zinc-200">{p.rating}</span>
                      <span className="text-[9px] text-zinc-400">({p.ratingCount})</span>
                    </div>

                    <p className="text-[10px] text-zinc-400 leading-normal line-clamp-2">
                      {p.matchExplanation}
                    </p>
                  </div>

                  {/* Pricing and Drawer Action trigger */}
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-50 dark:border-zinc-900 mt-2">
                    <span className="text-xs font-black text-zinc-900 dark:text-rose-100">{p.price} €</span>
                    
                    <div className="flex gap-2">
                      <button
                        id={`btn-view-${p.id}`}
                        onClick={() => setActiveDetailProduct(p)}
                        className="px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 text-zinc-400 hover:text-rose-500 rounded-lg text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                        title="Consulter les détails"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        id={`btn-add-routine-${p.id}`}
                        onClick={() => {
                          onAddProductToRoutine(p);
                          alert(`Félicitations, ${p.name} a été planifié dans vos rituels quotidiens !`);
                        }}
                        className="px-3.5 py-1.5 bg-zinc-900 dark:bg-rose-500 hover:bg-zinc-850 dark:hover:bg-rose-600 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                      >
                        Sélectionner
                      </button>
                    </div>
                  </div>

                  {/* Allergy threat alarm indicator */}
                  {hasAllergyAlert && (
                    <div className="mt-2.5 py-1 px-2.5 bg-rose-50/40 dark:bg-rose-955/10 rounded-lg border border-rose-150/50 flex items-center gap-1.5 text-[9px] font-extrabold text-rose-500 uppercase tracking-wide">
                      <ShieldAlert className="h-3.5 w-3.5 flex-shrink-0" />
                      <span>Risque d'allergie (détecté par IA)</span>
                    </div>
                  )}

                </div>
              </div>
            );
          })
        ) : (
          <div className="py-12 bg-zinc-50 text-center rounded-3xl p-6">
            <Info className="h-10 w-10 text-zinc-300 mx-auto mb-3" />
            <p className="text-zinc-550 text-sm font-semibold">Aucun soin ne correspond à ces critères cumulés.</p>
            <p className="text-zinc-400 text-xs mt-1">Essayez d'ajuster les filtres ou l'univers cosmétique.</p>
          </div>
        )}
      </div>

      {/* Drawer Product detailed overlay modal */}
      {activeDetailProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-zinc-950 w-full max-w-sm rounded-t-3xl rounded-b-xl overflow-hidden shadow-2xl relative border border-zinc-150 dark:border-zinc-900">
            
            {/* Upper static picture */}
            <div className="relative aspect-video w-full">
              <img
                src={activeDetailProduct.imageUrl}
                alt={activeDetailProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-5 flex flex-col justify-end">
                <span className="text-rose-450 text-[10px] uppercase font-black tracking-widest">{activeDetailProduct.brand}</span>
                <h4 className="text-white text-lg font-black leading-snug">{activeDetailProduct.name}</h4>
              </div>
              <button
                onClick={() => setActiveDetailProduct(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            {/* Scrollable details */}
            <div className="p-5 space-y-4 max-h-[350px] overflow-y-auto leading-relaxed text-xs">
              
              <div>
                <span className="text-[10px] font-bold text-zinc-450 uppercase block tracking-wider mb-1">Notre analyse clinique</span>
                <p className="text-zinc-650 dark:text-zinc-350">{activeDetailProduct.description}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-zinc-450 uppercase block tracking-wider mb-1">Ingrédients prioritaires (Formule INCI)</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {activeDetailProduct.ingredients.map((ing) => (
                    <span key={ing} className="px-2.5 py-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 text-[10px] rounded-lg font-medium text-zinc-600 dark:text-zinc-300">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-zinc-450 uppercase block tracking-wider mb-1">Rituel d'utilisation</span>
                <p className="text-zinc-600 dark:text-zinc-400 italic bg-rose-50/10 p-3 rounded-2xl border border-rose-100/20 leading-relaxed">
                  "{activeDetailProduct.howToUse}"
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-zinc-400 block tracking-wide uppercase">Prix public indicatif</span>
                  <span className="text-base font-black text-rose-500">{activeDetailProduct.price} €</span>
                </div>
                <button
                  id="drawer-add-to-routine-btn"
                  onClick={() => {
                    onAddProductToRoutine(activeDetailProduct);
                    setActiveDetailProduct(null);
                    alert(`${activeDetailProduct.name} a été planifié dans vos rituels.`);
                  }}
                  className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl active:scale-95 transition-all text-xs cursor-pointer shadow-lg"
                >
                  Ajouter à ma Routine
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
