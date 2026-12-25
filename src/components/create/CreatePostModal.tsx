"use client";

import React, { useState, useRef, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { useModalEffect } from "@/hooks/useModalEffect";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IgSwitch } from "@/components/settings/IgSwitch";
import {
  CloseIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MediaUploadIllustration,
  EmojiIcon,
  PlayIcon,
  AudioOnIcon,
  AudioOffIcon,
} from "@/components/icons/InstagramIcons";
import {
  SettingsBackChevronIcon,
  SettingsDownChevronIcon,
} from "@/components/icons/SettingsIcons";
import { IG_FILTERS } from "@/lib/format";

interface SelectedMedia {
  id: string;
  file: File;
  previewUrl: string;
  mediaType: "IMAGE" | "VIDEO";
}

interface Adjustments {
  brightness: number;
  contrast: number;
  saturate: number;
  sepia: number;
}

const DEFAULT_ADJ: Adjustments = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  sepia: 0,
};

const QUICK_EMOJIS = ["❤️", "🔥", "✨", "😍", "🤍", "🎀", "😊", "👏", "🙌", "🖤", "🌸", "💫"];

const STORY_GRADIENTS = [
  "linear-gradient(135deg, #0c1014 0%, #1c222b 100%)",
  "linear-gradient(135deg, #feda75 0%, #fa7e1e 35%, #d62976 70%, #962fbf 100%)",
  "linear-gradient(135deg, #4a5df9 0%, #7638fa 50%, #d300c5 100%)",
  "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
  "linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%)",
];

