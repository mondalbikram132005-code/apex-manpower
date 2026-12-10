import React, { useRef, useEffect, useState, useCallback } from 'react';
import SignaturePad from 'signature_pad';
import { RotateCcw, Eye, Check, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

interface SignaturePadComponentProps {
  onSignatureCaptured: (dataUrl: string) => void;
  initialSignature?: string;
  disabled?: boolean;
}

export const SignatureCanvas: React.FC<SignaturePadComponentProps> = ({
  onSignatureCaptured,
  initialSignature,
  disabled = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const padRef = useRef<SignaturePad | null>(null);
  
  // Keep the latest callback in a ref to avoid re-initializing SignaturePad on every parent re-render!
  const onSignatureCapturedRef = useRef(onSignatureCaptured);
  useEffect(() => {
    onSignatureCapturedRef.current = onSignatureCaptured;
  }, [onSignatureCaptured]);

  const [isEmpty, setIsEmpty] = useState(!initialSignature);
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(initialSignature || null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(!!initialSignature);

  // Initialize SignaturePad once and handle resize without destroying drawn signature
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const setupCanvas = () => {
      const container = containerRef.current;
      const rect = container ? container.getBoundingClientRect() : canvas.getBoundingClientRect();
      const width = Math.max(rect.width || 0, 320);
      const height = Math.max(rect.height || 0, 180);

      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      
      // Preserve existing stroke data if canvas was already initialized
      const existingData = padRef.current ? padRef.current.toData() : null;

      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(ratio, ratio);
      }

      if (!padRef.current) {
        const pad = new SignaturePad(canvas, {
          minWidth: 1.5,
          maxWidth: 4.0,
          penColor: '#0f172a', // Deep corporate navy ink
          backgroundColor: 'rgba(255, 255, 255, 0)',
          throttle: 16,
        });

        const syncSignature = () => {
          if (!pad.isEmpty()) {
            const data = pad.toDataURL('image/png');
            setIsEmpty(false);
            setCapturedDataUrl(data);
            setIsConfirmed(true);
            setValidationError(null);
            onSignatureCapturedRef.current(data);
          } else {
            setIsEmpty(true);
            setCapturedDataUrl(null);
            setIsConfirmed(false);
            onSignatureCapturedRef.current('');
          }
        };

        pad.addEventListener('endStroke', syncSignature);
        padRef.current = pad;

        // If there was an initial signature, load it
        if (initialSignature) {
          pad.fromDataURL(initialSignature).catch(() => {});
          setIsEmpty(false);
          setCapturedDataUrl(initialSignature);
          setIsConfirmed(true);
        }
      } else if (existingData && existingData.length > 0) {
        padRef.current.fromData(existingData);
      }
    };

    // Delay slightly to ensure DOM layout has rendered the step container
    const timer = setTimeout(setupCanvas, 50);

    const handleWindowResize = () => {
      if (canvas && padRef.current) {
        const existingData = padRef.current.toData();
        const container = containerRef.current;
        const rect = container ? container.getBoundingClientRect() : canvas.getBoundingClientRect();
        const width = Math.max(rect.width || 0, 320);
        const height = Math.max(rect.height || 0, 180);
        const ratio = Math.max(window.devicePixelRatio || 1, 1);

        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const ctx = canvas.getContext('2d');
        if (ctx) ctx.scale(ratio, ratio);

        if (existingData && existingData.length > 0) {
          padRef.current.fromData(existingData);
        }
      }
    };

    window.addEventListener('resize', handleWindowResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleWindowResize);
      if (padRef.current) {
        padRef.current.off();
      }
    };
  }, []); // Run ONCE on mount!

  const handleClear = useCallback(() => {
    if (padRef.current) {
      padRef.current.clear();
      setIsEmpty(true);
      setCapturedDataUrl(null);
      setIsConfirmed(false);
      setValidationError(null);
      onSignatureCapturedRef.current('');
    }
  }, []);

  const handleCaptureManual = useCallback(() => {
    if (padRef.current) {
      if (padRef.current.isEmpty()) {
        setValidationError('Please draw your handwritten signature on the canvas first.');
        return;
      }
      const data = padRef.current.toDataURL('image/png');
      setIsEmpty(false);
      setCapturedDataUrl(data);
      setIsConfirmed(true);
      setValidationError(null);
      onSignatureCapturedRef.current(data);
    }
  }, []);

  const handleConfirmPreview = useCallback(() => {
    if (padRef.current && padRef.current.isEmpty() && !capturedDataUrl) {
      setValidationError('Please draw your handwritten signature before previewing.');
      return;
    }
    if (padRef.current && !padRef.current.isEmpty()) {
      const data = padRef.current.toDataURL('image/png');
      setCapturedDataUrl(data);
      setIsConfirmed(true);
      onSignatureCapturedRef.current(data);
    }
    setShowPreviewModal(true);
  }, [capturedDataUrl]);

  return (
    <div className="w-full select-none">
      <div className="relative border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50/70 p-3 sm:p-5 hover:border-slate-400 transition-colors">
        {/* Header bar */}
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isConfirmed ? 'bg-emerald-500' : 'bg-blue-600 animate-pulse'
              }`}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Handwritten Digital Signature Pad
            </span>
          </div>
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Draw with Finger, Touchscreen Stylus, Trackpad, or Mouse
          </span>
        </div>

        {/* Canvas container */}
        <div
          ref={containerRef}
          className="relative w-full h-48 sm:h-56 bg-white rounded-xl shadow-inner border border-slate-200 overflow-hidden"
          style={{ touchAction: 'none' }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full block cursor-crosshair touch-none select-none"
            style={{ touchAction: 'none' }}
          />

          {/* Watermark Guidelines */}
          <div className="absolute inset-x-8 bottom-8 border-b-2 border-dashed border-slate-300 pointer-events-none flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>Sign Above This Line</span>
            <span>&times; ________________________</span>
          </div>

          {isEmpty && !capturedDataUrl && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-400">
              <Sparkles className="w-7 h-7 mb-1.5 text-blue-400/80" />
              <p className="text-sm font-semibold text-slate-600">Draw your handwritten signature here</p>
              <p className="text-xs text-slate-400 mt-0.5">Use your finger on touchscreens or drag your mouse</p>
            </div>
          )}
        </div>

        {/* Validation error */}
        {validationError && (
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Action Toolbar */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled || (isEmpty && !capturedDataUrl)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl shadow-2xs hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Signature</span>
            </button>

            <button
              type="button"
              onClick={handleCaptureManual}
              disabled={disabled}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs focus:outline-hidden transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Adopt / Confirm Signature</span>
            </button>

            <button
              type="button"
              onClick={handleConfirmPreview}
              disabled={disabled || (isEmpty && !capturedDataUrl)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl shadow-2xs hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>

          <div>
            {capturedDataUrl ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 shadow-2xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Signature Ready for Submission</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-slate-400">
                Please draw above and click Confirm
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Signature Preview Modal */}
      {showPreviewModal && capturedDataUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Captured Digital Signature</h3>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xl leading-none p-1"
              >
                &times;
              </button>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 mb-3">
                This exact signature is sealed into your application snapshot:
              </p>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-center min-h-36">
                <img
                  src={capturedDataUrl}
                  alt="Captured handwritten signature preview"
                  className="max-h-28 object-contain filter drop-shadow-xs"
                />
              </div>
              <div className="mt-4 p-3.5 bg-blue-50/80 rounded-xl border border-blue-100 text-[11px] text-blue-900 leading-relaxed">
                By submitting this application, you certify that this signature is your authentic handwritten execution and is legally binding.
              </div>
            </div>
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
