export type ProductCategory =
  | 'Sweet Snacks'
  | 'Beverages'
  | 'Bars & Granola'
  | 'Savoury Snacks'
  | 'Dairy & Yogurt';

export type DietaryTag =
  | 'Vegetarian'
  | 'Vegan'
  | 'Gluten-Free'
  | 'Dairy-Free'
  | 'Nut-Free'
  | 'Lower Sugar'
  | 'Lower Salt'
  | 'Higher Protein';

export type AppLanguage = 'en' | 'es' | 'fr' | 'ja';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface IngredientDetail {
  name: string;
  role: string;
  explanation: string;
  allergen?: boolean;
}

export interface NutritionPer100 {
  calories: number; // kcal
  sugar: number; // g
  salt: number; // g
  fat: number; // g
  saturatedFat: number; // g
  carbs: number; // g
  fibre: number; // g
  protein: number; // g
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand: string;
  category: ProductCategory;
  image?: string;
  svgTheme?: {
    primary: string;
    secondary: string;
    accent: string;
    shape: 'pouch' | 'can' | 'box' | 'bar' | 'cup' | 'bottle';
    labelShort: string;
    subLabel: string;
  };
  price: number; // USD sample price
  servingSize: number; // numeric g or ml
  servingUnit: 'g' | 'ml';
  servingLabel: string; // e.g. "45g (1 pack)"
  nutritionPer100: NutritionPer100;
  ingredients: IngredientDetail[];
  highlights: string[];
  dietaryTags: DietaryTag[];
  allergens: string[];
  dataSource: string;
  betterPickForIds?: string[];
  betterPickReason?: string;
}

export interface ScanHistoryItem {
  id: string;
  productId: string;
  scannedAt: string; // ISO date string
  method: 'barcode' | 'label' | 'manual' | 'demo' | 'receipt';
}

export interface ComparisonRecord {
  id: string;
  productAId: string;
  productBId: string;
  createdAt: string;
  note: string;
}

export interface ReceiptLineItem {
  id: string;
  rawText: string;
  name: string;
  quantity: number;
  price: number;
  matchedProductId?: string;
}

export interface DemoReceipt {
  id: string;
  storeName: string;
  storeLocation: string;
  dateLabel: string;
  title: string;
  subtitle: string;
  items: ReceiptLineItem[];
}

export interface UserSettings {
  displayName: string;
  hasCompletedOnboarding: boolean;
  dietaryPreferences: DietaryTag[];
  language: AppLanguage;
  theme: ThemeMode;
  reduceMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning';
}
