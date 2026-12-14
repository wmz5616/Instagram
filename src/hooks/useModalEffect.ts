"use client";

import { useEffect } from "react";

let activeModalLocks = 0;
let savedOverflow = "";

/**
 * Shared modal/drawer lifecycle hook:
 * - Closes on Escape key press
 * - Reference-counted body scroll lock so nested modals restore cleanly
 */
export function useModalEffect(open: boolean, onClose?: () => void) {
  useEffect(() => {
    if (!open) return;

    if (activeModalLocks === 0) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    activeModalLocks += 1;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      activeModalLocks = Math.max(0, activeModalLocks - 1);
      if (activeModalLocks === 0) {
        document.body.style.overflow = savedOverflow;
      }
    };
  }, [open, onClose]);
}
