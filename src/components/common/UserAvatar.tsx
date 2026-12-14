"use client";

import React from "react";

interface UserAvatarProps {
  src: string;
  alt: string;
  size?: number;
  hasStory?: boolean;
  hasUnreadStory?: boolean;
  className?: string;
  onClick?: () => void;
}

export function UserAvatar({
  src,
  alt,
  size = 32,
  hasStory = false,
  hasUnreadStory = false,
  className = "",
  onClick,
}: UserAvatarProps) {
  const hasImage = Boolean(src && src.trim());
  const avatarVisual = hasImage ? (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="rounded-full object-cover select-none block shrink-0 bg-[var(--ig-highlight-bg)]"
    />
  ) : (
    <div
      role="img"
      aria-label={alt}
      style={{ width: size, height: size }}
      className="rounded-full select-none shrink-0 bg-[var(--ig-secondary-bg)] text-[var(--ig-secondary-text)] flex items-center justify-center overflow-hidden"
    >
      <svg
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <circle cx="12" cy="8.5" r="4.2" />
        <path d="M4.2 20.4c.8-3.8 3.8-6.2 7.8-6.2s7 2.4 7.8 6.2c.1.5-.3.9-.8.9H5c-.5 0-.9-.4-.8-.9Z" />
      </svg>
    </div>
  );

  if (hasStory) {
    return (
      <div
        onClick={onClick}
        className={`inline-flex items-center justify-center shrink-0 ${
          hasUnreadStory ? "ig-story-ring" : "ig-story-ring-seen"
        } ${onClick ? "cursor-pointer" : ""} ${className}`}
      >
        <div className="ig-story-ring-inner">{avatarVisual}</div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden border border-[var(--ig-subtle-border)] ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {avatarVisual}
    </div>
  );
}
