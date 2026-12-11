"use client";

import React from "react";

interface IgSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

/**
 * Pixel-accurate 2026 Instagram Prism 40x24 pill toggle switch:
 * - Track: 40x24px, borderRadius 16px, no border
 * - Thumb: 20x20px circle, 2px inset (translate-x-[2px] OFF, translate-x-[18px] ON)
 * - Light mode ON: #0C1014 track + #FFFFFF thumb
 * - Light mode OFF: #6A717A track + #FFFFFF thumb
 * - Dark mode ON: #F5F5F5 track + #0C1014 thumb
 * - Dark mode OFF: #363C44 track + #0C1014 thumb
 */
export function IgSwitch({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
}: IgSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex items-center shrink-0 w-[40px] h-[24px] rounded-[16px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ig-primary-button)] ${
        disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
      } ${
        checked
          ? "bg-[var(--ig-primary-text)]"
          : "bg-[var(--ig-switch-off-bg)]"
      }`}
    >
      <span
        className={`pointer-events-none block w-[20px] h-[20px] rounded-full transition-transform duration-200 ease-out bg-[var(--ig-primary-bg)] ${
          checked ? "translate-x-[18px]" : "translate-x-[2px]"
        }`}
      />
    </button>
  );
}
