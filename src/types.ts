export type SkinType = 'oily' | 'dry' | 'combination' | 'sensitive' | 'normal';

export type SkinConcern = 'acne' | 'dark_spots' | 'redness' | 'wrinkles' | 'pores' | 'dehydration';

export type Preference = 'pharmacy' | 'korean' | 'natural' | 'luxury';

export type Budget = 'low' | 'medium' | 'high';

export interface SkinProfile {
  skinType: SkinType;
  skinConcerns: SkinConcern[];
  allergies: string[];
  preferences: Preference[];
  budget: Budget;
  age?: number;
  gender?: string;
}

export interface SkincareProduct {
  id: string;
  name: string;
  brand: string;
  category: 'cleanser' | 'serum' | 'moisturizer' | 'spf' | 'treatment';
  skinTypes: SkinType[];
  concerns: SkinConcern[];
  preferences: Preference[];
  budgetRange: Budget;
  price: number;
  rating: number;
  ratingCount: number;
  ingredients: string[];
  irritants: string[];
  description: string;
  imageUrl: string;
  howToUse: string;
  matchScore?: number;
  matchExplanation?: string;
}

export interface AnalysisResults {
  overallScore: number;
  metrics: {
    hydration: number; // 0 - 100
    redness: number;   // 0 - 100 (lower means less redness, or higher means better look)
    texture: number;   // 0 - 100
    pores: number;     // 0 - 100
    spots: number;     // 0 - 100
    elasticity: number;// 0 - 100
  };
  description: string;
  mainConcernsDetected: string[];
  tips: string[];
}

export interface IngredientAnalysis {
  name: string;
  safety: 'clean' | 'irritant' | 'toxic';
  explanation: string;
}

export interface ProductScanResult {
  productName: string;
  brand: string;
  safetyClassification: 'excellent' | 'good' | 'moderate' | 'hazard';
  safetyScore: number;
  ingredientsAnalyzed: IngredientAnalysis[];
  toxicComponentsFound: string[];
  alternativesRecommended: SkincareProduct[];
}

export interface SkincareRoutineItem {
  id: string;
  time: string;
  category: string;
  productName: string;
  brand: string;
  howToUse: string;
  isCompleted?: boolean;
}

export interface DailyRoutineTracker {
  morningCompleted: boolean;
  eveningCompleted: boolean;
  notes?: string;
}

export interface HistoryEntry {
  date: string;
  overallScore: number;
  metrics: {
    hydration: number;
    redness: number;
    texture: number;
    pores: number;
    spots: number;
    elasticity: number;
  };
  routineAdherence: number; // % of routines completed
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  products?: SkincareProduct[];
}
