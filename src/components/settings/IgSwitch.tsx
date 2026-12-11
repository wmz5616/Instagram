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
 * - Dark mode ON:  solid #F8F9F9 track + right #0C1014 20x20 thumb
 * - Dark mode OFF: #2B3036 bordered track + left #0C1014 20x20 thumb
 * - Light mode ON: solid #0C1014 track + right #FFFFFF 20x20 thumb
 * - Light mode OFF: #DBDFE4 track + left #FFFFFF 20x20 thumb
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
          ? "bg-[var(--ig-primary-text)] border border-transparent"
          : "bg-[var(--ig-switch-off-bg,rgba(128,128,128,0.28))] border border-[var(--ig-switch-off-border,rgba(168,168,168,0.35))]"
      }`}
    >
      <span
        className={`pointer-events-none block w-[18px] h-[18px] rounded-full transition-transform duration-200 ease-out bg-[var(--ig-primary-bg)] ${
          checked ? "translate-x-[18px]" : "translate-x-[2px]"
        }`}
      />
    </button>
  );
}
