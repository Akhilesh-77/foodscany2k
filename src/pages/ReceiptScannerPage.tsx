import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ReceiptText,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_RECEIPTS, getPerServingNutrition, getProductById } from '../data/products';
import type { DemoReceipt, ReceiptLineItem } from '../types';
import { SampleDataNote } from '../components/Y2KDecor';

export const ReceiptScannerPage: React.FC = () => {
  const { recordScan, showToast } = useApp();

  const [selectedDemoId, setSelectedDemoId] = useState<string>(DEMO_RECEIPTS[0].id);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const [ocrStatus, setOcrStatus] = useState<'idle' | 'processing' | 'done'>('done');
  const [ocrProgress, setOcrProgress] = useState(100);
  const [ocrStage, setOcrStage] = useState('Demo receipt loaded');
  const [activeReceiptMeta, setActiveReceiptMeta] = useState<{
    storeName: string;
    storeLocation: string;
    dateLabel: string;
    isDemo: boolean;
  }>({
    storeName: DEMO_RECEIPTS[0].storeName,
    storeLocation: DEMO_RECEIPTS[0].storeLocation,
    dateLabel: DEMO_RECEIPTS[0].dateLabel,
    isDemo: true,
  });
  const [items, setItems] = useState<ReceiptLineItem[]>(DEMO_RECEIPTS[0].items);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const runSimulatedOCR = (receipt: DemoReceipt, customSourceName?: string) => {
    setOcrStatus('processing');
    setOcrProgress(18);
    setOcrStage('Enhancing receipt contrast & aligning lines...');

    window.setTimeout(() => {
      setOcrProgress(54);
      setOcrStage('Extracting item names and shelf prices...');
    }, 380);

    window.setTimeout(() => {
      setOcrProgress(86);
      setOcrStage('Matching items to sample nutrition catalog...');
    }, 800);

    window.setTimeout(() => {
      setOcrProgress(100);
      setOcrStage(
        customSourceName
          ? `Demo OCR completed using "${customSourceName}"`
          : `Demo OCR completed for ${receipt.storeName}`
      );
      setActiveReceiptMeta({
        storeName: customSourceName ? `${receipt.storeName} (Demo OCR Match)` : receipt.storeName,
        storeLocation: customSourceName
          ? `Uploaded image: ${customSourceName} · Demo OCR Fallback`
          : receipt.storeLocation,
        dateLabel: receipt.dateLabel,
        isDemo: true,
      });
      setItems(receipt.items.map((item) => ({ ...item })));
      setOcrStatus('done');
      showToast(`Extracted ${receipt.items.length} receipt items`, 'success');
    }, 1200);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPreviewUrl(url);
    setUploadedFileName(file.name);
    const chosenDemo = DEMO_RECEIPTS.find((r) => r.id === selectedDemoId) ?? DEMO_RECEIPTS[0];
    runSimulatedOCR(chosenDemo, file.name);
  };

  const handleStartCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera capture is unavailable here. Upload a receipt image or use Demo Receipt Mode below.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        'Camera permission denied or unavailable. Upload an image or pick a demo receipt instead.'
      );
    }
  };

  const handleCaptureReceipt = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      setUploadedPreviewUrl(canvas.toDataURL('image/jpeg', 0.85));
      setUploadedFileName('camera-receipt-capture.jpg');
    }
    stopCamera();
    const chosenDemo = DEMO_RECEIPTS.find((r) => r.id === selectedDemoId) ?? DEMO_RECEIPTS[0];
    runSimulatedOCR(chosenDemo, 'camera-receipt-capture.jpg');
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Removed item from receipt summary', 'info');
  };

  const logAllToHistory = () => {
    let logged = 0;
    items.forEach((item) => {
      if (item.matchedProductId) {
        recordScan(item.matchedProductId, 'receipt');
        logged += 1;
      }
    });
    if (logged > 0) {
      showToast(`Logged ${logged} matched items to Scan History`, 'success');
    }
  };

  // Compute Shopping Nutrition Summary
  const summary = useMemo(() => {
    let totalSpend = 0;
    let totalUnits = 0;
    let totalCalories = 0;
    let totalSugarServing = 0;
    let totalSaltServing = 0;
    let totalProteinServing = 0;
    const categoryCounts: Record<string, number> = {};

    items.forEach((line) => {
      totalSpend += line.price * line.quantity;
      totalUnits += line.quantity;
      const product = line.matchedProductId ? getProductById(line.matchedProductId) : undefined;
      if (product) {
        const serving = getPerServingNutrition(product);
        totalCalories += serving.calories * line.quantity;
        totalSugarServing += serving.sugar * line.quantity;
        totalSaltServing += serving.salt * line.quantity;
        totalProteinServing += serving.protein * line.quantity;
        categoryCounts[product.category] = (categoryCounts[product.category] || 0) + line.quantity;
      }
    });

    const categories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

    return {
      totalSpend,
      totalUnits,
      totalCalories: Math.round(totalCalories),
      totalSugarServing: Math.round(totalSugarServing * 10) / 10,
      totalSaltServing: Math.round(totalSaltServing * 100) / 100,
      totalProteinServing: Math.round(totalProteinServing * 10) / 10,
      categories,
    };
  }, [items]);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Receipt upload · Camera capture · Clearly labelled Demo OCR mode
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Receipt <span className="y2k-chrome-heading">Scanner</span>
        </h1>
      </header>

      {/* Capture / Upload & Demo Selector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 y2k-surface rounded-3xl p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Scan or Upload Receipt
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Capture a grocery receipt with your camera or upload a photo. Because live server OCR is offline in prototype mode, uploads trigger our Demo OCR parser.
            </p>
          </div>

          {isCameraOpen ? (
            <div className="space-y-3">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950">
                <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCaptureReceipt}
                  className="y2k-gloss-btn flex-1 min-h-[44px] rounded-xl text-sm font-semibold text-white"
                >
                  Capture &amp; Analyze
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="y2k-gloss-btn flex-1 min-h-[46px] px-4 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Receipt</span>
              </button>
              <button
                type="button"
                onClick={handleStartCamera}
                className="y2k-silver-btn flex-1 min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Camera className="h-4 w-4" />
                <span>Use Camera</span>
              </button>
            </div>
          )}

          {cameraError && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 p-3 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
              <CameraOff className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
          )}

          {uploadedPreviewUrl && (
            <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="truncate">Loaded: {uploadedFileName}</span>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedPreviewUrl(null);
                    setUploadedFileName('');
                  }}
                  className="text-violet-700 dark:text-violet-300 font-semibold hover:underline"
                >
                  Clear
                </button>
              </div>
              <img
                src={uploadedPreviewUrl}
                alt="Uploaded receipt preview"
                className="w-full max-h-44 object-contain rounded-xl bg-slate-950/90"
              />
            </div>
          )}

          {/* Clearly Labelled Demo Receipt Mode */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Demo Receipt Mode
              </h3>
              <span className="text-xs text-violet-700 dark:text-violet-300 font-semibold">
                Simulated OCR
              </span>
            </div>
            <div className="space-y-2">
              {DEMO_RECEIPTS.map((receipt) => {
                const active = selectedDemoId === receipt.id && ocrStatus !== 'processing';
                return (
                  <button
                    key={receipt.id}
                    type="button"
                    onClick={() => {
                      setSelectedDemoId(receipt.id);
                      setUploadedPreviewUrl(null);
                      runSimulatedOCR(receipt);
                    }}
                    className={`w-full min-h-[54px] p-3 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-violet-50 dark:bg-violet-950/50 border-violet-400 dark:border-violet-600'
                        : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 hover:border-violet-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {receipt.title}
                      </span>
                      <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                        {receipt.items.length} items
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {receipt.storeName} · {receipt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: OCR Output + Extracted Items + Shopping Nutrition Summary */}
        <div className="lg:col-span-7 space-y-5">
          {/* OCR Processing Status Bar */}
          {ocrStatus === 'processing' && (
            <div
              role="status"
              className="y2k-surface rounded-3xl p-6 space-y-3 border-violet-400/70"
            >
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-violet-600 dark:text-violet-400" />
                <span className="font-display font-bold text-slate-900 dark:text-white">
                  Running Receipt OCR...
                </span>
                <span className="ml-auto font-mono-nums text-xs font-semibold text-violet-700 dark:text-violet-300">
                  {ocrProgress}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 via-pink-500 to-sky-400 transition-all duration-300"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{ocrStage}</p>
            </div>
          )}

          {/* Extracted Receipt Card */}
          <div className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-dashed border-slate-300 dark:border-slate-700">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs text-violet-700 dark:text-violet-300 font-semibold">
                  <ReceiptText className="h-4 w-4" />
                  <span>{activeReceiptMeta.isDemo ? 'Demo Receipt OCR Output' : 'Extracted Receipt'}</span>
                </div>
                <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                  {activeReceiptMeta.storeName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeReceiptMeta.storeLocation} · {activeReceiptMeta.dateLabel}
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 dark:text-slate-400">Basket Total</div>
                <div className="font-mono-nums text-2xl font-extrabold text-slate-900 dark:text-white">
                  ${summary.totalSpend.toFixed(2)}
                </div>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="font-display font-bold text-slate-900 dark:text-white">
                  Receipt basket is empty
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Select a Demo Receipt on the left or upload another image to re-run extraction.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-slate-700/70">
                {items.map((item) => {
                  const matched = item.matchedProductId
                    ? getProductById(item.matchedProductId)
                    : undefined;
                  return (
                    <li
                      key={item.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-mono-nums text-[11px] text-slate-400 dark:text-slate-500">
                          OCR: {item.rawText}
                        </div>
                        {matched ? (
                          <Link
                            to={`/product/${matched.id}`}
                            className="font-display text-sm font-bold text-slate-900 dark:text-white hover:text-violet-700 dark:hover:text-violet-300 block"
                          >
                            {item.name}
                          </Link>
                        ) : (
                          <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {item.name}
                          </div>
                        )}
                        {matched && (
                          <div className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                            {matched.nutritionPer100.sugar}g sugar · {matched.nutritionPer100.salt}g
                            salt / 100{matched.servingUnit}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="h-9 w-9 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-violet-600"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono-nums w-7 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="h-9 w-9 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-violet-600"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="font-mono-nums text-sm font-bold text-slate-900 dark:text-white w-16 text-right">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {items.length > 0 && (
              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={logAllToHistory}
                  className="y2k-silver-btn min-h-[42px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  <span>Log Items to Scan History</span>
                </button>
                <Link
                  to="/better-picks"
                  className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline inline-flex items-center gap-1"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Explore Lower-Sugar Swaps</span>
                </Link>
              </div>
            )}
          </div>

          {/* Shopping Nutrition Summary */}
          <div className="y2k-surface rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Shopping Nutrition Summary
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Combined per-serving totals across {summary.totalUnits} basket item
                {summary.totalUnits === 1 ? '' : 's'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Total Calories</div>
                <div className="font-mono-nums text-xl font-bold text-slate-900 dark:text-white">
                  {summary.totalCalories}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">kcal</div>
              </div>
              <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Total Sugar</div>
                <div className="font-mono-nums text-xl font-bold text-pink-600 dark:text-pink-400">
                  {summary.totalSugarServing}g
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">per serving sum</div>
              </div>
              <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Total Salt</div>
                <div className="font-mono-nums text-xl font-bold text-sky-700 dark:text-sky-300">
                  {summary.totalSaltServing}g
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">per serving sum</div>
              </div>
              <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Total Protein</div>
                <div className="font-mono-nums text-xl font-bold text-violet-700 dark:text-violet-300">
                  {summary.totalProteinServing}g
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">per serving sum</div>
              </div>
            </div>

            {summary.categories.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Basket Category Breakdown
                </div>
                <div className="space-y-2">
                  {summary.categories.map(([cat, count]) => {
                    const pct = Math.round((count / Math.max(1, summary.totalUnits)) * 100);
                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-200">{cat}</span>
                          <span className="font-mono-nums text-slate-500 dark:text-slate-400">
                            {count} item{count === 1 ? '' : 's'} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-sky-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <SampleDataNote compact />
    </div>
  );
};
