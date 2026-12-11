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
  const img = (
    <img
      src={src || "/uploads/seed/avatars/jennie.jpg"}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="rounded-full object-cover select-none block shrink-0 bg-[var(--ig-highlight-bg)]"
    />
  );

  if (hasStory) {
    return (
      <div
        onClick={onClick}
        className={`inline-flex items-center justify-center shrink-0 ${
          hasUnreadStory ? "ig-story-ring" : "ig-story-ring-seen"
        } ${onClick ? "cursor-pointer" : ""} ${className}`}
      >
        <div className="ig-story-ring-inner">{img}</div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden border border-black/10 ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {img}
    </div>
  );
}
