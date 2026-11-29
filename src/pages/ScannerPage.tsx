import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CameraOff,
  FileImage,
  Flashlight,
  FlashlightOff,
  Loader2,
  ScanBarcode,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCTS, getProductByBarcode } from '../data/products';
import { ProductVisual } from '../components/ProductVisual';
import { SampleDataNote } from '../components/Y2KDecor';

type ScannerTab = 'barcode' | 'label' | 'manual' | 'demo';

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export const ScannerPage: React.FC = () => {
  const navigate = useNavigate();
  const { recordScan, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<ScannerTab>('barcode');
  const [cameraState, setCameraState] = useState<'idle' | 'requesting' | 'active' | 'error'>('idle');
  const [cameraError, setCameraError] = useState<string>('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [barcodeApiSupported, setBarcodeApiSupported] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [scanError, setScanError] = useState('');

  // Label capture state
  const [capturedLabelUrl, setCapturedLabelUrl] = useState<string | null>(null);
  const [labelFileName, setLabelFileName] = useState<string>('');

  // Manual search state
  const [manualQuery, setManualQuery] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setBarcodeApiSupported(typeof window !== 'undefined' && 'BarcodeDetector' in window);
  }, []);

  const stopCamera = useCallback(() => {
    if (detectIntervalRef.current) {
      window.clearInterval(detectIntervalRef.current);
      detectIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setTorchOn(false);
    setTorchSupported(false);
    setCameraState('idle');
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Stop camera cleanly if switching to manual or demo tab
  useEffect(() => {
    if (activeTab === 'manual' || activeTab === 'demo') {
      stopCamera();
    }
  }, [activeTab, stopCamera]);

  const handleDetectedBarcode = useCallback(
    (code: string) => {
      const matched = getProductByBarcode(code);
      stopCamera();
      if (matched) {
        recordScan(matched.id, 'barcode');
        showToast(`Barcode matched: ${matched.name}`, 'success');
        navigate(`/product/${matched.id}`);
      } else {
        setScanError(
          `Barcode "${code}" is not in the 12-item demonstration catalog. Try manual search or Demo Mode below.`
        );
        showToast('Barcode not in sample catalog', 'warning');
      }
    },
    [navigate, recordScan, showToast, stopCamera]
  );

  const startCamera = async () => {
    setScanError('');
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraState('error');
      setCameraError(
        'Camera access is unavailable in this browser context. Use Demo Mode, upload a label photo, or search manually.'
      );
      return;
    }

    setCameraState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraState('active');

      // Inspect flashlight/torch capability
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
        const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
        setTorchSupported(Boolean(caps?.torch));
      }

      // Attach stream to video element on next frame
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });

      // Start real BarcodeDetector loop when supported in Barcode mode
      if (activeTab === 'barcode' && window.BarcodeDetector) {
        const detector = new window.BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code'],
        });
        detectIntervalRef.current = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              handleDetectedBarcode(barcodes[0].rawValue);
            }
          } catch {
            // Ignore transient frame decode errors
          }
        }, 650);
      }
    } catch (err) {
      setCameraState('error');
      const message =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Enable camera permissions in your browser settings or use Demo Mode / Manual Search.'
          : 'Unable to open camera on this device. You can still upload a food-label photo or use Demo Mode.';
      setCameraError(message);
    }
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
      showToast(next ? 'Flashlight turned on' : 'Flashlight turned off', 'info');
    } catch {
      showToast('Flashlight control is not supported on this camera', 'warning');
    }
  };

  const runDemoScan = (productId: string, method: 'demo' | 'label' = 'demo') => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    setScanError('');
    setIsProcessing(true);
    setProcessingMessage(
      method === 'label'
        ? `Reading nutrition panel & ingredients for ${product.name}...`
        : `Locking barcode ${product.barcode}...`
    );

    window.setTimeout(() => {
      recordScan(product.id, method);
      setIsProcessing(false);
      showToast(`Decoded ${product.name}`, 'success');
      navigate(`/product/${product.id}`);
    }, 850);
  };

  const handleLabelFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setCapturedLabelUrl(objectUrl);
    setLabelFileName(file.name);
    setScanError('');
    showToast('Food label image loaded — ready for demo extraction', 'info');
  };

  const handleCaptureCameraFrame = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      setCapturedLabelUrl(canvas.toDataURL('image/jpeg', 0.88));
      setLabelFileName('camera-label-capture.jpg');
      stopCamera();
      showToast('Label frame captured', 'success');
    }
  };

  const manualResults = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.barcode.includes(q)
    );
  }, [manualQuery]);

  const handleManualBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualQuery.trim();
    if (!cleaned) return;
    const exactBarcode = getProductByBarcode(cleaned);
    if (exactBarcode) {
      recordScan(exactBarcode.id, 'manual');
      showToast(`Matched barcode ${exactBarcode.barcode}`, 'success');
      navigate(`/product/${exactBarcode.id}`);
      return;
    }
    if (manualResults.length === 1) {
      recordScan(manualResults[0].id, 'manual');
      navigate(`/product/${manualResults[0].id}`);
      return;
    }
    if (manualResults.length === 0) {
      setScanError(
        `No sample snack matched "${cleaned}". Try one of our 12 demonstration products below.`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <header className="space-y-1.5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Barcode recognition · Food-label capture · Demo fallback
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Smart Food <span className="y2k-chrome-heading">Scanner</span>
        </h1>
      </header>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Scanner mode"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80"
      >
        {(
          [
            { id: 'barcode', label: 'Barcode Scan', icon: ScanBarcode },
            { id: 'label', label: 'Label Capture', icon: Camera },
            { id: 'manual', label: 'Manual Search', icon: Search },
            { id: 'demo', label: 'Demo Mode', icon: Sparkles },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab.id);
                setScanError('');
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Loading overlay banner when decoding */}
      {isProcessing && (
        <div
          role="status"
          className="y2k-surface rounded-2xl p-5 flex items-center gap-4 border-violet-400/60"
        >
          <Loader2 className="h-6 w-6 animate-spin text-violet-600 dark:text-violet-400 shrink-0" />
          <div>
            <p className="font-display font-bold text-slate-900 dark:text-white">
              Decoding snack profile...
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{processingMessage}</p>
          </div>
        </div>
      )}

      {/* Error alert */}
      {scanError && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Not found in sample catalog</p>
            <p>{scanError}</p>
          </div>
        </div>
      )}

      {/* BARCODE & LABEL CAMERA VIEWPORT */}
      {(activeTab === 'barcode' || activeTab === 'label') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 y2k-surface rounded-3xl p-4 sm:p-5 space-y-4">
            {/* Animated Scanning Frame */}
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center">
              {cameraState === 'active' ? (
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              ) : activeTab === 'label' && capturedLabelUrl ? (
                <img
                  src={capturedLabelUrl}
                  alt="Captured nutrition label preview"
                  className="h-full w-full object-contain bg-slate-950"
                />
              ) : (
                <div className="p-6 text-center space-y-3 max-w-sm">
                  <div className="mx-auto h-14 w-14 rounded-2xl bg-violet-600/25 border border-violet-400/40 flex items-center justify-center text-violet-200">
                    {cameraState === 'error' ? (
                      <CameraOff className="h-7 w-7 text-pink-300" />
                    ) : cameraState === 'requesting' ? (
                      <Loader2 className="h-7 w-7 animate-spin text-sky-300" />
                    ) : (
                      <ScanBarcode className="h-7 w-7 text-sky-200" />
                    )}
                  </div>
                  <p className="font-display text-lg font-bold text-white">
                    {cameraState === 'requesting'
                      ? 'Requesting camera permission...'
                      : cameraState === 'error'
                      ? 'Camera Unavailable'
                      : activeTab === 'barcode'
                      ? 'Ready to Scan Barcode'
                      : 'Capture or Upload Food Label'}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {cameraState === 'error'
                      ? cameraError
                      : activeTab === 'barcode'
                      ? barcodeApiSupported
                        ? 'Your browser supports native BarcodeDetector. Tap Start Camera to scan EAN/UPC barcodes live.'
                        : 'Live camera preview is supported; native BarcodeDetector is unavailable in this browser, so you can test with Demo Scan or Manual Entry.'
                      : 'Snap a nutrition facts label with your camera or upload an image file from your device.'}
                  </p>
                </div>
              )}

              {/* Animated Y2K Corner Reticle & Laser */}
              <div className="pointer-events-none absolute inset-6 sm:inset-8">
                <div className="absolute top-0 left-0 h-7 w-7 border-t-3 border-l-3 border-sky-300 rounded-tl-xl" />
                <div className="absolute top-0 right-0 h-7 w-7 border-t-3 border-r-3 border-sky-300 rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 h-7 w-7 border-b-3 border-l-3 border-pink-400 rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 h-7 w-7 border-b-3 border-r-3 border-pink-400 rounded-br-xl" />
                {(cameraState === 'active' || isProcessing) && (
                  <div className="animate-scan-beam absolute inset-x-3 top-2 h-1 rounded-full bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_14px_rgba(244,114,182,1)]" />
                )}
              </div>
            </div>

            {/* Scanner Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {cameraState === 'active' ? (
                  <>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      Stop Camera
                    </button>
                    {activeTab === 'label' && (
                      <button
                        type="button"
                        onClick={handleCaptureCameraFrame}
                        className="y2k-gloss-btn min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <Camera className="h-4 w-4" />
                        <span>Capture Label</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={toggleTorch}
                      disabled={!torchSupported}
                      className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap ${
                        torchSupported
                          ? 'border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/50'
                          : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                      }`}
                      title={
                        torchSupported
                          ? 'Toggle camera flashlight'
                          : 'Flashlight control unavailable on this device'
                      }
                    >
                      {torchOn ? <Flashlight className="h-4 w-4" /> : <FlashlightOff className="h-4 w-4" />}
                      <span>{torchOn ? 'Flash On' : 'Flashlight'}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="y2k-gloss-btn min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Start Camera</span>
                  </button>
                )}

                {activeTab === 'label' && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLabelFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="y2k-silver-btn min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Upload className="h-4 w-4" />
                      <span>Upload Label Photo</span>
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('demo')}
                className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline whitespace-nowrap"
              >
                Switch to Demo Scan
              </button>
            </div>
          </div>

          {/* Right sidebar: Instant demo triggers or label extraction actions */}
          <div className="lg:col-span-5 y2k-surface rounded-3xl p-5 space-y-4">
            {activeTab === 'label' && capturedLabelUrl ? (
              <>
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-300">
                  <FileImage className="h-4 w-4" />
                  <span className="truncate">{labelFileName}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Demo Label Extraction Ready
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Real server OCR is offline in prototype mode. Select a sample profile below to simulate decoding your captured food label and inspect full ingredient notes.
                </p>
                <div className="space-y-2">
                  {PRODUCTS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => runDemoScan(p.id, 'label')}
                      className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-500 text-left flex items-center justify-between gap-3 transition-colors"
                    >
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {p.name}
                      </span>
                      <span className="text-xs font-semibold text-violet-700 dark:text-violet-300 shrink-0">
                        Decode
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Instant Demo Barcodes
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Testing on a laptop or without a physical package? Trigger a simulated scan from our sample catalog:
                </p>
                <div className="space-y-2">
                  {PRODUCTS.slice(0, 5).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => runDemoScan(p.id, 'demo')}
                      className="w-full min-h-[52px] px-3.5 py-2.5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 hover:border-violet-500 text-left flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {p.name}
                        </div>
                        <div className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                          {p.barcode} · {p.category}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-violet-700 dark:text-violet-300 shrink-0">
                        Scan
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MANUAL SEARCH & BARCODE LOOKUP */}
      {activeTab === 'manual' && (
        <div className="space-y-5">
          <form onSubmit={handleManualBarcodeSubmit} className="y2k-surface rounded-2xl p-4 sm:p-5 space-y-3">
            <label
              htmlFor="manual-barcode-input"
              className="block text-sm font-semibold text-slate-900 dark:text-white"
            >
              Enter barcode number or search product name
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="manual-barcode-input"
                  type="text"
                  value={manualQuery}
                  onChange={(e) => {
                    setManualQuery(e.target.value);
                    setScanError('');
                  }}
                  placeholder="e.g. 4901005510218 or Matcha or Yuzu..."
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
              </div>
              <button
                type="submit"
                className="y2k-gloss-btn min-h-[46px] px-6 rounded-xl text-sm font-semibold text-white whitespace-nowrap"
              >
                Look Up
              </button>
            </div>
          </form>

          {manualResults.length === 0 ? (
            <div className="y2k-surface rounded-2xl p-8 text-center space-y-2">
              <p className="font-display font-bold text-slate-900 dark:text-white">
                No matching products
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Try clearing your search or checking another keyword like oats, soda, chips, or yogurt.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {manualResults.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    recordScan(product.id, 'manual');
                    navigate(`/product/${product.id}`);
                  }}
                  className="y2k-surface rounded-2xl p-4 text-left flex items-center gap-3.5 hover:border-violet-400 transition-colors"
                >
                  <div className="w-18 shrink-0 rounded-xl overflow-hidden">
                    <ProductVisual product={product} aspectClass="aspect-square" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                      {product.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {product.brand} · {product.category}
                    </div>
                    <div className="font-mono-nums text-xs text-violet-700 dark:text-violet-300">
                      {product.barcode}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DEMO SCANNING MODE */}
      {activeTab === 'demo' && (
        <div className="space-y-4">
          <div className="y2k-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Interactive Demo Scanner Catalog
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Tap any of the 12 demonstration packaged snacks to trigger a simulated barcode lock-on and log it to your scan history.
              </p>
            </div>
            <span className="font-mono-nums text-xs font-semibold text-violet-700 dark:text-violet-300">
              {PRODUCTS.length} demo items
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRODUCTS.map((product) => (
              <div
                key={product.id}
                className="y2k-surface rounded-2xl overflow-hidden flex flex-col"
              >
                <ProductVisual product={product} aspectClass="aspect-[16/10]" />
                <div className="p-4 flex-1 flex flex-col gap-3">
                  <div>
                    <div className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                      EAN {product.barcode} · {product.category}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      {product.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => runDemoScan(product.id, 'demo')}
                    className="y2k-gloss-btn mt-auto min-h-[44px] w-full rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
                  >
                    <ScanBarcode className="h-4 w-4" />
                    <span>Simulate Scan</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <SampleDataNote compact />
    </div>
  );
};