export function CreatePostModal() {
  const {
    user,
    createModalOpen,
    createModalMode,
    closeCreateModal,
    bumpFeedVersion,
    bumpStoryVersion,
    t,
  } = useApp();

  const [mode, setMode] = useState<"post" | "story">(createModalMode);
  /** Step 1 = Select media, Step 2 = Crop/Zoom/Multi-photo, Step 3 = Edit (Filters & Adjustments), Step 4 = Caption & Share */
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [items, setItems] = useState<SelectedMedia[]>([]);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "4:5" | "16:9">("1:1");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [cropTray, setCropTray] = useState<"none" | "ratio" | "zoom" | "gallery">("none");

  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }, [previewIdx, aspectRatio, createModalOpen]);
  const [editTab, setEditTab] = useState<"filters" | "adjust">("filters");
  const [selectedFilter, setSelectedFilter] = useState(IG_FILTERS[0]);
  const [adj, setAdj] = useState<Adjustments>(DEFAULT_ADJ);
  const [caption, setCaption] = useState("");
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [location, setLocation] = useState("");
  const [altText, setAltText] = useState("");
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [hideLikeCount, setHideLikeCount] = useState(false);
  const [disableComments, setDisableComments] = useState(false);
  const [storyBgIdx, setStoryBgIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const addMoreInputRef = useRef<HTMLInputElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (createModalOpen) {
      setMode(createModalMode);
      setStep(1);
      setItems([]);
      setPreviewIdx(0);
      setAspectRatio("1:1");
      setZoom(1);
      setEditTab("filters");
      setSelectedFilter(IG_FILTERS[0]);
      setAdj(DEFAULT_ADJ);
      setCaption("");
      setShowEmojiBar(false);
      setLocation("");
      setAltText("");
      setAccessibilityOpen(false);
      setAdvancedOpen(false);
      setHideLikeCount(false);
      setDisableComments(false);
      setStoryBgIdx(0);
      setError("");
      setVideoPaused(false);
      setVideoMuted(true);
    }
  }, [createModalOpen, createModalMode]);

  useModalEffect(createModalOpen, closeCreateModal);

  if (!createModalOpen || !user) return null;

  const computeCombinedFilter = () => {
    const parts: string[] = [];
    if (selectedFilter.css !== "none") parts.push(selectedFilter.css);
    if (adj.brightness !== 100) parts.push(`brightness(${adj.brightness}%)`);
    if (adj.contrast !== 100) parts.push(`contrast(${adj.contrast}%)`);
    if (adj.saturate !== 100) parts.push(`saturate(${adj.saturate}%)`);
    if (adj.sepia > 0) parts.push(`sepia(${adj.sepia}%)`);
    return parts.length > 0 ? parts.join(" ") : "none";
  };

  const combinedFilterCss = computeCombinedFilter();

  const handleFiles = (fileList: FileList | null, append = false) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    const chosen: SelectedMedia[] = [];
    const maxCount = mode === "story" ? 1 : 10;
    const remaining = append ? Math.max(0, maxCount - items.length) : maxCount;

    for (let i = 0; i < Math.min(fileList.length, remaining); i++) {
      const f = fileList[i];
      if (!f.type.startsWith("image/") && !f.type.startsWith("video/")) {
        setError(t.createModal.unsupportedFile);
        continue;
      }
      chosen.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        file: f,
        previewUrl: URL.createObjectURL(f),
        mediaType: f.type.startsWith("video/") ? "VIDEO" : "IMAGE",
      });
    }

    if (chosen.length > 0) {
      if (append) {
        setItems((prev) => [...prev, ...chosen]);
      } else {
        setItems(chosen);
        setPreviewIdx(0);
        setStep(mode === "story" ? 4 : 2);
      }
    }
  };

  const removeMediaAt = (idx: number) => {
    const next = items.filter((_, i) => i !== idx);
    if (next.length === 0) {
      setItems([]);
      setPreviewIdx(0);
      setStep(1);
    } else {
      setItems(next);
      setPreviewIdx((p) => Math.min(p, next.length - 1));
    }
  };

  const cropImageToFile = async (
    item: { file: File; previewUrl: string; mediaType: "IMAGE" | "VIDEO" },
    ratio: "1:1" | "4:5" | "16:9",
    currentZoom: number,
    currentPan: { x: number; y: number }
  ): Promise<File> => {
    if (
      item.mediaType !== "IMAGE" ||
      (ratio === "1:1" && currentZoom === 1 && currentPan.x === 0 && currentPan.y === 0)
    ) {
      return item.file;
    }
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = item.previewUrl;
      });
      const outW = 1080;
      const outH = ratio === "4:5" ? 1350 : ratio === "16:9" ? 608 : 1080;
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return item.file;

      const scaleCover = Math.max(outW / img.naturalWidth, outH / img.naturalHeight) * currentZoom;
      const drawW = img.naturalWidth * scaleCover;
      const drawH = img.naturalHeight * scaleCover;
      const panScale = outW / 500;
      const dx = (outW - drawW) / 2 + currentPan.x * panScale;
      const dy = (outH - drawH) / 2 + currentPan.y * panScale;

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(img, dx, dy, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92)
      );
      if (!blob) return item.file;
      return new File([blob], item.file.name.replace(/\.[^.]+$/, "") + ".jpg", {
        type: "image/jpeg",
      });
    } catch {
      return item.file;
    }
  };

  const handlePublish = async () => {
    if (items.length === 0 || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("folder", mode === "story" ? "stories" : "posts");
      const filesToUpload = await Promise.all(
        items.map((it, idx) =>
          mode === "post" && idx === previewIdx
            ? cropImageToFile(it, aspectRatio, zoom, pan)
            : mode === "post"
            ? cropImageToFile(it, aspectRatio, 1, { x: 0, y: 0 })
            : Promise.resolve(it.file)
        )
      );
      filesToUpload.forEach((f) => formData.append("file", f));

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}));
        throw new Error(errData.error || t.createModal.uploadFailed);
      }
      const { files } = await uploadRes.json();

      if (mode === "story") {
        const storyRes = await fetch("/api/stories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mediaUrl: files[0].url,
            mediaType: files[0].mediaType,
            caption,
            bgGradient: STORY_GRADIENTS[storyBgIdx],
          }),
        });
        if (!storyRes.ok) throw new Error(t.createModal.genericError);
        bumpStoryVersion();
      } else {
        const isVideoSingle = files.length === 1 && files[0].mediaType === "VIDEO";
        const postRes = await fetch("/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: files.length > 1 ? "CAROUSEL" : isVideoSingle ? "REEL" : "POST",
            caption,
            location,
            aspectRatio: isVideoSingle ? "9:16" : aspectRatio,
            hideLikeCount,
            disableComments,
            media: files.map((f: { url: string; mediaType: "IMAGE" | "VIDEO" }) => ({
              mediaUrl: f.url,
              mediaType: f.mediaType,
              filterCss: combinedFilterCss === "none" ? null : combinedFilterCss,
              altText: altText || null,
            })),
          }),
        });
        if (!postRes.ok) throw new Error(t.createModal.genericError);
        bumpFeedVersion();
      }

      closeCreateModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.createModal.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const currentItem = items[previewIdx];

  const headerTitle =
    mode === "story"
      ? t.createModal.addStoryTitle
      : step === 1
      ? t.createModal.createPostTitle
      : step === 2
      ? t.createModal.cropTitle
      : step === 3
      ? t.createModal.editFiltersTitle
      : t.createModal.createPostTitle;

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
    } else if (step === 4) {
      setStep(mode === "story" ? 1 : 3);
    }
  };

  const previewAspectClass =
    mode === "story"
      ? "h-full aspect-[9/16] max-w-full"
      : aspectRatio === "4:5"
      ? "h-full aspect-[4/5] max-w-full"
      : aspectRatio === "16:9"
      ? "w-full aspect-video max-h-full"
      : "w-full h-full";

  return (
    <div
      className="fixed inset-0 z-[60] bg-[var(--ig-overlay)] flex items-center justify-center p-0 md:p-4"
      onClick={closeCreateModal}
    >
      <button
        type="button"
        onClick={closeCreateModal}
        aria-label={t.feed.cancel}
        className="hidden md:block fixed top-4 right-5 text-white hover:opacity-75 p-2 z-[60]"
      >
        <CloseIcon size={24} />
      </button>

      <div
        className={`rounded-none md:rounded-[16px] bg-[var(--ig-elevated-bg)] border-0 md:border border-[var(--ig-subtle-border)] overflow-hidden flex flex-col transition-all duration-200 ios-safe-pt ios-safe-pb md:pt-0 md:pb-0 ${
          step <= 2
            ? "w-full h-[100dvh] md:max-w-[608px] md:h-[651px]"
            : "w-full h-[100dvh] md:max-w-[940px] md:h-[651px]"
        }`}
        style={{ boxShadow: "var(--ig-shadow)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[43px] px-4 border-b border-[var(--ig-elevated-separator)] flex items-center justify-between shrink-0 bg-[var(--ig-primary-bg)]">
          <div className="w-16 flex items-center">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                aria-label={t.more.back}
                className="p-1 -ml-1 hover:opacity-60"
              >
                <SettingsBackChevronIcon size={24} />
              </button>
            ) : (
              <button
                type="button"
                onClick={closeCreateModal}
                aria-label={t.feed.cancel}
                className="md:hidden p-1 -ml-1 hover:opacity-60"
              >
                <CloseIcon size={20} />
              </button>
            )}
          </div>

          <h2 className="font-semibold text-[16px] text-[var(--ig-primary-text)] truncate">
            {headerTitle}
          </h2>

          <div className="w-16 text-right">
            {(step === 2 || step === 3) && (
              <button
                type="button"
                onClick={() => setStep(step === 2 ? 3 : 4)}
                className="text-[14px] font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
              >
                {t.createModal.next}
              </button>
            )}
            {step === 4 && (
              <button
                type="button"
                disabled={submitting}
                onClick={handlePublish}
                className="text-[14px] font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] disabled:opacity-40"
              >
                {submitting ? t.createModal.sharing : t.createModal.share}
              </button>
            )}
          </div>
        </div>

        {/* STEP 1: Official Drag & Drop / Select Media */}
        {step === 1 && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={`flex-1 flex flex-col items-center justify-center p-8 text-center transition-colors ${
              dragging ? "bg-[var(--ig-primary-button)]/10" : ""
            }`}
          >
            <MediaUploadIllustration className="mb-4 text-[var(--ig-primary-text)]" />
            <p className="text-[20px] font-normal leading-[25px] mb-5 text-[var(--ig-primary-text)]">
              {t.createModal.dragPrompt}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/mp4,video/webm"
              multiple={mode === "post"}
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-[32px] px-4 rounded-[8px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold transition-colors"
            >
              {t.createModal.selectFromComputer}
            </button>
            {error && (
              <p className="mt-4 text-[13px] text-[var(--ig-destructive)]">{error}</p>
            )}
          </div>
        )}

        {/* STEP 2, 3, 4: Preview Canvas + Right Inspector */}
        {step >= 2 && currentItem && (
          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            {/* Media Preview Canvas */}
            <div
              className="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[260px]"
              style={
                mode === "story"
                  ? { background: STORY_GRADIENTS[storyBgIdx] }
                  : undefined
              }
            >
              <div
                onPointerDown={(e) => {
                  if (step !== 2 || mode !== "post") return;
                  setPanning(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                  dragStartRef.current = {
                    x: e.clientX,
                    y: e.clientY,
                    panX: pan.x,
                    panY: pan.y,
                  };
                }}
                onPointerMove={(e) => {
                  if (!panning || !dragStartRef.current) return;
                  const maxOffset = Math.max(40, (zoom - 1) * 180);
                  const nx = dragStartRef.current.panX + (e.clientX - dragStartRef.current.x);
                  const ny = dragStartRef.current.panY + (e.clientY - dragStartRef.current.y);
                  setPan({
                    x: Math.max(-maxOffset, Math.min(maxOffset, nx)),
                    y: Math.max(-maxOffset, Math.min(maxOffset, ny)),
                  });
                }}
                onPointerUp={() => {
                  setPanning(false);
                  dragStartRef.current = null;
                }}
                onPointerCancel={() => {
                  setPanning(false);
                  dragStartRef.current = null;
                }}
                className={`relative ${previewAspectClass} overflow-hidden flex items-center justify-center touch-none ${
                  step === 2 && mode === "post"
                    ? panning
                      ? "cursor-grabbing"
                      : "cursor-grab"
                    : ""
                }`}
              >
                {currentItem.mediaType === "VIDEO" ? (
                  <>
                    <video
                      ref={previewVideoRef}
                      src={currentItem.previewUrl}
                      autoPlay
                      muted={videoMuted}
                      loop
                      playsInline
                      onClick={() => {
                        const v = previewVideoRef.current;
                        if (!v) return;
                        if (v.paused) {
                          v.play().catch(() => {});
                          setVideoPaused(false);
                        } else {
                          v.pause();
                          setVideoPaused(true);
                        }
                      }}
                      className="w-full h-full object-cover cursor-pointer transition-transform duration-150"
                      style={{
                        filter: combinedFilterCss,
                        transform: `scale(${zoom})`,
                      }}
                    />
                    {videoPaused && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
                        <div className="w-14 h-14 rounded-full bg-black/60 text-white flex items-center justify-center">
                          <PlayIcon size={24} />
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      className="absolute bottom-3 right-3 z-10 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"
                    >
                      {videoMuted ? <AudioOffIcon size={14} /> : <AudioOnIcon size={14} />}
                    </button>
                  </>
                ) : (
                  <img
                    src={currentItem.previewUrl}
                    alt="Preview"
                    draggable={false}
                    className={`w-full h-full object-cover select-none ${
                      panning ? "" : "transition-transform duration-150"
                    }`}
                    style={{
                      filter: combinedFilterCss,
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    }}
                  />
                )}

                {/* 3x3 Rule-of-Thirds Crop Grid Overlay while dragging */}
                {step === 2 && mode === "post" && panning && (
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 z-20">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="border border-white/40"
                      />
                    ))}
                  </div>
                )}

                {/* Live Story Text Overlay Preview */}
                {mode === "story" && caption.trim() && (
                  <div className="pointer-events-none absolute inset-x-4 bottom-8 text-center">
                    <span className="inline-block px-3 py-1.5 rounded-[8px] bg-black/55 text-white text-[15px] font-medium leading-[20px] backdrop-blur-sm">
                      {caption}
                    </span>
                  </div>
                )}
              </div>

              {/* Multi-Photo Navigation Chevrons */}
              {items.length > 1 && (
                <>
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[12px] font-medium">
                    {previewIdx + 1}/{items.length}
                  </div>
                  {previewIdx > 0 && (
                    <button
                      type="button"
                      onClick={() => setPreviewIdx((i) => i - 1)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/85"
                    >
                      <ChevronLeftIcon size={16} />
                    </button>
                  )}
                  {previewIdx < items.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setPreviewIdx((i) => i + 1)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/85"
                    >
                      <ChevronRightIcon size={16} />
                    </button>
                  )}
                </>
              )}

              {/* Step 2 Official Floating Circular Controls: Aspect Ratio, Zoom, Multi-Photo */}
              {step === 2 && mode === "post" && (
                <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2.5 pointer-events-none">
                  {/* Popover: Aspect Ratio Menu */}
                  {cropTray === "ratio" && (
                    <div className="pointer-events-auto self-start flex flex-col bg-black/80 backdrop-blur-md rounded-[12px] overflow-hidden text-white min-w-[116px] shadow-xl border border-white/10">
                      {(["1:1", "4:5", "16:9"] as const).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => {
                            setAspectRatio(ratio);
                            setCropTray("none");
                          }}
                          className={`px-4 py-2.5 text-left text-[13px] font-semibold flex items-center justify-between border-b border-white/10 last:border-b-0 transition-colors ${
                            aspectRatio === ratio
                              ? "text-white bg-white/10"
                              : "text-white/65 hover:text-white"
                          }`}
                        >
                          <span>{ratio}</span>
                          {aspectRatio === ratio && <span>✓</span>}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Popover: Zoom Slider */}
                  {cropTray === "zoom" && (
                    <div className="pointer-events-auto self-start ml-10 flex items-center gap-2.5 bg-black/80 backdrop-blur-md rounded-[10px] px-3.5 py-2 text-white text-[12px] shadow-xl border border-white/10">
                      <span className="tabular-nums w-8">{zoom.toFixed(1)}×</span>
                      <input
                        type="range"
                        min={1}
                        max={2}
                        step={0.05}
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        aria-label="Zoom"
                        className="w-28 accent-white cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Popover: Multi-Photo Gallery Tray */}
                  {cropTray === "gallery" && (
                    <div
                      onWheel={(e) => {
                        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                          e.currentTarget.scrollLeft += e.deltaY;
                        }
                      }}
                      className="pointer-events-auto self-end max-w-full flex items-center gap-2 overflow-x-auto no-scrollbar bg-black/80 backdrop-blur-md rounded-[12px] p-2 shadow-xl border border-white/10"
                    >
                      {items.map((it, idx) => (
                        <div
                          key={it.id}
                          className={`relative w-14 h-14 rounded-[6px] overflow-hidden shrink-0 border-2 cursor-pointer ${
                            idx === previewIdx ? "border-white" : "border-transparent opacity-65"
                          }`}
                          onClick={() => setPreviewIdx(idx)}
                        >
                          {it.mediaType === "VIDEO" ? (
                            <video src={it.previewUrl} muted className="w-full h-full object-cover" />
                          ) : (
                            <img src={it.previewUrl} alt="" className="w-full h-full object-cover" />
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeMediaAt(idx);
                            }}
                            aria-label={t.feed.delete}
                            className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/80 text-white text-[10px] flex items-center justify-center"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      {items.length < 10 && (
                        <>
                          <input
                            ref={addMoreInputRef}
                            type="file"
                            accept="image/*,video/mp4,video/webm"
                            multiple
                            onChange={(e) => handleFiles(e.target.files, true)}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => addMoreInputRef.current?.click()}
                            aria-label={t.nav.create}
                            className="w-14 h-14 rounded-full border border-white/40 text-white text-2xl flex items-center justify-center shrink-0 hover:border-white"
                          >
                            +
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {/* Bottom Corner Floating Circular Icon Buttons */}
                  <div className="pointer-events-auto flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {/* Aspect Ratio Circular Button */}
                      <button
                        type="button"
                        onClick={() => setCropTray((v) => (v === "ratio" ? "none" : "ratio"))}
                        aria-label="Aspect ratio"
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-md ${
                          cropTray === "ratio"
                            ? "bg-white text-black"
                            : "bg-black/75 hover:bg-black/90 text-white"
                        }`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="15 3 21 3 21 9" />
                          <polyline points="9 21 3 21 3 15" />
                          <line x1="21" y1="3" x2="14" y2="10" />
                          <line x1="3" y1="21" x2="10" y2="14" />
                        </svg>
                      </button>

                      {/* Zoom Circular Button */}
                      <button
                        type="button"
                        onClick={() => setCropTray((v) => (v === "zoom" ? "none" : "zoom"))}
                        aria-label="Zoom"
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-md ${
                          cropTray === "zoom"
                            ? "bg-white text-black"
                            : "bg-black/75 hover:bg-black/90 text-white"
                        }`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="11" cy="11" r="7" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          <line x1="11" y1="8" x2="11" y2="14" />
                          <line x1="8" y1="11" x2="14" y2="11" />
                        </svg>
                      </button>
                    </div>

                    {/* Multi-Photo Gallery Circular Button */}
                    <button
                      type="button"
                      onClick={() => setCropTray((v) => (v === "gallery" ? "none" : "gallery"))}
                      aria-label="Gallery"
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-md ${
                        cropTray === "gallery"
                          ? "bg-white text-black"
                          : "bg-black/75 hover:bg-black/90 text-white"
                      }`}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="13" height="13" rx="2" />
                        <path d="M8 21h11a2 2 0 0 0 2-2V8" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {step >= 3 && (
              <div className="w-full md:w-[340px] border-t md:border-t-0 md:border-l border-[var(--ig-elevated-separator)] overflow-y-auto shrink-0 max-h-[50vh] md:max-h-none bg-[var(--ig-elevated-bg)]">
                {step === 3 ? (
                  <div className="flex flex-col h-full">
                    {/* Official 2-Tab Bar: 滤镜 | 调整 */}
                    <div className="grid grid-cols-2 border-b border-[var(--ig-elevated-separator)]">
                      <button
                        type="button"
                        onClick={() => setEditTab("filters")}
                        className={`h-[42px] text-[14px] font-semibold border-b-2 transition-colors ${
                          editTab === "filters"
                            ? "border-[var(--ig-primary-text)] text-[var(--ig-primary-text)]"
                            : "border-transparent text-[var(--ig-secondary-text)]"
                        }`}
                      >
                        {t.createModal.filters}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditTab("adjust")}
                        className={`h-[42px] text-[14px] font-semibold border-b-2 transition-colors ${
                          editTab === "adjust"
                            ? "border-[var(--ig-primary-text)] text-[var(--ig-primary-text)]"
                            : "border-transparent text-[var(--ig-secondary-text)]"
                        }`}
                      >
                        {t.createModal.adjustments}
                      </button>
                    </div>

                    {editTab === "filters" ? (
                      <div className="p-4 grid grid-cols-3 gap-3">
                        {IG_FILTERS.map((f) => (
                          <button
                            key={f.name}
                            type="button"
                            onClick={() => setSelectedFilter(f)}
                            className="flex flex-col items-center gap-1.5"
                          >
                            <div
                              className={`w-full aspect-square rounded-[6px] overflow-hidden border-2 ${
                                selectedFilter.name === f.name
                                  ? "border-[var(--ig-primary-button)]"
                                  : "border-transparent"
                              }`}
                            >
                              {currentItem.mediaType === "VIDEO" ? (
                                <video
                                  src={currentItem.previewUrl}
                                  muted
                                  className="w-full h-full object-cover"
                                  style={{ filter: f.css }}
                                />
                              ) : (
                                <img
                                  src={currentItem.previewUrl}
                                  alt={f.label}
                                  className="w-full h-full object-cover"
                                  style={{ filter: f.css }}
                                />
                              )}
                            </div>
                            <span
                              className={`text-[12px] ${
                                selectedFilter.name === f.name
                                  ? "font-semibold text-[var(--ig-link-text)]"
                                  : "text-[var(--ig-secondary-text)]"
                              }`}
                            >
                              {f.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 space-y-5">
                        {(
                          [
                            { key: "brightness", label: t.createModal.brightness, min: 50, max: 150, def: 100 },
                            { key: "contrast", label: t.createModal.contrast, min: 50, max: 150, def: 100 },
                            { key: "saturate", label: t.createModal.saturation, min: 0, max: 200, def: 100 },
                            { key: "sepia", label: t.createModal.warmth, min: 0, max: 80, def: 0 },
                          ] as const
                        ).map((ctrl) => (
                          <div key={ctrl.key} className="space-y-2">
                            <div className="flex items-center justify-between text-[14px]">
                              <span>{ctrl.label}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[12px] text-[var(--ig-secondary-text)]">
                                  {adj[ctrl.key] - ctrl.def}
                                </span>
                                {adj[ctrl.key] !== ctrl.def && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setAdj((prev) => ({ ...prev, [ctrl.key]: ctrl.def }))
                                    }
                                    className="text-[12px] font-semibold text-[var(--ig-link-text)]"
                                  >
                                    {t.createModal.reset}
                                  </button>
                                )}
                              </div>
                            </div>
                            <input
                              type="range"
                              min={ctrl.min}
                              max={ctrl.max}
                              value={adj[ctrl.key]}
                              onChange={(e) =>
                                setAdj((prev) => ({
                                  ...prev,
                                  [ctrl.key]: Number(e.target.value),
                                }))
                              }
                              className="w-full accent-[var(--ig-primary-text)]"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* STEP 4: Caption, Emoji, Location, Accessibility, Advanced Settings (with IgSwitch) */
                  <div className="divide-y divide-[var(--ig-elevated-separator)]">
                    <div className="p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar src={user.avatarUrl} alt={user.username} size={28} />
                        <span className="font-semibold text-[14px]">{user.username}</span>
                      </div>

                      <textarea
                        rows={5}
                        maxLength={2200}
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder={
                          mode === "story"
                            ? t.createModal.storyCaptionPlaceholder
                            : t.createModal.postCaptionPlaceholder
                        }
                        className="w-full bg-transparent text-[15px] leading-[20px] outline-none resize-none placeholder:text-[var(--ig-secondary-text)]"
                      />

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setShowEmojiBar((s) => !s)}
                          aria-label="Emoji"
                          className="text-[var(--ig-secondary-text)] hover:text-[var(--ig-primary-text)]"
                        >
                          <EmojiIcon size={20} />
                        </button>
                        <span className="text-[12px] text-[var(--ig-secondary-text)]">
                          {caption.length}/2,200
                        </span>
                      </div>

                      {showEmojiBar && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {QUICK_EMOJIS.map((em) => (
                            <button
                              key={em}
                              type="button"
                              onClick={() => setCaption((c) => `${c}${em}`)}
                              className="w-8 h-8 rounded-md hover:bg-[var(--ig-hover-bg)] text-[18px] flex items-center justify-center"
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {mode === "story" ? (
                      <div className="p-4 space-y-3">
                        <div className="text-[14px] font-semibold">
                          {t.createModal.storyBackground}
                        </div>
                        <div className="flex items-center gap-2.5">
                          {STORY_GRADIENTS.map((grad, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setStoryBgIdx(idx)}
                              className={`w-9 h-9 rounded-full border-2 transition-transform ${
                                storyBgIdx === idx
                                  ? "border-[var(--ig-primary-text)] scale-110"
                                  : "border-transparent"
                              }`}
                              style={{ background: grad }}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Location Row */}
                        <div className="px-4 py-3 flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder={t.createModal.addLocation}
                            className="w-full bg-transparent text-[15px] outline-none placeholder:text-[var(--ig-secondary-text)]"
                          />
                        </div>

                        {/* Collapsible Accessibility */}
                        <div>
                          <button
                            type="button"
                            onClick={() => setAccessibilityOpen((o) => !o)}
                            className="w-full px-4 py-3 flex items-center justify-between text-[15px] font-normal text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)]"
                          >
                            <span>{t.settings.menu.accessibility}</span>
                            <SettingsDownChevronIcon
                              size={12}
                              className={`text-[var(--ig-secondary-text)] transition-transform ${
                                accessibilityOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                          {accessibilityOpen && (
                            <div className="px-4 pb-3">
                              <input
                                type="text"
                                value={altText}
                                onChange={(e) => setAltText(e.target.value)}
                                placeholder={t.createModal.altTextPlaceholder}
                                className="w-full h-[40px] px-3 rounded-[8px] border border-[var(--ig-separator)] bg-transparent text-[14px] outline-none focus:border-[var(--ig-primary-text)]"
                              />
                            </div>
                          )}
                        </div>

                        {/* Collapsible Advanced Settings (with official IgSwitch!) */}
                        <div>
                          <button
                            type="button"
                            onClick={() => setAdvancedOpen((o) => !o)}
                            className="w-full px-4 py-3 flex items-center justify-between text-[15px] font-normal text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)]"
                          >
                            <span>{t.createModal.advancedSettings}</span>
                            <SettingsDownChevronIcon
                              size={12}
                              className={`text-[var(--ig-secondary-text)] transition-transform ${
                                advancedOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                          {advancedOpen && (
                            <div className="px-4 pb-4 space-y-4">
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-[14px] leading-[18px]">
                                  {t.createModal.hideLikes}
                                </span>
                                <IgSwitch
                                  checked={hideLikeCount}
                                  onChange={setHideLikeCount}
                                  ariaLabel={t.createModal.hideLikes}
                                />
                              </div>
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-[14px] leading-[18px]">
                                  {t.createModal.turnOffComments}
                                </span>
                                <IgSwitch
                                  checked={disableComments}
                                  onChange={setDisableComments}
                                  ariaLabel={t.createModal.turnOffComments}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {error && (
                      <p className="p-4 text-[13px] text-[var(--ig-destructive)]">{error}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
