"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Annotation from "react-image-annotation";
// @ts-ignore
import { ReactPhotoEditor } from "react-photo-editor";
import { Stage, Layer, Line } from "react-konva";
import {
  Square,
  Circle,
  MousePointer2,
  Trash2,
  Info,
  ImagePlus,
  Pencil,
  Eraser,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ─────────────────── Types ─────────────────── */

export interface IGeometry {
  type: "RECTANGLE" | "POINT" | "OVAL" | "POLYGON";
  x: number;
  y: number;
  width?: number;
  height?: number;
  points?: { x: number; y: number }[];
}

export interface IAnnotation {
  geometry: IGeometry;
  data: {
    text?: string;
    id?: string | number;
    [key: string]: any;
  };
}

interface KonvaLine {
  id: string;
  tool: "draw" | "erase";
  points: number[];
  color: string;
  strokeWidth: number;
}

interface ImageAnnotationProps {
  url: string;
  initialAnnotations?: IAnnotation[];
  onAdd?: (annotation: IAnnotation, allAnnotations: IAnnotation[]) => void;
  onDelete?: (id: string | number, allAnnotations: IAnnotation[]) => void;
  onSave?: (output: any) => void;
  className?: string;
  readOnly?: boolean;
}

/* ─────────────────── Component ─────────────────── */

type ActiveTool = IGeometry["type"] | "draw" | "erase";

const ImageAnnotation: React.FC<ImageAnnotationProps> = ({
  url,
  initialAnnotations = [],
  onAdd,
  onDelete,
  onSave,
  className = "",
  readOnly = false,
}) => {
  /* ── Annotation state ── */
  const [annotations, setAnnotations] =
    useState<IAnnotation[]>(initialAnnotations);
  const [annotation, setAnnotation] = useState<Partial<IAnnotation>>({});
  const [activeTool, setActiveTool] = useState<ActiveTool>("RECTANGLE");

  /* ── Photo editor state ── */
  const [currentFile, setCurrentFile] = useState<File | undefined>();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [displayUrl, setDisplayUrl] = useState<string>(url);

  /* ── Konva drawing state ── */
  const [lines, setLines] = useState<KonvaLine[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawColor, setDrawColor] = useState<string>("#3b82f6");
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);

  /* ── Resize observer for Konva Stage ── */
  useEffect(() => {
    const el = canvasContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setCanvasSize({ width: el.offsetWidth, height: el.offsetHeight });
    });
    ro.observe(el);
    setCanvasSize({ width: el.offsetWidth, height: el.offsetHeight });
    return () => ro.disconnect();
  }, []);

  /* ── Fetch image as File for react-photo-editor ── */
  useEffect(() => {
    async function loadFile() {
      try {
        const resp = await fetch(url);
        const blob = await resp.blob();
        setCurrentFile(new File([blob], "image.jpg", { type: blob.type }));
      } catch (err) {
        console.error("Failed to load image as File:", err);
      }
    }
    loadFile();
  }, [url]);

  /* ── Annotation handlers ── */
  const onChange = (a: Partial<IAnnotation>) => {
    if (readOnly || activeTool === "draw" || activeTool === "erase") return;
    setAnnotation(a);
  };

  const onSubmit = (a: IAnnotation) => {
    if (readOnly) return;
    const completed: IAnnotation = {
      geometry: a.geometry,
      data: {
        ...a.data,
        id: Math.random().toString(36).slice(2, 9),
        createdAt: new Date().toISOString(),
      },
    };
    const next = [...annotations, completed];
    setAnnotations(next);
    setAnnotation({});
    onAdd?.(completed, next);
  };

  const handleDeleteAnnotation = (id: string | number) => {
    const filtered = annotations.filter((a) => a.data.id !== id);
    setAnnotations(filtered);
    onDelete?.(id, filtered);
  };

  /* ── Photo editor handlers ── */
  const handleSaveEditedImage = (editedFile: File) => {
    setCurrentFile(editedFile);
    setIsEditorOpen(false);
    const newUrl = URL.createObjectURL(editedFile);
    setDisplayUrl(newUrl);
    onSave?.({ editedFile, newUrl });
  };

  /* ── Konva / drawing handlers ── */
  const getPointerPos = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return null;
    return stage.getPointerPosition() as { x: number; y: number } | null;
  }, []);

  const handleMouseDown = () => {
    if (activeTool !== "draw" && activeTool !== "erase") return;
    const pos = getPointerPos();
    if (!pos) return;
    setIsDrawing(true);
    setLines((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2),
        tool: activeTool as "draw" | "erase",
        points: [pos.x, pos.y],
        color: activeTool === "draw" ? drawColor : "#000000",
        strokeWidth: activeTool === "erase" ? 28 : 4,
      },
    ]);
  };

  const handleMouseMove = () => {
    if (!isDrawing || (activeTool !== "draw" && activeTool !== "erase")) return;
    const pos = getPointerPos();
    if (!pos) return;
    setLines((prev) => {
      const last = prev[prev.length - 1];
      if (!last) return prev;
      const updated = { ...last, points: [...last.points, pos.x, pos.y] };
      return [...prev.slice(0, -1), updated];
    });
  };

  const handleMouseUp = () => setIsDrawing(false);

  const undoLastLine = () => setLines((prev) => prev.slice(0, -1));
  const clearAllLines = () => setLines([]);

  /* ── Toolbar definitions ── */
  const annotationTools = [
    { type: "RECTANGLE" as const, icon: Square, label: "Rectangle" },
    { type: "OVAL" as const, icon: Circle, label: "Oval" },
    { type: "POINT" as const, icon: MousePointer2, label: "Point" },
  ];

  const drawTools = [
    { type: "draw" as const, icon: Pencil, label: "Draw" },
    { type: "erase" as const, icon: Eraser, label: "Erase" },
  ];

  const isKonvaTool = activeTool === "draw" || activeTool === "erase";

  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] shadow-2xl transition-all duration-300",
        className,
      )}
    >
      {/* ── Photo Editor Modal ── */}
      {currentFile && (
        <ReactPhotoEditor
          open={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          file={currentFile}
          onSaveImage={handleSaveEditedImage}
          allowDrawing={false}
        />
      )}

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white/5 border-b border-white/5 backdrop-blur-md">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
            <Info className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white tracking-tight leading-none">
              Image Studio
            </h3>
            <p className="text-[10px] text-white/40 mt-0.5">
              Edit · Draw · Annotate
            </p>
          </div>
        </div>

        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Annotation shapes */}
            <div className="flex items-center bg-black/40 rounded-xl p-1 border border-white/5">
              {annotationTools.map(({ type, icon: Icon, label }) => {
                const isActive = activeTool === type;
                return (
                  <button
                    key={type}
                    onClick={() => setActiveTool(type)}
                    title={label}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200",
                      isActive
                        ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                        : "text-white/40 hover:text-white/80 hover:bg-white/5",
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {isActive && (
                      <span className="text-[11px] font-medium hidden sm:block">
                        {label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Divider */}
            <div className="w-px h-6 bg-white/10" />

            {/* Konva draw / erase */}
            <div className="flex items-center bg-black/40 rounded-xl p-1 border border-white/5">
              {drawTools.map(({ type, icon: Icon, label }) => {
                const isActive = activeTool === type;
                return (
                  <button
                    key={type}
                    onClick={() => setActiveTool(type)}
                    title={label}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200",
                      isActive
                        ? type === "erase"
                          ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                          : "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                        : "text-white/40 hover:text-white/80 hover:bg-white/5",
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {isActive && (
                      <span className="text-[11px] font-medium hidden sm:block">
                        {label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Color picker — visible only when Draw is active */}
            {activeTool === "draw" && (
              <div className="flex items-center gap-2 bg-black/40 rounded-xl px-3 py-1.5 border border-white/5">
                <label
                  htmlFor="draw-color-picker"
                  className="text-[11px] text-white/40 font-medium cursor-pointer select-none"
                >
                  Color
                </label>
                {/* Swatch preview */}
                <div
                  className="w-5 h-5 rounded-full border-2 border-white/20 shadow-inner cursor-pointer relative overflow-hidden"
                  style={{ backgroundColor: drawColor }}
                >
                  <input
                    id="draw-color-picker"
                    type="color"
                    value={drawColor}
                    onChange={(e) => setDrawColor(e.target.value)}
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  />
                </div>
                {/* Quick preset swatches */}
                {["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ffffff"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setDrawColor(c)}
                    title={c}
                    className="w-4 h-4 rounded-full border transition-all hover:scale-125"
                    style={{
                      backgroundColor: c,
                      borderColor: drawColor === c ? "white" : "rgba(255,255,255,0.15)",
                      boxShadow: drawColor === c ? `0 0 6px ${c}` : "none",
                    }}
                  />
                ))}
              </div>
            )}

            {/* Undo stroke */}
            {lines.length > 0 && isKonvaTool && (
              <button
                onClick={undoLastLine}
                title="Undo last stroke"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white border border-white/5 transition-all"
              >
                <Undo2 className="w-4 h-4" />
                <span className="text-[11px] hidden sm:block">Undo</span>
              </button>
            )}

            {/* Advanced Editor — always visible; draw tool inside is disabled via allowDrawing={false} */}
            <div className="w-px h-6 bg-white/10" />
            <button
              onClick={() => setIsEditorOpen(true)}
              disabled={!currentFile}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 px-3 py-1.5 rounded-lg text-white font-medium text-xs transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10"
            >
              <ImagePlus className="w-4 h-4" />
              <span className="hidden sm:block">
                {currentFile ? "Advanced Editor" : "Loading…"}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* ── Canvas Area ── */}
      <div
        ref={canvasContainerRef}
        className="relative flex-grow bg-[#121212] overflow-hidden min-h-[500px]"
      >
        {/* Radial gradient backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,0.02)_0%,_transparent_100%)] pointer-events-none z-0" />

        {/* react-image-annotation layer */}
        <div
          className="absolute inset-0 z-10"
          style={{ pointerEvents: isKonvaTool ? "none" : "auto" }}
        >
          <Annotation
            src={displayUrl}
            alt="Annotatable Image"
            annotations={annotations}
            type={isKonvaTool ? "RECTANGLE" : (activeTool as IGeometry["type"])}
            value={annotation}
            onChange={onChange}
            onSubmit={onSubmit}
            disableAnnotation={readOnly || isKonvaTool}
            containerStyle={{ width: "100%", height: "100%" }}
          />
        </div>

        {/* react-konva freehand layer */}
        <div
          className="absolute inset-0 z-20"
          style={{ pointerEvents: isKonvaTool ? "auto" : "none" }}
        >
          {canvasSize.width > 0 && (
            <Stage
              ref={stageRef}
              width={canvasSize.width}
              height={canvasSize.height}
              style={{
                cursor:
                  activeTool === "erase"
                    ? "crosshair"
                    : activeTool === "draw"
                      ? "cell"
                      : "default",
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
            >
              <Layer>
                {lines.map((line) => (
                  <Line
                    key={line.id}
                    points={line.points}
                    stroke={line.tool === "erase" ? "#0A0A0A" : line.color}
                    strokeWidth={line.strokeWidth}
                    tension={0.4}
                    lineCap="round"
                    lineJoin="round"
                    globalCompositeOperation={
                      line.tool === "erase" ? "destination-out" : "source-over"
                    }
                  />
                ))}
              </Layer>
            </Stage>
          )}
        </div>

        {/* Empty state hint */}
        {!readOnly && annotations.length === 0 && lines.length === 0 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none z-30">
            <div className="bg-black/60 backdrop-blur-md border border-white/10 px-5 py-2 rounded-full flex items-center gap-2 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
              <MousePointer2 className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              <p className="text-[11px] text-white/50 font-medium tracking-wide uppercase">
                Select a tool above to start
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Annotation Badge List ── */}
      {(annotations.length > 0 || lines.length > 0) && (
        <div className="p-4 bg-white/[0.02] border-t border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-white/30 uppercase tracking-widest">
              Annotations ({annotations.length}) · Strokes ({lines.length})
            </span>
            <button
              onClick={() => {
                setAnnotations([]);
                setLines([]);
                onDelete?.("all", []);
              }}
              className="text-[10px] text-white/30 hover:text-red-400/80 transition-colors uppercase tracking-widest font-bold"
            >
              Clear All
            </button>
          </div>

          <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-2 custom-scrollbar">
            {annotations.map((ann) => {
              const ToolIcon =
                annotationTools.find((t) => t.type === ann.geometry.type)
                  ?.icon || Square;
              return (
                <div
                  key={ann.data.id}
                  className="flex items-center gap-2 pl-2 pr-1 py-1 bg-white/5 hover:bg-white/10 rounded-xl text-[11px] text-white/80 border border-white/5 transition-all"
                >
                  <ToolIcon className="w-3 h-3 text-blue-400/60" />
                  <span className="max-w-[120px] truncate">
                    {ann.data.text ||
                      `${ann.geometry.type.toLowerCase()}#${String(ann.data.id).slice(0, 4)}`}
                  </span>
                  {!readOnly && (
                    <button
                      onClick={() => handleDeleteAnnotation(ann.data.id!)}
                      className="p-1 hover:bg-red-500/20 rounded-md transition-colors text-white/20 hover:text-red-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}

            {/* Stroke badges */}
            {lines.map((line, i) => (
              <div
                key={line.id}
                className="flex items-center gap-2 pl-2 pr-1 py-1 bg-white/5 hover:bg-white/10 rounded-xl text-[11px] text-white/80 border border-white/5 transition-all"
              >
                {line.tool === "erase" ? (
                  <Eraser className="w-3 h-3 text-orange-400/60" />
                ) : (
                  <Pencil className="w-3 h-3 text-emerald-400/60" />
                )}
                <span className="text-white/50">
                  {line.tool === "erase" ? "Erase" : "Draw"} #{i + 1}
                </span>
                {!readOnly && (
                  <button
                    onClick={() =>
                      setLines((prev) => prev.filter((l) => l.id !== line.id))
                    }
                    className="p-1 hover:bg-red-500/20 rounded-md transition-colors text-white/20 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <style >{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

export default ImageAnnotation;
