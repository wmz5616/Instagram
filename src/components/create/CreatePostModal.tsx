"use client";

import React, { useState, useRef } from "react";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  CloseIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MediaUploadIllustration,
} from "@/components/icons/InstagramIcons";
import { IG_FILTERS } from "@/lib/format";

interface SelectedMedia {
  file: File;
  previewUrl: string;
  mediaType: "IMAGE" | "VIDEO";
}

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
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [items, setItems] = useState<SelectedMedia[]>([]);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "4:5" | "16:9">("1:1");
  const [selectedFilter, setSelectedFilter] = useState(IG_FILTERS[0]);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [altText, setAltText] = useState("");
  const [hideLikeCount, setHideLikeCount] = useState(false);
  const [disableComments, setDisableComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (createModalOpen) {
      setMode(createModalMode);
      setStep(1);
      setItems([]);
      setPreviewIdx(0);
      setAspectRatio("1:1");
      setSelectedFilter(IG_FILTERS[0]);
      setCaption("");
      setLocation("");
      setAltText("");
      setHideLikeCount(false);
      setDisableComments(false);
      setError("");
    }
  }, [createModalOpen, createModalMode]);

  if (!createModalOpen || !user) return null;

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    const chosen: SelectedMedia[] = [];
    const maxCount = mode === "story" ? 1 : 10;

    for (let i = 0; i < Math.min(fileList.length, maxCount); i++) {
      const f = fileList[i];
      if (!f.type.startsWith("image/") && !f.type.startsWith("video/")) {
        setError(t.createModal.unsupportedFile);
        continue;
      }
      chosen.push({
        file: f,
        previewUrl: URL.createObjectURL(f),
        mediaType: f.type.startsWith("video/") ? "VIDEO" : "IMAGE",
      });
    }

    if (chosen.length > 0) {
      setItems(chosen);
      setPreviewIdx(0);
      setStep(mode === "story" ? 3 : 2);
    }
  };

  const handlePublish = async () => {
    if (items.length === 0 || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("folder", mode === "story" ? "stories" : "posts");
      items.forEach((it) => formData.append("file", it.file));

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
              filterCss: selectedFilter.css === "none" ? null : selectedFilter.css,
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

  return (
    <div
      className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-0 md:p-4"
      onClick={closeCreateModal}
    >
      <button
        type="button"
        onClick={closeCreateModal}
        aria-label={t.feed.cancel}
        className="hidden md:block fixed top-4 right-5 text-white hover:opacity-75 p-2 z-50"
      >
        <CloseIcon size={24} />
      </button>

      <div
        className={`rounded-none md:rounded-2xl bg-[var(--ig-menu-bg)] overflow-hidden flex flex-col transition-all duration-200 ${
          step === 1
            ? "w-full h-[100dvh] md:max-w-[520px] md:h-[540px]"
            : "w-full h-[100dvh] md:max-w-[880px] md:h-[600px]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[44px] px-4 border-b border-[var(--ig-elevated-separator)] flex items-center justify-between shrink-0">
          <div className="w-16">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step === 3 && mode === "post" ? 2 : 1)}
                className="p-1 hover:opacity-60"
              >
                <ChevronLeftIcon size={22} />
              </button>
            ) : (
              <button
                type="button"
                onClick={closeCreateModal}
                aria-label={t.feed.cancel}
                className="md:hidden p-1 hover:opacity-60"
              >
                <CloseIcon size={20} />
              </button>
            )}
          </div>

          <h2 className="font-semibold text-[16px]">
            {mode === "story"
              ? t.createModal.addStoryTitle
              : step === 1
              ? t.createModal.createPostTitle
              : step === 2
              ? t.createModal.editFiltersTitle
              : t.createModal.createPostTitle}
          </h2>

          <div className="w-16 text-right">
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(3)}
                className="text-sm font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)]"
              >
                {t.createModal.next}
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                disabled={submitting}
                onClick={handlePublish}
                className="text-sm font-semibold text-[var(--ig-link-text)] hover:text-[var(--ig-link-hover)] disabled:opacity-40"
              >
                {submitting ? t.createModal.sharing : t.createModal.share}
              </button>
            )}
          </div>
        </div>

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
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--ig-secondary-bg)] mb-8">
              <button
                type="button"
                onClick={() => setMode("post")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  mode === "post"
                    ? "bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)] shadow-sm"
                    : "text-[var(--ig-secondary-text)]"
                }`}
              >
                {t.createModal.postOrReel}
              </button>
              <button
                type="button"
                onClick={() => setMode("story")}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  mode === "story"
                    ? "bg-[var(--ig-primary-bg)] text-[var(--ig-primary-text)] shadow-sm"
                    : "text-[var(--ig-secondary-text)]"
                }`}
              >
                {t.createModal.story24h}
              </button>
            </div>

            <MediaUploadIllustration className="mb-4 text-[var(--ig-primary-text)]" />
            <p className="text-[20px] font-light mb-5">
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
              className="px-4 py-2 rounded-lg bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-sm font-semibold"
            >
              {t.createModal.selectFromComputer}
            </button>
            {error && (
              <p className="mt-4 text-xs text-[var(--ig-destructive)]">{error}</p>
            )}
          </div>
        )}

        {step >= 2 && currentItem && (
          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
              {currentItem.mediaType === "VIDEO" ? (
                <video
                  src={currentItem.previewUrl}
                  controls
                  autoPlay
                  muted
                  loop
                  className="max-w-full max-h-full object-contain"
                  style={{ filter: selectedFilter.css }}
                />
              ) : (
                <img
                  src={currentItem.previewUrl}
                  alt="Preview"
                  className="max-w-full max-h-full object-contain"
                  style={{ filter: selectedFilter.css }}
                />
              )}

              {items.length > 1 && (
                <>
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-xs">
                    {previewIdx + 1}/{items.length}
                  </div>
                  {previewIdx > 0 && (
                    <button
                      type="button"
                      onClick={() => setPreviewIdx((i) => i - 1)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 text-black flex items-center justify-center"
                    >
                      <ChevronLeftIcon size={16} />
                    </button>
                  )}
                  {previewIdx < items.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setPreviewIdx((i) => i + 1)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 text-black flex items-center justify-center"
                    >
                      <ChevronRightIcon size={16} />
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="w-full md:w-[340px] border-t md:border-t-0 md:border-l border-[var(--ig-elevated-separator)] overflow-y-auto p-4 shrink-0 max-h-[48vh] md:max-h-none">
              {step === 2 ? (
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ig-secondary-text)] mb-2.5">
                      {t.createModal.aspectRatio}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(["1:1", "4:5", "16:9"] as const).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => setAspectRatio(ratio)}
                          className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                            aspectRatio === ratio
                              ? "border-[var(--ig-primary-button)] text-[var(--ig-link-text)] bg-[var(--ig-primary-button)]/10"
                              : "border-[var(--ig-elevated-separator)] text-[var(--ig-secondary-text)]"
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ig-secondary-text)] mb-2.5">
                      {t.createModal.filters}
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {IG_FILTERS.map((f) => (
                        <button
                          key={f.name}
                          type="button"
                          onClick={() => setSelectedFilter(f)}
                          className="flex flex-col items-center gap-1 group"
                        >
                          <div
                            className={`w-full aspect-square rounded-md overflow-hidden border-2 ${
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
                            className={`text-xs ${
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
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar src={user.avatarUrl} alt={user.username} size={28} />
                    <span className="font-semibold text-sm">{user.username}</span>
                  </div>

                  <div>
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
                      className="w-full bg-transparent text-sm outline-none resize-none placeholder:text-[var(--ig-secondary-text)]"
                    />
                    <div className="text-right text-[11px] text-[var(--ig-secondary-text)]">
                      {caption.length}/2,200
                    </div>
                  </div>

                  {mode === "post" && (
                    <>
                      <div className="border-t border-[var(--ig-elevated-separator)] pt-3">
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder={t.createModal.addLocation}
                          className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--ig-secondary-text)]"
                        />
                      </div>

                      <div className="border-t border-[var(--ig-elevated-separator)] pt-3">
                        <input
                          type="text"
                          value={altText}
                          onChange={(e) => setAltText(e.target.value)}
                          placeholder={t.createModal.altTextPlaceholder}
                          className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--ig-secondary-text)]"
                        />
                      </div>

                      <div className="border-t border-[var(--ig-elevated-separator)] pt-3 space-y-3 text-sm">
                        <label className="flex items-center justify-between cursor-pointer">
                          <span>{t.createModal.hideLikes}</span>
                          <input
                            type="checkbox"
                            checked={hideLikeCount}
                            onChange={(e) => setHideLikeCount(e.target.checked)}
                            className="accent-[var(--ig-primary-button)] w-4 h-4"
                          />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer">
                          <span>{t.createModal.turnOffComments}</span>
                          <input
                            type="checkbox"
                            checked={disableComments}
                            onChange={(e) => setDisableComments(e.target.checked)}
                            className="accent-[var(--ig-primary-button)] w-4 h-4"
                          />
                        </label>
                      </div>
                    </>
                  )}

                  {error && (
                    <p className="text-xs text-[var(--ig-destructive)]">{error}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
