import type { AppLanguage } from '../types';

export interface UIStrings {
  navHome: string;
  navScan: string;
  navCompare: string;
  navHistory: string;
  navProfile: string;
  navBetterPicks: string;
  navReceipt: string;
  tagline: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  scanNow: string;
  productBattle: string;
  betterPicks: string;
  receiptScanner: string;
  myCollection: string;
  profileSettings: string;
}

export const TRANSLATIONS: Record<AppLanguage, UIStrings> = {
  en: {
    navHome: 'Home',
    navScan: 'Scan',
    navCompare: 'Compare',
    navHistory: 'History',
    navProfile: 'Profile',
    navBetterPicks: 'Better Picks',
    navReceipt: 'Receipts',
    tagline: 'Scan It. Know It. Choose It.',
    greetingMorning: 'Good morning',
    greetingAfternoon: 'Good afternoon',
    greetingEvening: 'Good evening',
    scanNow: 'Scan a Snack',
    productBattle: 'Product Battle',
    betterPicks: 'Better Picks',
    receiptScanner: 'Receipt Scanner',
    myCollection: 'My Collection',
    profileSettings: 'Profile & Settings',
  },
  es: {
    navHome: 'Inicio',
    navScan: 'Escanear',
    navCompare: 'Comparar',
    navHistory: 'Historial',
    navProfile: 'Perfil',
    navBetterPicks: 'Mejores Opciones',
    navReceipt: 'Recibos',
    tagline: 'Escanéalo. Conócelo. Elígelo.',
    greetingMorning: 'Buenos días',
    greetingAfternoon: 'Buenas tardes',
    greetingEvening: 'Buenas noches',
    scanNow: 'Escanear Snack',
    productBattle: 'Duelo de Productos',
    betterPicks: 'Mejores Opciones',
    receiptScanner: 'Escáner de Recibos',
    myCollection: 'Mi Colección',
    profileSettings: 'Perfil y Ajustes',
  },
  fr: {
    navHome: 'Accueil',
    navScan: 'Scanner',
    navCompare: 'Comparer',
    navHistory: 'Historique',
    navProfile: 'Profil',
    navBetterPicks: 'Alternatives',
    navReceipt: 'Tickets',
    tagline: 'Scannez. Comprenez. Choisissez.',
    greetingMorning: 'Bonjour',
    greetingAfternoon: 'Bon après-midi',
    greetingEvening: 'Bonsoir',
    scanNow: 'Scanner un Snack',
    productBattle: 'Duel Produits',
    betterPicks: 'Meilleurs Choix',
    receiptScanner: 'Scanner de Tickets',
    myCollection: 'Ma Collection',
    profileSettings: 'Profil & Paramètres',
  },
  ja: {
    navHome: 'ホーム',
    navScan: 'スキャン',
    navCompare: '比較',
    navHistory: '履歴',
    navProfile: 'プロフィール',
    navBetterPicks: 'おすすめ代替',
    navReceipt: 'レシート',
    tagline: 'スキャンして、知って、選ぼう。',
    greetingMorning: 'おはようございます',
    greetingAfternoon: 'こんにちは',
    greetingEvening: 'こんばんは',
    scanNow: 'スナックをスキャン',
    productBattle: 'プロダクトバトル',
    betterPicks: 'ベターピックス',
    receiptScanner: 'レシートスキャナー',
    myCollection: 'マイコレクション',
    profileSettings: 'プロフィールと設定',
  },
};
