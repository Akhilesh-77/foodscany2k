import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ReceiptText,
  ScanBarcode,
  Sparkles,
  Swords,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCTS } from '../data/products';
import type { DietaryTag } from '../types';
import { FoodScanLogo, FoodSticker, PixelStar } from '../components/Y2KDecor';
import { ProductVisual } from '../components/ProductVisual';

const DIETARY_OPTIONS: DietaryTag[] = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
  'Nut-Free',
  'Lower Sugar',
  'Lower Salt',
  'Higher Protein',
];

const ONBOARDING_SLIDES = [
  {
    id: 0,
    icon: ScanBarcode,
    title: 'Scan barcodes or snack labels in seconds',
    body: 'Point your camera at a barcode, snap a nutrition table, or try our instant demo catalog to decode sugar, salt, fat, and everyday ingredient names.',
    previewProduct: PRODUCTS[0],
    accentClass: 'from-violet-600 to-purple-500',
  },
  {
    id: 1,
    icon: Swords,
    title: 'Put two snacks head-to-head in Product Battle',
    body: 'Compare two products side by side with animated nutritional bars, shared vs unique ingredients, and factual plain-English summaries.',
    previewProduct: PRODUCTS[3],
    accentClass: 'from-pink-500 to-violet-600',
  },
  {
    id: 2,
    icon: ReceiptText,
    title: 'Find Better Picks and decode grocery receipts',
    body: 'Filter lower-sugar, lower-salt, or budget-friendly swaps, and scan a shopping receipt to see your basket nutrition overview at a glance.',
    previewProduct: PRODUCTS[1],
    accentClass: 'from-sky-500 to-violet-600',
  },
];

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, updateSettings, toggleDietaryPreference, showToast } = useApp();
  // Step 0 = Welcome hero, Steps 1..3 = 3 onboarding screens + dietary setup on step 3
  const [step, setStep] = useState<number>(0);
  const [nameInput, setNameInput] = useState(settings.displayName);

  const finishOnboarding = () => {
    const cleanedName = nameInput.trim() || 'Alex';
    updateSettings({
      displayName: cleanedName,
      hasCompletedOnboarding: true,
    });
    showToast(`Welcome to FOODSCAN Y2K, ${cleanedName}`, 'success');
    navigate('/');
  };

  const activeSlide = ONBOARDING_SLIDES[Math.max(0, Math.min(2, step - 1))];

  return (
    <div className="min-h-screen y2k-mesh-bg text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Clean top bar */}
      <header className="mx-auto w-full max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <FoodScanLogo />
        <button
          type="button"
          onClick={finishOnboarding}
          className="min-h-[40px] px-3.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-violet-700 dark:hover:text-violet-300 transition-colors whitespace-nowrap"
        >
          Skip to Dashboard
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-6 sm:py-10">
        <div className="mx-auto w-full max-w-6xl">
          <AnimatePresence mode="wait">
            {step === 0 ? (
              <motion.section
                key="welcome-hero"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
              >
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                    <PixelStar className="h-4 w-4 text-pink-500" />
                    <span>What&apos;s Inside Your Snack?</span>
                  </div>

                  <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-slate-900 dark:text-white">
                    Scan It. <span className="y2k-chrome-heading">Know It.</span> Choose It.
                  </h1>

                  <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                    Decode packaged snacks with clear nutrition breakdowns, plain-language ingredient guides, side-by-side product battles, and receipt insights—built as a fast offline-ready PWA.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="y2k-gloss-btn min-h-[48px] px-6 py-3 rounded-2xl text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span>Start 3-Step Tour</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={finishOnboarding}
                      className="y2k-silver-btn min-h-[48px] px-6 py-3 rounded-2xl text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100 border border-slate-300/80 dark:border-slate-700 whitespace-nowrap"
                    >
                      Get Started Now
                    </button>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span>12 Sample Packaged Foods</span>
                    <span aria-hidden="true">·</span>
                    <span>Barcode &amp; Demo Scanner</span>
                    <span aria-hidden="true">·</span>
                    <span>Works Offline</span>
                  </div>
                </div>

                {/* Right animated Y2K scanner showcase */}
                <div className="lg:col-span-6 relative">
                  <div className="y2k-surface rounded-3xl p-5 sm:p-6 relative overflow-hidden">
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-700/70">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Sample Preview · Smart Decode
                        </p>
                        <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {PRODUCTS[2].name}
                        </p>
                      </div>
                      <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                        {PRODUCTS[2].barcode}
                      </span>
                    </div>

                    <div className="relative mt-4 rounded-2xl overflow-hidden">
                      <ProductVisual product={PRODUCTS[2]} aspectClass="aspect-[4/3]" />
                      {/* Animated scanner laser */}
                      <div className="pointer-events-none absolute inset-4">
                        <div className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-white rounded-tl-md" />
                        <div className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-white rounded-tr-md" />
                        <div className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white rounded-bl-md" />
                        <div className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-white rounded-br-md" />
                        <div className="animate-scan-beam absolute inset-x-2 top-2 h-1 rounded-full bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_12px_rgba(244,114,182,0.9)]" />
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-4 gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 text-center">
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Calories</div>
                        <div className="font-mono-nums text-sm font-bold text-slate-900 dark:text-white">
                          {PRODUCTS[2].nutritionPer100.calories}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Sugar</div>
                        <div className="font-mono-nums text-sm font-bold text-pink-600 dark:text-pink-400">
                          {PRODUCTS[2].nutritionPer100.sugar}g
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Protein</div>
                        <div className="font-mono-nums text-sm font-bold text-violet-700 dark:text-violet-300">
                          {PRODUCTS[2].nutritionPer100.protein}g
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Fibre</div>
                        <div className="font-mono-nums text-sm font-bold text-sky-600 dark:text-sky-400">
                          {PRODUCTS[2].nutritionPer100.fibre}g
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Floating playful food stickers */}
                  <div className="hidden sm:block animate-float-gentle absolute -top-5 -right-4">
                    <FoodSticker variant="citrus" className="h-12 w-12 drop-shadow-md" />
                  </div>
                  <div
                    className="hidden sm:block animate-float-gentle absolute -bottom-5 -left-4"
                    style={{ animationDelay: '1.2s' }}
                  >
                    <FoodSticker variant="berry" className="h-12 w-12 drop-shadow-md" />
                  </div>
                </div>
              </motion.section>
            ) : (
              <motion.section
                key={`onboarding-${step}`}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.22 }}
                className="y2k-surface rounded-3xl p-6 sm:p-8 lg:p-10 space-y-8"
              >
                {/* Progress bar + step indicator */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-300">
                    <span>Onboarding {step} of 3</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {step === 3 ? 'Personalize preferences' : 'Core features'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3].map((dot) => (
                      <button
                        key={dot}
                        type="button"
                        onClick={() => setStep(dot)}
                        aria-label={`Go to onboarding step ${dot}`}
                        className={`h-2.5 rounded-full transition-all ${
                          step === dot
                            ? 'w-8 bg-violet-600'
                            : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-violet-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {step < 3 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-6 space-y-4">
                      <div
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${activeSlide.accentClass} text-white shadow-md`}
                      >
                        <activeSlide.icon className="h-6 w-6" />
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                        {activeSlide.title}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        {activeSlide.body}
                      </p>
                      <div className="pt-2 flex items-center gap-3">
                        <FoodSticker variant="matcha" className="h-10 w-10" />
                        <FoodSticker variant="pretzel" className="h-10 w-10" />
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Transparent nutritional facts with zero medical hype
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-6">
                      <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-slate-900">
                        <ProductVisual product={activeSlide.previewProduct} aspectClass="aspect-[4/3]" />
                        <div className="p-4 flex items-center justify-between gap-3 text-sm">
                          <div>
                            <div className="font-display font-bold text-slate-900 dark:text-white">
                              {activeSlide.previewProduct.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {activeSlide.previewProduct.brand} · {activeSlide.previewProduct.servingLabel}
                            </div>
                          </div>
                          <div className="font-mono-nums text-xs font-semibold text-violet-700 dark:text-violet-300 shrink-0">
                            {activeSlide.previewProduct.nutritionPer100.sugar}g sugar/100
                            {activeSlide.previewProduct.servingUnit}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-5 space-y-4">
                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-600 text-white shadow-md">
                          <Sparkles className="h-6 w-6" />
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                          Tune your snack profile
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                          Pick any dietary preferences or nutrition priorities. We use these to personalize your Home Dashboard and Better Picks filters—and you can change them anytime in Profile.
                        </p>

                        <div className="pt-1">
                          <label
                            htmlFor="onboarding-name"
                            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                          >
                            First name for your greeting
                          </label>
                          <input
                            id="onboarding-name"
                            type="text"
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            placeholder="Alex"
                            maxLength={28}
                            className="w-full max-w-xs min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
                          />
                        </div>
                      </div>

                      <div className="lg:col-span-7 space-y-3">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Select your dietary preferences ({settings.dietaryPreferences.length} selected)
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5">
                          {DIETARY_OPTIONS.map((tag) => {
                            const active = settings.dietaryPreferences.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => toggleDietaryPreference(tag)}
                                aria-pressed={active}
                                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors ${
                                  active
                                    ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                                    : 'bg-white/90 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-violet-400'
                                }`}
                              >
                                <span className="truncate">{tag}</span>
                                {active && <Check className="h-4 w-4 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation footer */}
                <div className="pt-5 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      className="y2k-gloss-btn min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={finishOnboarding}
                      className="y2k-gloss-btn min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
