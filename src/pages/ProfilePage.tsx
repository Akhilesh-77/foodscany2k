import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  Eye,
  Globe,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Monitor,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppLanguage, DietaryTag, ThemeMode } from '../types';
import { PWAInstallButton } from '../components/PWAInstallButton';

const DIETARY_TAGS: DietaryTag[] = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
  'Nut-Free',
  'Lower Sugar',
  'Lower Salt',
  'Higher Protein',
];

const LANGUAGES: Array<{ code: AppLanguage; label: string; native: string }> = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'ja', label: 'Japanese', native: '日本語' },
];

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    history,
    savedIds,
    comparisons,
    updateSettings,
    toggleDietaryPreference,
    clearHistory,
    resetCollection,
    restoreDemoData,
    showToast,
  } = useApp();

  const [nameDraft, setNameDraft] = useState(settings.displayName);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim() || 'Alex';
    updateSettings({ displayName: cleaned });
    setNameDraft(cleaned);
    showToast(`Profile name updated to ${cleaned}`, 'success');
  };

  const handleThemeChange = (theme: ThemeMode) => {
    updateSettings({ theme });
    showToast(`Theme set to ${theme}`, 'info');
  };

  const handleLanguageChange = (language: AppLanguage) => {
    updateSettings({ language });
    const langObj = LANGUAGES.find((l) => l.code === language);
    showToast(`Language updated to ${langObj?.label ?? language}`, 'info');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="space-y-1.5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Preferences · Accessibility · Local data · PWA install
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Profile &amp; <span className="y2k-chrome-heading">Settings</span>
        </h1>
      </header>

      {/* PWA Installation Section */}
      <PWAInstallButton variant="settings" />

      {/* Personal Profile */}
      <section className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Display Name
        </h2>
        <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="profile-name-input" className="sr-only">
            Display name
          </label>
          <input
            id="profile-name-input"
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            maxLength={28}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          <button
            type="submit"
            className="y2k-gloss-btn min-h-[44px] px-5 rounded-xl text-sm font-semibold text-white whitespace-nowrap"
          >
            Save Name
          </button>
        </form>
      </section>

      {/* Dietary Preferences */}
      <section className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Dietary Preferences
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Used to personalize Better Picks and dashboard suggestions
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DIETARY_TAGS.map((tag) => {
            const active = settings.dietaryPreferences.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleDietaryPreference(tag)}
                aria-pressed={active}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-violet-600 border-violet-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-violet-400'
                }`}
              >
                <span className="truncate">{tag}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Theme & Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Theme Preference
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: 'Daylight', icon: Sun },
                { id: 'dark', label: 'Midnight', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = settings.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleThemeChange(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[54px] p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-violet-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Language
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((lang) => {
              const active = settings.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageChange(lang.code)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 rounded-xl border text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-violet-400'
                  }`}
                >
                  <div>{lang.native}</div>
                  <div className={`text-[11px] ${active ? 'text-violet-100' : 'text-slate-400'}`}>
                    {lang.label}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Accessibility Settings */}
      <section className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Accessibility
          </h2>
        </div>

        <div className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
          <ToggleRow
            label="Reduce Motion"
            description="Pause floating stickers, scanner beam animations, and page transitions."
            checked={settings.reduceMotion}
            onChange={(val) => {
              updateSettings({ reduceMotion: val });
              showToast(val ? 'Reduced motion enabled' : 'Standard motion restored', 'info');
            }}
          />
          <ToggleRow
            label="High Contrast Mode"
            description="Replace translucent panels and gradient text with solid high-contrast surfaces."
            checked={settings.highContrast}
            onChange={(val) => {
              updateSettings({ highContrast: val });
              showToast(val ? 'High contrast mode enabled' : 'Standard contrast restored', 'info');
            }}
          />
          <ToggleRow
            label="Larger Text Scale"
            description="Increase base interface font sizing for comfortable reading."
            checked={settings.largeText}
            onChange={(val) => {
              updateSettings({ largeText: val });
              showToast(val ? 'Larger text enabled' : 'Default text size restored', 'info');
            }}
          />
        </div>
      </section>

      {/* History & Data Management */}
      <section className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            History &amp; Local Storage
          </h2>
          <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
            {history.length} scans · {savedIds.length} saved · {comparisons.length} comparisons
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={clearHistory}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-pink-400 hover:text-pink-600 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Scan History</span>
          </button>

          <button
            type="button"
            onClick={resetCollection}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-pink-400 hover:text-pink-600 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Saved &amp; Battles</span>
          </button>

          <button
            type="button"
            onClick={restoreDemoData}
            className="min-h-[44px] px-4 rounded-xl border border-violet-300 dark:border-violet-700 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/50 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restore Demo Data</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/welcome')}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-violet-400 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            <span>Replay Welcome Tour</span>
          </button>
        </div>
      </section>
    </div>
  );
};

const ToggleRow: React.FC<{
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <div className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4">
    <div className="space-y-0.5">
      <div className="text-sm font-semibold text-slate-900 dark:text-white">{label}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{description}</div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-violet-600' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);
