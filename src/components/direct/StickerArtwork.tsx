"use client";

import React, { useId } from "react";
import { getStickerById } from "@/lib/chat-assets";

interface StickerArtworkProps {
  stickerId: string;
  size?: number;
  className?: string;
}

/**
 * Curated Instagram-style die-cut vector stickers.
 * Uses unique SVG gradient IDs via React useId() so multiple stickers on screen never collide.
 */
export function StickerArtwork({
  stickerId,
  size = 112,
  className = "",
}: StickerArtworkProps) {
  const uid = useId().replace(/:/g, "");
  const meta = getStickerById(stickerId);
  const label = meta?.label || stickerId;

  const renderGraphic = () => {
    switch (stickerId) {
      case "love-you":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF5F9E" />
                <stop offset="55%" stopColor="#FF2E63" />
                <stop offset="100%" stopColor="#D300C5" />
              </linearGradient>
            </defs>
            <path
              d="M60 104C56 100 18 74 18 46C18 29 31 18 45 18C53 18 57 22 60 27C63 22 67 18 75 18C89 18 102 29 102 46C102 74 64 100 60 104Z"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <path d="M35 37C35 31 41 27 46 28" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <circle cx="94" cy="24" r="5" fill="#FFD600" stroke="#FFF" strokeWidth="2.5" />
            <circle cx="24" cy="84" r="4" fill="#FF9ED2" stroke="#FFF" strokeWidth="2" />
            <rect x="22" y="54" width="76" height="24" rx="12" fill="#FFFFFF" />
            <text x="60" y="70" textAnchor="middle" fill="#E11D48" fontSize="12.5" fontWeight="900" fontFamily="system-ui, sans-serif">
              LOVE YOU
            </text>
          </>
        );

      case "omg-pop":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE033" />
                <stop offset="100%" stopColor="#FF7A00" />
              </linearGradient>
            </defs>
            <polygon
              points="60,8 73,28 97,18 92,43 114,56 93,71 102,95 76,91 64,112 50,91 24,98 30,73 8,60 29,44 21,20 46,27"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <text
              x="60"
              y="69"
              textAnchor="middle"
              fill="#111827"
              stroke="#FFFFFF"
              strokeWidth="4"
              paintOrder="stroke"
              fontSize="26"
              fontWeight="900"
              fontStyle="italic"
              fontFamily="system-ui, sans-serif"
            >
              OMG!
            </text>
          </>
        );

      case "lol-burst":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4A5DF9" />
                <stop offset="100%" stopColor="#9333EA" />
              </linearGradient>
            </defs>
            <rect
              x="12"
              y="26"
              width="96"
              height="68"
              rx="34"
              transform="rotate(-7 60 60)"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
            />
            <text
              x="60"
              y="72"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="32"
              fontWeight="900"
              letterSpacing="1"
              transform="rotate(-7 60 60)"
              fontFamily="system-ui, sans-serif"
            >
              LOL
            </text>
            <path d="M98 20L101 27L108 30L101 33L98 40L95 33L88 30L95 27Z" fill="#FFD600" />
            <circle cx="22" cy="92" r="5" fill="#38BDF8" stroke="#FFF" strokeWidth="2.5" />
          </>
        );

      case "hi-wave":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#0EA5E9" />
              </linearGradient>
            </defs>
            <path
              d="M22 30H98C104 30 108 34 108 40V76C108 82 104 86 98 86H52L30 102L34 86H22C16 86 12 82 12 76V40C12 34 16 30 22 30Z"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <text
              x="60"
              y="69"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="30"
              fontWeight="900"
              fontFamily="system-ui, sans-serif"
            >
              HI~
            </text>
            <circle cx="96" cy="24" r="6" fill="#FFD600" stroke="#FFF" strokeWidth="2.5" />
          </>
        );

      case "ok-sparkle":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="44" fill={`url(#g-${uid})`} stroke="#FFFFFF" strokeWidth="6" />
            <circle cx="60" cy="60" r="35" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="5 4" opacity="0.65" />
            <text
              x="60"
              y="72"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="32"
              fontWeight="900"
              fontFamily="system-ui, sans-serif"
            >
              OK!
            </text>
            <path d="M98 18L100 24L106 26L100 28L98 34L96 28L90 26L96 24Z" fill="#FFE033" />
          </>
        );

      case "fire-lit":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#FFE033" />
                <stop offset="50%" stopColor="#FF6B00" />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
            </defs>
            <path
              d="M62 12C76 30 96 44 96 70C96 92 80 106 60 106C40 106 24 92 24 70C24 53 34 40 43 32C42 42 46 47 50 49C49 32 54 20 62 12Z"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <path
              d="M60 56C69 65 75 73 75 83C75 93 68 99 60 99C52 99 45 93 45 83C45 73 51 65 60 56Z"
              fill="#FEF08A"
            />
            <rect x="28" y="76" width="64" height="22" rx="11" fill="#111827" stroke="#FFFFFF" strokeWidth="3" />
            <text x="60" y="91" textAnchor="middle" fill="#FFE033" fontSize="12" fontWeight="900" fontFamily="system-ui, sans-serif">
              SO LIT
            </text>
          </>
        );

      case "cat-heart":
        return (
          <>
            <path
              d="M28 46L24 20L46 33C51 31 55 30 60 30C65 30 69 31 74 33L96 20L92 46C97 53 100 61 100 70C100 91 82 104 60 104C38 104 20 91 20 70C20 61 23 53 28 46Z"
              fill="#FFF7ED"
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <path d="M29 44L26 24L44 35Z" fill="#FDA4AF" />
            <path d="M91 44L94 24L76 35Z" fill="#FDA4AF" />
            <circle cx="44" cy="63" r="5" fill="#1F2937" />
            <circle cx="76" cy="63" r="5" fill="#1F2937" />
            <circle cx="42.5" cy="61.5" r="1.8" fill="#FFFFFF" />
            <circle cx="74.5" cy="61.5" r="1.8" fill="#FFFFFF" />
            <ellipse cx="34" cy="72" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <ellipse cx="86" cy="72" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.7" />
            <path d="M55 71Q60 76 65 71" fill="none" stroke="#1F2937" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M60 95C58 93 46 86 46 79C46 75 49 72 53 72C56 72 58 74 60 76C62 74 64 72 67 72C71 72 74 75 74 79C74 86 62 93 60 95Z" fill="#FF2E63" />
          </>
        );

      case "bunny-yay":
        return (
          <>
            <ellipse cx="44" cy="30" rx="11" ry="22" transform="rotate(-12 44 30)" fill="#FCE7F3" stroke="#FFFFFF" strokeWidth="5" />
            <ellipse cx="76" cy="30" rx="11" ry="22" transform="rotate(12 76 30)" fill="#FCE7F3" stroke="#FFFFFF" strokeWidth="5" />
            <ellipse cx="44" cy="31" rx="5.5" ry="14" transform="rotate(-12 44 31)" fill="#F9A8D4" />
            <ellipse cx="76" cy="31" rx="5.5" ry="14" transform="rotate(12 76 31)" fill="#F9A8D4" />
            <circle cx="60" cy="70" r="34" fill="#FFF1F2" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M43 65Q48 59 53 65" fill="none" stroke="#1F2937" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M67 65Q72 59 77 65" fill="none" stroke="#1F2937" strokeWidth="3.2" strokeLinecap="round" />
            <ellipse cx="38" cy="73" rx="6" ry="3.5" fill="#FB7185" opacity="0.45" />
            <ellipse cx="82" cy="73" rx="6" ry="3.5" fill="#FB7185" opacity="0.45" />
            <path d="M54 74Q60 82 66 74" fill="#FB7185" />
            <rect x="33" y="88" width="54" height="20" rx="10" fill="#EC4899" stroke="#FFFFFF" strokeWidth="3" />
            <text x="60" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900" fontFamily="system-ui, sans-serif">
              YAY!
            </text>
          </>
        );

      case "bear-hug":
        return (
          <>
            <circle cx="32" cy="34" r="14" fill="#D97706" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="88" cy="34" r="14" fill="#D97706" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="32" cy="34" r="7" fill="#FDE68A" />
            <circle cx="88" cy="34" r="7" fill="#FDE68A" />
            <circle cx="60" cy="64" r="38" fill="#D97706" stroke="#FFFFFF" strokeWidth="6" />
            <ellipse cx="60" cy="72" rx="16" ry="12" fill="#FEF3C7" />
            <circle cx="45" cy="58" r="4.5" fill="#1F2937" />
            <circle cx="75" cy="58" r="4.5" fill="#1F2937" />
            <ellipse cx="60" cy="67" rx="5" ry="3.5" fill="#78350F" />
            <path d="M55 74Q60 79 65 74" fill="none" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="31" y="88" width="58" height="20" rx="10" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
            <text x="60" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="system-ui, sans-serif">
              HUG
            </text>
          </>
        );

      case "shiba-happy":
        return (
          <>
            <polygon points="24,48 26,18 48,34" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round" />
            <polygon points="96,48 94,18 72,34" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round" />
            <ellipse cx="60" cy="66" rx="40" ry="35" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M26 70C26 88 42 98 60 98C78 98 94 88 94 70C84 64 72 62 60 66C48 62 36 64 26 70Z" fill="#FFFBEB" />
            <ellipse cx="44" cy="49" rx="5" ry="3" fill="#FFFBEB" />
            <ellipse cx="76" cy="49" rx="5" ry="3" fill="#FFFBEB" />
            <path d="M40 61Q46 55 51 61" fill="none" stroke="#1F2937" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M69 61Q74 55 80 61" fill="none" stroke="#1F2937" strokeWidth="3.2" strokeLinecap="round" />
            <ellipse cx="60" cy="70" rx="5.5" ry="3.8" fill="#1F2937" />
            <path d="M53 78Q60 85 67 78" fill="none" stroke="#1F2937" strokeWidth="2.8" strokeLinecap="round" />
            <ellipse cx="34" cy="72" rx="6" ry="3.5" fill="#FB7185" opacity="0.55" />
            <ellipse cx="86" cy="72" rx="6" ry="3.5" fill="#FB7185" opacity="0.55" />
          </>
        );

      case "panda-cool":
        return (
          <>
            <circle cx="31" cy="33" r="14" fill="#111827" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="89" cy="33" r="14" fill="#111827" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="60" cy="64" r="38" fill="#F9FAFB" stroke="#FFFFFF" strokeWidth="6" />
            <rect x="28" y="48" width="28" height="19" rx="6" fill="#111827" />
            <rect x="64" y="48" width="28" height="19" rx="6" fill="#111827" />
            <rect x="55" y="54" width="10" height="4" fill="#111827" />
            <line x1="33" y1="53" x2="42" y2="53" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="69" y1="53" x2="78" y2="53" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="60" cy="73" rx="5" ry="3.2" fill="#111827" />
            <path d="M53 82Q60 86 68 80" fill="none" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" />
          </>
        );

      case "cloud-shy":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
            </defs>
            <path
              d="M34 90H88C100 90 108 82 108 71C108 61 100 53 90 52C88 37 75 26 60 26C47 26 36 34 32 46C20 47 12 56 12 68C12 80 22 90 34 90Z"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <circle cx="46" cy="63" r="4" fill="#0F172A" />
            <circle cx="74" cy="63" r="4" fill="#0F172A" />
            <ellipse cx="37" cy="70" rx="6" ry="3.5" fill="#F472B6" opacity="0.6" />
            <ellipse cx="83" cy="70" rx="6" ry="3.5" fill="#F472B6" opacity="0.6" />
            <path d="M55 70Q60 75 65 70" fill="none" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
          </>
        );

      case "good-night":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#312E81" />
                <stop offset="100%" stopColor="#1E1B4B" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="46" fill={`url(#g-${uid})`} stroke="#FFFFFF" strokeWidth="6" />
            <path
              d="M66 28C51 30 40 43 42 58C44 73 57 84 72 82C77 81 82 79 86 75C75 76 64 68 62 56C60 44 66 34 74 29C71 28 69 28 66 28Z"
              fill="#FDE047"
            />
            <circle cx="84" cy="40" r="3.5" fill="#FEF08A" />
            <circle cx="38" cy="36" r="2.5" fill="#FFFFFF" />
            <text x="60" y="96" textAnchor="middle" fill="#E0E7FF" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">
              ZZZ...
            </text>
          </>
        );

      case "miss-u":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A855F7" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
            </defs>
            <rect x="12" y="28" width="96" height="64" rx="22" fill={`url(#g-${uid})`} stroke="#FFFFFF" strokeWidth="6" />
            <text x="60" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="system-ui, sans-serif">
              MISS U
            </text>
            <path d="M98 22C96 18 90 18 88 22C86 18 80 18 78 22C78 28 88 34 88 34C88 34 98 28 98 22Z" fill="#FF2E63" stroke="#FFFFFF" strokeWidth="2.5" />
          </>
        );

      case "thank-you":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
            </defs>
            <rect x="12" y="26" width="96" height="68" rx="24" transform="rotate(4 60 60)" fill={`url(#g-${uid})`} stroke="#FFFFFF" strokeWidth="6" />
            <text
              x="60"
              y="70"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="28"
              fontWeight="900"
              transform="rotate(4 60 60)"
              fontFamily="system-ui, sans-serif"
            >
              THX!
            </text>
            <circle cx="24" cy="24" r="5" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
          </>
        );

      case "star-blush":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <polygon
              points="60,10 74,40 107,44 82,66 89,99 60,82 31,99 38,66 13,44 46,40"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="57" r="3.8" fill="#1F2937" />
            <circle cx="70" cy="57" r="3.8" fill="#1F2937" />
            <path d="M55 66Q60 71 65 66" fill="none" stroke="#1F2937" strokeWidth="2.6" strokeLinecap="round" />
            <ellipse cx="43" cy="64" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.65" />
            <ellipse cx="77" cy="64" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.65" />
          </>
        );

      case "cry-drama":
        return (
          <>
            <circle cx="60" cy="60" r="42" fill="#FDE047" stroke="#FFFFFF" strokeWidth="6" />
            <rect x="37" y="54" width="12" height="36" rx="6" fill="#38BDF8" />
            <rect x="71" y="54" width="12" height="36" rx="6" fill="#38BDF8" />
            <path d="M35 50H51" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
            <path d="M69 50H85" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="60" cy="76" rx="9" ry="7" fill="#1F2937" />
            <ellipse cx="60" cy="79" rx="5" ry="3" fill="#FB7185" />
          </>
        );

      case "heart-eyes":
        return (
          <>
            <circle cx="60" cy="60" r="42" fill="#FACC15" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M44 58C42 56 32 50 32 43C32 39 35 36 39 36C41 36 43 38 44 40C45 38 47 36 49 36C53 36 56 39 56 43C56 50 46 56 44 58Z" fill="#EF4444" />
            <path d="M76 58C74 56 64 50 64 43C64 39 67 36 71 36C73 36 75 38 76 40C77 38 79 36 81 36C85 36 88 39 88 43C88 50 78 56 76 58Z" fill="#EF4444" />
            <path d="M44 72Q60 88 76 72Z" fill="#1F2937" />
          </>
        );

      case "coffee-time":
        return (
          <>
            <path d="M46 28C46 20 52 18 52 12" stroke="#9CA3AF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M64 28C64 20 70 18 70 12" stroke="#9CA3AF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M84 52H95C102 52 106 57 106 64C106 71 102 76 95 76H84" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
            <path d="M84 52H95C102 52 106 57 106 64C106 71 102 76 95 76H84" fill="none" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
            <path d="M24 40H86L80 94C79 100 74 104 68 104H42C36 104 31 100 30 94L24 40Z" fill="#FEF3C7" stroke="#FFFFFF" strokeWidth="6" strokeLinejoin="round" />
            <rect x="27" y="58" width="56" height="22" rx="4" fill="#92400E" />
            <text x="55" y="73" textAnchor="middle" fill="#FEF3C7" fontSize="11.5" fontWeight="900" fontFamily="system-ui, sans-serif">
              CAFE
            </text>
          </>
        );

      case "cheers-party":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F43F5E" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="45" fill={`url(#g-${uid})`} stroke="#FFFFFF" strokeWidth="6" />
            <path d="M36 34H54L50 60C49 66 41 66 40 60L36 34Z" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="45" y1="64" x2="45" y2="82" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="38" y1="82" x2="52" y2="82" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <path d="M66 34H84L80 60C79 66 71 66 70 60L66 34Z" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="2.5" />
            <line x1="75" y1="64" x2="75" y2="82" stroke="#FFFFFF" strokeWidth="3" />
            <line x1="68" y1="82" x2="82" y2="82" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="26" r="4" fill="#FFFFFF" />
          </>
        );

      case "slay-crown":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#F97316" />
              </linearGradient>
            </defs>
            <path
              d="M18 82L24 34L46 54L60 22L74 54L96 34L102 82C102 88 97 92 91 92H29C23 92 18 88 18 82Z"
              fill={`url(#g-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <rect x="28" y="67" width="64" height="20" rx="10" fill="#111827" />
            <text x="60" y="81" textAnchor="middle" fill="#FDE047" fontSize="12.5" fontWeight="900" fontFamily="system-ui, sans-serif">
              SLAY
            </text>
          </>
        );

      case "music-vibe":
        return (
          <>
            <defs>
              <linearGradient id={`g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="100%" stopColor="#4A5DF9" />
              </linearGradient>
            </defs>
            <rect x="14" y="18" width="92" height="84" rx="28" fill={`url(#g-${uid})`} stroke="#FFFFFF" strokeWidth="6" />
            <path d="M52 72V38L80 32V66" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="44" cy="74" r="9" fill="#FFFFFF" />
            <circle cx="72" cy="68" r="9" fill="#FFFFFF" />
            <text x="60" y="95" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="900" fontFamily="system-ui, sans-serif">
              VIBE
            </text>
          </>
        );

      case "flower-bloom":
        return (
          <>
            <circle cx="60" cy="30" r="20" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="88" cy="50" r="20" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="77" cy="83" r="20" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="43" cy="83" r="20" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="32" cy="50" r="20" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="5" />
            <circle cx="60" cy="59" r="19" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="54" cy="57" r="2.6" fill="#1F2937" />
            <circle cx="66" cy="57" r="2.6" fill="#1F2937" />
            <path d="M56 63Q60 67 64 63" fill="none" stroke="#1F2937" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case "rainbow-luck":
      default:
        return (
          <>
            <path d="M18 82A42 42 0 0 1 102 82" fill="none" stroke="#FFFFFF" strokeWidth="28" strokeLinecap="round" />
            <path d="M20 82A40 40 0 0 1 100 82" fill="none" stroke="#EF4444" strokeWidth="10" strokeLinecap="round" />
            <path d="M28 82A32 32 0 0 1 92 82" fill="none" stroke="#F59E0B" strokeWidth="9" strokeLinecap="round" />
            <path d="M36 82A24 24 0 0 1 84 82" fill="none" stroke="#10B981" strokeWidth="8" strokeLinecap="round" />
            <path d="M44 82A16 16 0 0 1 76 82" fill="none" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round" />
            <circle cx="24" cy="84" r="12" fill="#FFFFFF" />
            <circle cx="96" cy="84" r="12" fill="#FFFFFF" />
            <path d="M60 16L62 22L68 24L62 26L60 32L58 26L52 24L58 22Z" fill="#FDE047" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label}
      className={`select-none shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.22)] ${className}`}
    >
      {renderGraphic()}
    </svg>
  );
}
