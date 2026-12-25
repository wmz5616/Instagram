"use client";

import React from "react";
import Link from "next/link";

export function RichCaption({ text }: { text: string }) {
  const parts = text.split(/(#[a-zA-Z0-9_\u4e00-\u9fa5]+|@[a-zA-Z0-9._]+)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("#") && part.length > 1) {
          const tag = part.slice(1).toLowerCase();
          return (
            <Link
              key={idx}
              href={`/explore/tags/${encodeURIComponent(tag)}`}
              className="text-[var(--ig-link-text)] hover:underline"
            >
              {part}
            </Link>
          );
        }
        if (part.startsWith("@") && part.length > 1) {
          const username = part.slice(1);
          return (
            <Link
              key={idx}
              href={`/${encodeURIComponent(username)}`}
              className="text-[var(--ig-link-text)] hover:underline"
            >
              {part}
            </Link>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
