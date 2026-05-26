import React, { useState } from 'react';
import { SkinProfile, SkinType, SkinConcern, Preference, Budget } from '../types';
import { Sparkles, ChevronRight, AlertCircle, ShoppingBag, DollarSign, Plus, Check } from 'lucide-react';

interface SkinProfileWizardProps {
  onComplete: (profile: SkinProfile) => void;
  initialProfile?: SkinProfile;
}

export default function SkinProfileWizard({ onComplete, initialProfile }: SkinProfileWizardProps) {
  const [step, setStep] = useState(1);
  const [skinType, setSkinType] = useState<SkinType>(initialProfile?.skinType || 'normal');
  const [selectedConcerns, setSelectedConcerns] = useState<SkinConcern[]>(initialProfile?.skinConcerns || []);
  const [allergies, setAllergies] = useState<string[]>(initialProfile?.allergies || []);
  const [allergyInput, setAllergyInput] = useState('');
  const [preferences, setPreferences] = useState<Preference[]>(initialProfile?.preferences || ['natural']);
  const [budget, setBudget] = useState<Budget>(initialProfile?.budget || 'medium');
  const [age, setAge] = useState<number>(initialProfile?.age || 26);
  const [gender, setGender] = useState<string>(initialProfile?.gender || 'Non-binaire');

  const skinTypes: { id: SkinType; name: string; desc: string; color: string }[] = [
    { id: 'oily', name: 'Grasse', desc: 'Excès de sébum sur tout le visage, pores dilatés et brillance.', color: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/50' },
    { id: 'dry', name: 'Sèche', desc: 'Peau rêche, inconfortable, qui tiraille et desquame facilement.', color: 'bg-sky-50 text-slate-800 border-sky-200 dark:bg-sky-950/20 dark:text-sky-300 dark:border-sky-900/50' },
    { id: 'combination', name: 'Mixte', desc: 'Front, nez et menton (zone T) gras; joues plutôt sèches.', color: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-300 dark:border-indigo-900/50' },
    { id: 'sensitive', name: 'Sensible', desc: 'Réagit fortement aux produits, rougeurs, démangeaisons fréquentes.', color: 'bg-rose-50 text-rose-850 border-rose-250 dark:bg-rose-950/20 dark:text-rose-300 dark:border-rose-900/50' },
    { id: 'normal', name: 'Normale', desc: 'Équilibre parfait entre hydratation et gras, sans inconfort.', color: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-905/30' },
  ];

  const concerns: { id: SkinConcern; name: string; desc: string }[] = [
    { id: 'acne', name: 'Acné & Imperfections', desc: 'Boutons, points noirs et microkystes.' },
    { id: 'dark_spots', name: 'Taches pigmentaires', desc: 'Hyperpigmentation ou traces d\'acné.' },
    { id: 'redness', name: 'Rougeurs & Couperose', desc: 'Peau échauffée et petits vaisseaux.' },
    { id: 'wrinkles', name: 'Rides & Ridules', desc: 'Signes de l\'âge, perte de fermeté.' },
    { id: 'pores', name: 'Pores dilatés', desc: 'Texture irrégulière du grain de peau.' },
    { id: 'dehydration', name: 'Déshydratation', desc: 'Manque d\'eau, manque d\'éclat et ridules.' },
  ];

  const budgets: { id: Budget; name: string; icon: string; desc: string }[] = [
    { id: 'low', name: 'Accessible', icon: '€', desc: 'Produits d\'entrée de gamme de qualité.' },
    { id: 'medium', name: 'Intermédiaire', icon: '€€', desc: 'Cosméceutique, pharmacie et K-Beauty.' },
    { id: 'high', name: 'Prestige / Luxe', icon: '€€€', desc: 'Marques prestigieuses, formules de pointe.' },
  ];

  const brandPrefs: { id: Preference; name: string; desc: string }[] = [
    { id: 'pharmacy', name: 'Dermo-Pharmacie', desc: 'Docteur, Avène, CeraVe, sans parfum.' },
    { id: 'korean', name: 'K-Beauty (Coréen)', desc: 'Glow, mucine d\'escargot, centella asiatica.' },
    { id: 'natural', name: 'Bio & Naturel', desc: 'Actifs végétaux biologiques et durables.' },
    { id: 'luxury', name: 'Haute Parfumerie & Luxe', desc: 'Textures sensorielles et packagings d\'exception.' },
  ];

  const handleToggleConcern = (id: SkinConcern) => {
    if (selectedConcerns.includes(id)) {
      setSelectedConcerns(selectedConcerns.filter(c => c !== id));
    } else {
      setSelectedConcerns([...selectedConcerns, id]);
    }
  };

  const handleTogglePreference = (id: Preference) => {
    if (preferences.includes(id)) {
      setPreferences(preferences.filter(p => p !== id));
    } else {
      setPreferences([...preferences, id]);
    }
  };

  const handleAddAllergy = () => {
    if (allergyInput.trim() && !allergies.includes(allergyInput.trim())) {
      setAllergies([...allergies, allergyInput.trim()]);
      setAllergyInput('');
    }
  };

  const handleRemoveAllergy = (allergy: string) => {
    setAllergies(allergies.filter(a => a !== allergy));
  };

  const handleFinish = () => {
    onComplete({
      skinType,
      skinConcerns: selectedConcerns,
      allergies,
      preferences,
      budget,
      age,
      gender,
    });
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white dark:bg-zinc-950 p-6 rounded-3xl border border-zinc-150/80 dark:border-zinc-900/80 shadow-2xl transition-colors duration-300">
      
      {/* Step indicators */}
      <div className="flex justify-between items-center mb-8">
        <span className="text-xs font-semibold text-rose-500 uppercase tracking-widest">
          Étape {step} sur 4
        </span>
        <div className="flex gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= step ? 'w-6 bg-rose-500' : 'w-2 bg-zinc-200 dark:bg-zinc-800'
              }`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-2">
            Quel est votre type de peau ?
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
            Votre type biologique conditionne la texture idéale de vos futurs produits.
          </p>

          <div className="space-y-3">
            {skinTypes.map((type) => {
              const isSelected = skinType === type.id;
              return (
                <button
                  id={`skin-type-btn-${type.id}`}
                  key={type.id}
                  onClick={() => setSkinType(type.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                    isSelected 
                      ? 'border-rose-500 bg-rose-50/20 dark:bg-rose-950/10 shadow-lg' 
                      : 'border-zinc-205/60 dark:border-zinc-900 bg-zinc-50/40 dark:bg-zinc-900/30'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 flex-shrink-0 transition-colors ${
                    isSelected ? 'border-rose-500 bg-rose-505' : 'border-zinc-300'
                  }`}>
                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />}
                  </div>
                  <div>
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      {type.name}
                      {isSelected && <span className="text-[10px] bg-rose-100 dark:bg-rose-950 text-rose-500 px-2 py-0.5 rounded-full">Sélectionné</span>}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{type.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-4 mt-8">
            <div className="flex-1" />
            <button
              id="wizard-step1-next"
              onClick={() => setStep(2)}
              className="px-6 py-3 bg-zinc-900 dark:bg-rose-500 text-white rounded-xl font-medium active:scale-95 transition-transform flex items-center gap-2 shadow-xl"
            >
              Suivant <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-2">
            Vos préoccupations cutanées
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 font-medium">
            Choisissez un ou plusieurs objectifs pour cibler les ingrédients actifs (AHA, Rétinol, etc).
          </p>

          <div className="grid grid-cols-2 gap-3">
            {concerns.map((concern) => {
              const isSelected = selectedConcerns.includes(concern.id);
              return (
                <button
                  id={`concern-btn-${concern.id}`}
                  key={concern.id}
                  onClick={() => handleToggleConcern(concern.id)}
                  className={`text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[100px] ${
                    isSelected
                      ? 'border-rose-500 bg-rose-50/30 dark:bg-rose-950/10 shadow-md ring-1 ring-rose-500'
                      : 'border-zinc-200/60 dark:border-zinc-900 bg-zinc-50/30'
                  }`}
                >
                  <div className="flex justify-between items-start w-full gap-2">
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Cible</span>
                    {isSelected && <Check className="h-4 w-4 text-rose-500" />}
                  </div>
                  <div className="mt-2">
                    <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 leading-tight">
                      {concern.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1 line-clamp-2">
                      {concern.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-4 mt-8">
            <button
              onClick={() => setStep(1)}
              className="px-5 py-3 bg-zinc-100 dark:bg-zinc-900 text-zinc-650 dark:text-zinc-350 rounded-xl font-medium transition-all"
            >
              Retour
            </button>
            <div className="flex-1" />
            <button
              id="wizard-step2-next"
              onClick={() => setStep(3)}
              className="px-6 py-3 bg-zinc-900 dark:bg-rose-500 text-white rounded-xl font-medium active:scale-95 transition-transform flex items-center gap-2 shadow-xl"
            >
              Suivant <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-2">
            Allergies & Sensibilités
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
            Renseignez vos allergies connues (ex: huiles essentielles, zinc, phénoxyéthanol, parfums).
          </p>

          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                id="allergy-input-field"
                type="text"
                placeholder="Ex: Alcool, Huile d'Arbre à thé..."
                value={allergyInput}
                onChange={(e) => setAllergyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddAllergy();
                  }
                }}
                className="flex-1 px-4 py-3 bg-zinc-55 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-rose-500 text-sm"
              />
              <button
                id="add-allergy-btn"
                onClick={handleAddAllergy}
                type="button"
                className="px-4 bg-rose-500 hover:bg-rose-600 text-white rounded-xl transition-all flex items-center justify-center"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>

            {allergies.length > 0 ? (
              <div className="flex flex-wrap gap-2 p-3 bg-rose-50/10 dark:bg-rose-955/5 rounded-2xl border border-rose-100 dark:border-rose-950/40">
                {allergies.map((allergy) => (
                  <span
                    key={allergy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-full text-xs font-medium"
                  >
                    {allergy}
                    <button
                      onClick={() => handleRemoveAllergy(allergy)}
                      className="text-rose-500 hover:text-rose-700 font-bold ml-1 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900/30 rounded-2xl flex items-center gap-3 text-zinc-500 text-xs">
                <AlertCircle className="h-5 w-5 text-zinc-400 flex-shrink-0" />
                <span>Aucune allergie renseignée. SkinMatch AI scannera l'ensemble du catalogue par défaut.</span>
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-12">
            <button
              onClick={() => setStep(2)}
              className="px-5 py-3 bg-zinc-100 dark:bg-zinc-900 text-zinc-650 dark:text-zinc-350 rounded-xl font-medium transition-all animate-none"
            >
              Retour
            </button>
            <div className="flex-1" />
            <button
              id="wizard-step3-next"
              onClick={() => setStep(4)}
              className="px-6 py-3 bg-zinc-900 dark:bg-rose-500 text-white rounded-xl font-medium active:scale-95 transition-transform flex items-center gap-2 shadow-xl"
            >
              Suivant <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-2">
            Budget & Préférences Marques
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 font-medium">
            Ajustez votre budget idéal et l'approche esthétique de nos recommandations.
          </p>

          <div className="space-y-4">
            <div>
              <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Budget Principal</span>
              <div className="grid grid-cols-3 gap-2">
                {budgets.map((b) => {
                  const isSelected = budget === b.id;
                  return (
                    <button
                      id={`budget-btn-${b.id}`}
                      key={b.id}
                      onClick={() => setBudget(b.id)}
                      className={`py-3 px-2 rounded-xl text-center border transition-all ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50/20 dark:bg-rose-950/10 text-rose-500 font-bold'
                          : 'border-zinc-200 dark:border-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50'
                      }`}
                    >
                      <span className="block text-lg mb-1">{b.icon}</span>
                      <span className="text-xs">{b.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Univers Cosmétique</span>
              <div className="space-y-2">
                {brandPrefs.map((pref) => {
                  const isSelected = preferences.includes(pref.id);
                  return (
                    <button
                      id={`pref-btn-${pref.id}`}
                      key={pref.id}
                      onClick={() => handleTogglePreference(pref.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50/10 dark:bg-rose-950/5 font-semibold'
                          : 'border-zinc-150 dark:border-zinc-900 bg-zinc-50/20'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{pref.name}</div>
                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500">{pref.desc}</div>
                      </div>
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                        isSelected ? 'bg-rose-500 border-rose-500 text-white' : 'border-zinc-300'
                      }`}>
                        {isSelected && <Check className="h-3 w-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Votre Âge</span>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 26)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-zinc-900 focus:ring-1 focus:ring-rose-500 text-xs"
                />
              </div>
              <div>
                <span className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Genre</span>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-zinc-900 focus:ring-1 focus:ring-rose-500 text-xs"
                >
                  <option value="Féminin">Féminin</option>
                  <option value="Masculin">Masculin</option>
                  <option value="Non-binaire">Non-binaire</option>
                  <option value="Secret">Plutôt secret</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              onClick={() => setStep(3)}
              className="px-5 py-3 bg-zinc-100 dark:bg-zinc-900 text-zinc-650 dark:text-zinc-350 rounded-xl font-medium transition-all"
            >
              Retour
            </button>
            <div className="flex-1" />
            <button
              id="wizard-finish-btn"
              onClick={handleFinish}
              className="px-8 py-3 bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-xl font-bold active:scale-95 transition-transform flex items-center gap-2 shadow-xl shadow-rose-500/10"
            >
              <Sparkles className="h-4 w-4" /> Créer mon profil beauté
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
