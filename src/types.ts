export type Language = 'en' | 'hi' | 'gu';

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  rainWarning: boolean;
  canSpray: boolean;
  canFertilize: boolean;
  reasonEn: string;
  reasonHi: string;
  reasonGu: string;
}

export interface DiseaseResult {
  diseaseName: string;
  diseaseNameHindi: string;
  diseaseNameGujarati: string;
  isHealthy: boolean;
  confidence: number;
  symptomsEn: string[];
  symptomsHi: string[];
  symptomsGu: string[];
  recommendationsEn: string[];
  recommendationsHi: string[];
  recommendationsGu: string[];
  preventionEn: string[];
  preventionHi: string[];
  preventionGu: string[];
}

export interface SoilResult {
  soilType: string;
  soilTypeHindi: string;
  soilTypeGujarati: string;
  confidence: number;
  suitableCropsEn: string[];
  suitableCropsHi: string[];
  suitableCropsGu: string[];
  fertilizersEn: string[];
  fertilizersHi: string[];
  fertilizersGu: string[];
  improvementEn: string[];
  improvementHi: string[];
  improvementGu: string[];
  irrigationEn: string[];
  irrigationHi: string[];
  irrigationGu: string[];
}

export interface FertilizerRecommendation {
  crop: string;
  soilType: string;
  organic: string[];
  inorganic: string[];
  quantityEn: string;
  quantityHi: string;
  quantityGu: string;
  timingEn: string;
  timingHi: string;
  timingGu: string;
}
