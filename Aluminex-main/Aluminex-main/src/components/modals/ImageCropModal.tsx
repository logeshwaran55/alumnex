"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Check,
  Move,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sliders
} from "lucide-react";
import { withBasePath } from "@/lib/basePath";

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  onCropComplete: (croppedDataUrl: string) => void;
  onCancel: () => void;
}

const CROP_BOX_SIZE = 300; // Interactive viewport size in px
const OUTPUT_SIZE = 400;   // Clean high-res export size in px

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  imageSrc,
  onCropComplete,
  onCancel,
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ width: 1, height: 1 });
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [cropShape, setCropShape] = useState<"circle" | "square">("circle");

  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleImageLoaded = (naturalW: number, naturalH: number, el?: HTMLImageElement) => {
    setNaturalSize({
      width: naturalW || 400,
      height: naturalH || 400,
    });
    setImgLoaded(true);
    if (el) {
      imageRef.current = el;
    }
  };

  // Reset and load image when source changes
  useEffect(() => {
    if (isOpen && imageSrc) {
      setZoom(1);
      setRotation(0);
      setPan({ x: 0, y: 0 });
      setImgLoaded(false);

      const img = new Image();
      // Only set crossOrigin for external http(s) URLs, NEVER for data: or blob:
      if (!imageSrc.startsWith("data:") && !imageSrc.startsWith("blob:")) {
        img.crossOrigin = "anonymous";
      }

      img.onload = () => {
        handleImageLoaded(img.naturalWidth, img.naturalHeight, img);
      };

      img.onerror = () => {
        // Safe fallback in case crossOrigin was blocked by browser policy
        const fallback = new Image();
        fallback.onload = () => {
          handleImageLoaded(fallback.naturalWidth, fallback.naturalHeight, fallback);
        };
        fallback.src = imageSrc;
      };

      img.src = imageSrc;

      // In case the image was already cached or synchronous
      if (img.complete && img.naturalWidth > 0) {
        handleImageLoaded(img.naturalWidth, img.naturalHeight, img);
      }
    }
  }, [isOpen, imageSrc]);

  // Base scale to cover crop box at 1x zoom
  const baseScale = Math.max(
    CROP_BOX_SIZE / (naturalSize.width || 1),
    CROP_BOX_SIZE / (naturalSize.height || 1)
  );

  // Generate cropped base64 with exact 1-to-1 canvas math
  const generateCroppedImage = useCallback((): string => {
    if (!imageRef.current) return "";
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const R = OUTPUT_SIZE / CROP_BOX_SIZE;

      ctx.save();
      // 1. Move to canvas center
      ctx.translate(OUTPUT_SIZE / 2, OUTPUT_SIZE / 2);
      // 2. Apply user pan (scaled from UI pixels to output canvas pixels)
      ctx.translate(pan.x * R, pan.y * R);
      // 3. Apply rotation around image center
      ctx.rotate((rotation * Math.PI) / 180);
      // 4. Draw image centered
      const drawW = naturalSize.width * baseScale * zoom * R;
      const drawH = naturalSize.height * baseScale * zoom * R;
      ctx.drawImage(imageRef.current, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      return canvas.toDataURL("image/jpeg", 0.94);
    } catch (err) {
      console.warn("Canvas export fallback:", err);
      return imageSrc;
    }
  }, [baseScale, imageSrc, naturalSize, pan.x, pan.y, rotation, zoom]);

  // Update live preview thumbnail in real time
  useEffect(() => {
    if (imgLoaded && isOpen) {
      const timer = setTimeout(() => {
        const url = generateCroppedImage();
        if (url) setPreviewUrl(url);
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [imgLoaded, isOpen, zoom, rotation, pan, generateCroppedImage]);

  // Pointer drag logic with window listeners for rock-solid tracking
  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...pan };
  };

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      const deltaX = e.clientX - dragStartRef.current.x;
      const deltaY = e.clientY - dragStartRef.current.y;
      setPan({
        x: panStartRef.current.x + deltaX,
        y: panStartRef.current.y + deltaY,
      });
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isDragging]);

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomStep = 0.08;
    if (e.deltaY < 0) {
      setZoom((z) => Math.min(3, +(z + zoomStep).toFixed(2)));
    } else {
      setZoom((z) => Math.max(1, +(z - zoomStep).toFixed(2)));
    }
  };

  // Nudge direction buttons (15px step)
  const nudge = (dx: number, dy: number) => {
    setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
  };

  const handleApply = () => {
    const cropped = generateCroppedImage();
    if (cropped) {
      onCropComplete(cropped);
    } else if (imageSrc) {
      onCropComplete(imageSrc);
    }
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
            onClick={onCancel}
          />

        {/* Centering Wrapper */}
        <div className="min-h-full flex items-center justify-center p-3 sm:p-6 text-center">
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl my-auto mx-auto bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 text-left"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#202938] via-[#202938] to-[#202938] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/20 text-[#14213D]">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold font-sans text-white flex items-center gap-2">
                    Adjust & Crop Profile Photo
                  </h3>
                  <p className="text-xs text-emerald-100/90 font-sans">
                    Drag photo to position • Zoom & Rotate to frame your face
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Interactive Workspace */}
            <div className="p-6 space-y-5">
              
              {/* Center Canvas / Preview Grid */}
              <div className="flex flex-col md:flex-row items-center gap-6 justify-center">
                
                {/* 1. Interactive Drag Viewport */}
                <div className="flex flex-col items-center">
                  <div
                    className="relative rounded-2xl overflow-hidden bg-slate-950 select-none touch-none cursor-grab active:cursor-grabbing border-2 border-emerald-500/60 shadow-xl"
                    style={{ width: CROP_BOX_SIZE, height: CROP_BOX_SIZE }}
                    onPointerDown={handlePointerDown}
                    onWheel={handleWheel}
                  >
                    {/* Loading State Spinner */}
                    {!imgLoaded && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-2 p-4 text-center">
                        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-semibold text-slate-300">Loading photo...</span>
                      </div>
                    )}

                    {/* The Scaled & Positioned Image */}
                    {imageSrc && (
                      <div
                        className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-200 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                        style={{
                          transform: `translate(${pan.x}px, ${pan.y}px)`,
                          willChange: "transform",
                        }}
                      >
                        <img
                          src={withBasePath(imageSrc)}
                          alt="Crop target"
                          draggable={false}
                          onLoad={(e) => {
                            const t = e.currentTarget;
                            if (t.naturalWidth > 0) {
                              handleImageLoaded(t.naturalWidth, t.naturalHeight, t);
                            }
                          }}
                          style={{
                            width: naturalSize.width * baseScale * zoom,
                            height: naturalSize.height * baseScale * zoom,
                            transform: `rotate(${rotation}deg)`,
                            transformOrigin: "center center",
                            maxWidth: "none",
                            maxHeight: "none",
                          }}
                          className="select-none pointer-events-none"
                        />
                      </div>
                    )}

                    {/* Visual Crop Overlay (Circle or Square) */}
                    <div className="absolute inset-0 pointer-events-none">
                      {cropShape === "circle" ? (
                        <>
                          <div className="absolute inset-0 rounded-full border-2 border-emerald-400/90 shadow-[0_0_0_9999px_rgba(15,23,42,0.72)]" />
                          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-white/25 border-dashed" />
                          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l border-white/25 border-dashed" />
                        </>
                      ) : (
                        <>
                          <div className="absolute inset-3 border-2 border-emerald-400/90 rounded-xl shadow-[0_0_0_9999px_rgba(15,23,42,0.72)]" />
                          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 border-t border-white/25 border-dashed" />
                          <div className="absolute inset-y-3 left-1/2 -translate-x-1/2 border-l border-white/25 border-dashed" />
                        </>
                      )}
                    </div>

                    {/* Drag Helper Tooltip */}
                    <div className="absolute bottom-2 inset-x-2 flex items-center justify-center pointer-events-none">
                      <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-semibold flex items-center gap-1.5 border border-white/10 shadow-sm">
                        <Move className="w-3 h-3 text-emerald-400" />
                        Drag with mouse / touch
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] text-slate-500 mt-2 font-medium">
                    Scroll mouse wheel to zoom in & out
                  </span>
                </div>

                {/* 2. Side Panel: Nudge Controls & Live Avatar Preview */}
                <div className="flex flex-col items-center gap-4">
                  {/* Live Avatar Preview */}
                  <div className="flex flex-col items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] font-bold font-sans text-slate-700 mb-2">
                      Live Result Preview
                    </span>
                    <div className="w-24 h-24 rounded-full border-3 border-emerald-500 overflow-hidden shadow-md bg-slate-200 relative shrink-0">
                      {previewUrl ? (
                        <img
                          src={withBasePath(previewUrl)}
                          alt="Avatar live preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 font-bold">
                          Loading...
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-[#14213D] font-bold mt-1.5 bg-emerald-50 px-2 py-0.5 rounded-md border border-[#CBD5E1]">
                      400 × 400 HD
                    </span>
                  </div>

                  {/* Direction Nudge Pad for Precision Alignment */}
                  <div className="flex flex-col items-center bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 mb-1 font-tech">
                      NUDGE POSITION
                    </span>
                    <button
                      type="button"
                      onClick={() => nudge(0, 15)}
                      className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                      title="Nudge Up"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-2 my-1">
                      <button
                        type="button"
                        onClick={() => nudge(15, 0)}
                        className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        title="Nudge Left"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-2 py-1 text-[10px] font-bold rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        title="Reset Position"
                      >
                        Center
                      </button>
                      <button
                        type="button"
                        onClick={() => nudge(-15, 0)}
                        className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        title="Nudge Right"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => nudge(0, -15)}
                      className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                      title="Nudge Down"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              </div>

              {/* Adjust Controls Toolbar */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {/* Zoom Slider */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#14213D] hover:border-emerald-400 transition-colors cursor-pointer shadow-2xs"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>

                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1 font-sans">
                      <span>Zoom / Scale Photo</span>
                      <span className="font-tech text-[#14213D] font-bold bg-[#F7F9FC] px-2 py-0.5 rounded">
                        {Math.round(zoom * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#14213D]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, +(z + 0.15).toFixed(2)))}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#14213D] hover:border-emerald-400 transition-colors cursor-pointer shadow-2xs"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                {/* Rotation, Shape, & Reset Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                      <span>Rotate Left</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-slate-500" />
                      <span>Rotate Right</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCropShape((s) => (s === "circle" ? "square" : "circle"))}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer shadow-2xs"
                    >
                      Shape: {cropShape === "circle" ? "Circle" : "Square"}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                      <span>Reset All</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl text-xs font-bold font-sans text-slate-600 hover:bg-slate-200 border border-slate-300 cursor-pointer transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleApply}
                className="px-6 py-2.5 rounded-xl text-xs font-bold font-sans text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-950/20 flex items-center gap-2 cursor-pointer transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Crop & Save Profile Photo</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
      )}
    </AnimatePresence>
  );
};
