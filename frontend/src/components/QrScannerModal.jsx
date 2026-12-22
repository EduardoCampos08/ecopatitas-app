import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, Upload, AlertCircle } from 'lucide-react';

const READER_ID = 'ecopatitas-qr-reader';

function normalizeCode(rawText) {
  return String(rawText || '')
    .trim()
    .replace(/^ecopatitas:/i, '')
    .toUpperCase();
}

export default function QrScannerModal({ isOpen, onClose, onScan }) {
  const scannerRef = useRef(null);
  const scannedRef = useRef(false);
  const onScanRef = useRef(onScan);
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const stopScanner = async () => {
    const instance = scannerRef.current;
    if (!instance) return;
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      instance.clear();
    } catch {
      // el escáner ya estaba detenido
    }
    setCameraReady(false);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    let cancelled = false;
    scannedRef.current = false;
    setError('');
    setCameraReady(false);

    const startCamera = async () => {
      try {
        const instance = new Html5Qrcode(READER_ID);
        scannerRef.current = instance;

        await instance.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          async (decodedText) => {
            if (scannedRef.current || cancelled) return;
            scannedRef.current = true;
            await stopScanner();
            onScanRef.current(normalizeCode(decodedText));
          },
          () => {}
        );

        if (cancelled) {
          await stopScanner();
        } else {
          setCameraReady(true);
        }
      } catch {
        if (!cancelled) {
          setError(
            'No se pudo abrir la cámara. Revisa permisos del navegador o usa "Subir captura del QR".'
          );
        }
      }
    };

    const timer = setTimeout(startCamera, 100);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stopScanner();
    };
  }, [isOpen]);

  const handleFileScan = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');

    try {
      await stopScanner();
      const instance = new Html5Qrcode(READER_ID);
      scannerRef.current = instance;
      const decodedText = await instance.scanFile(file, false);
      scannedRef.current = true;
      onScanRef.current(normalizeCode(decodedText));
    } catch {
      setError('No detectamos un código QR válido en esa imagen.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          aria-label="Cerrar escáner"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 pr-8">
          <div className="w-10 h-10 rounded-2xl bg-eco-100 text-eco-700 flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-stone-900">Escanear QR del cliente</h3>
            <p className="text-xs text-stone-500">Apunta al QR de su tarjeta digital</p>
          </div>
        </div>

        <div className="relative rounded-2xl overflow-hidden bg-stone-900 min-h-[260px] flex items-center justify-center">
          <div id={READER_ID} className="w-full" />
          {!cameraReady && !error && (
            <div className="absolute inset-0 flex items-center justify-center text-white/80 text-xs font-semibold">
              Iniciando cámara...
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileScan}
          className="hidden"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
          >
            <Upload className="w-4 h-4" />
            Subir captura del QR
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold hover:bg-stone-50"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
