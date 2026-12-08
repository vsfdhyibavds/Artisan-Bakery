import { useEffect, useRef, useState } from 'react';
import { X, RotateCw, Check } from 'lucide-react';

const FRAME = 320; // on-screen crop frame size in px
const OUTPUT = 512; // exported image size in px

interface AvatarCropModalProps {
  file: File;
  onCancel: () => void;
  onConfirm: (blob: Blob) => void;
}

export default function AvatarCropModal({ file, onCancel, onConfirm }: AvatarCropModalProps) {
  const [imgUrl] = useState(() => URL.createObjectURL(file));
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStart = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    return () => URL.revokeObjectURL(imgUrl);
  }, [imgUrl]);

  const baseScale = dims.w && dims.h ? Math.max(FRAME / dims.w, FRAME / dims.h) : 1;
  const maxOffset = Math.max(0, (dims.w * baseScale * zoom - FRAME) / 2);

  const clamp = (x: number, y: number) => ({
    x: Math.min(maxOffset, Math.max(-maxOffset, x)),
    y: Math.min(maxOffset, Math.max(-maxOffset, y)),
  });

  const handleZoom = (value: number) => {
    const next = Math.min(3, Math.max(1, value));
    setZoom(next);
    setOffset(prev => {
      const max = Math.max(0, (dims.w * baseScale * next - FRAME) / 2);
      return {
        x: Math.min(max, Math.max(-max, prev.x)),
        y: Math.min(max, Math.max(-max, prev.y)),
      };
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const { px, py, ox, oy } = dragStart.current;
    setOffset(clamp(ox + e.clientX - px, oy + e.clientY - py));
  };

  const handlePointerUp = () => {
    dragStart.current = null;
    setIsDragging(false);
  };

  const handleConfirm = () => {
    const img = imgRef.current;
    if (!img || !dims.w || !dims.h) return;

    const k = baseScale * zoom; // displayed-to-natural ratio
    const sw = FRAME / k; // visible region in natural pixels (square)
    const sx = dims.w / 2 + offset.x / k - sw / 2;
    const sy = dims.h / 2 + offset.y / k - sw / 2;

    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT;
    canvas.height = OUTPUT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(
      img,
      Math.max(0, Math.min(dims.w - sw, sx)),
      Math.max(0, Math.min(dims.h - sw, sy)),
      sw,
      sw,
      0,
      0,
      OUTPUT,
      OUTPUT
    );
    canvas.toBlob(blob => blob && onConfirm(blob), 'image/jpeg', 0.9);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={onCancel}>
      <div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 w-full max-w-sm"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Frame Your Picture</h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel"
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className={`relative mx-auto rounded-full overflow-hidden border-4 border-primary-600 bg-gray-100 dark:bg-gray-700 touch-none select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ width: FRAME, height: FRAME, maxWidth: '100%' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <img
            ref={imgRef}
            src={imgUrl}
            alt="Crop preview"
            draggable={false}
            className="block"
            style={{
              width: ready ? `${dims.w * baseScale}px` : 'auto',
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
              transformOrigin: 'center',
              visibility: ready ? 'visible' : 'hidden',
            }}
            onLoad={e => {
              const img = e.currentTarget;
              imgRef.current = img;
              setDims({ w: img.naturalWidth, h: img.naturalHeight });
              setReady(true);
            }}
          />
        </div>
        {!ready && <p className="text-center text-sm text-gray-500 mt-4">Loading image…</p>}

        <div className="flex items-center gap-3 mt-6">
          <RotateCw className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={e => handleZoom(Number(e.target.value))}
            className="w-full accent-primary-600"
            aria-label="Zoom"
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
          Drag to reposition, use the slider to zoom
        </p>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!ready}
            className="flex-1 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
          >
            <Check className="w-4 h-4" />
            Use This Photo
          </button>
        </div>
      </div>
    </div>
  );
}
