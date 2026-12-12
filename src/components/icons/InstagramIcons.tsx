import React from "react";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  active?: boolean;
}

/**
 * Official 2026 Instagram geometric wordmark SVG (verbatim from instagram.com mobile header)
 */
export function InstagramWordmark({
  className = "",
  height = 26,
}: {
  className?: string;
  height?: number;
}) {
  const width = Math.round((height * 600) / 150);
  return (
    <svg
      aria-label="Instagram"
      className={className}
      width={width}
      height={height}
      viewBox="0 0 600 150"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon points="0 106.31 15.08 106.31 15.08 8.46 0 11.82 0 106.31" />
      <path d="M116.77,35.06h0c-5.3,19.69-12.18,38.75-20.69,56.21-1.6,3.2-2.88,4.33-4.65,4.33-1.6,0-2.73-.96-2.73-3.36v-28.03c0-17.78-9.14-29.95-26.14-29.95-8.83,0-16.2,4.16-20.21,11.69v-10.25h-14.28v70.62h14.28v-40.84c0-11.05,7.06-19.37,16.84-19.37,9.13,0,15.23,6.57,15.23,19.22v27.23c0,10.09,5.61,15.05,15.72,15.06,8.34,0,13.47-3.53,17.48-11.69,6.74-13.94,12.83-29.63,17.32-45.33,8.18,14.73,21.97,21.94,21.97,33.47,0,5.93-4.01,11.86-13.63,11.86-5.3,0-10.11-2.4-13.31-5.13l-5.77,11.53c4.01,3.04,11.55,5.6,19.09,5.6,17.32,0,27.43-10.73,27.43-24.19,0-19.06-23.42-29.47-28.23-48.68h-15.72Z" />
      <path d="M201.46,92.08c-2.72,1.76-5.12,2.56-7.85,2.56h0c-4.97-.01-7.7-3.05-7.7-8.34v-37.79h16.52v-12.81h-16.52V14.72l-14.28,3.04v17.94h-14.59v12.81h14.59v40.2c0,10.88,7.22,18.58,19.89,18.58,6.73,0,11.55-1.92,15.55-4.48h0l-5.6-10.71Z" />
      <path d="M575.46,34.23c-9.95,0-17.98,4.32-21.82,12.01-3.85-7.52-11.22-12.01-21.33-12.01-8.18,0-15.07,3.69-18.6,10.26v-8.81h-14.28v70.63h14.28v-44.51c0-8.97,6.41-15.7,15.23-15.7,8.02,0,13.63,5.44,13.63,16.01v44.2h14.28v-44.52c0-8.97,6.1-15.7,15.08-15.7,8.02,0,13.79,5.44,13.79,16.01v44.2h14.28v-45.49c0-15.86-8.82-26.58-24.54-26.58Z" />
      <path d="M263.52,43.37c-5.93-6.09-14.12-9.29-23.26-9.29-19.09,0-33.2,16.01-33.2,36.83s14.12,36.99,33.2,36.99c9.46,0,17.49-3.85,23.26-10.09v8.49h14.28V35.69h-14.28v7.69ZM242.35,95.42c-11.71,0-21.17-9.61-21.17-24.5s9.62-24.34,21.17-24.34,21.17,9.45,21.17,24.34-9.46,24.5-21.17,24.5Z" />
      <path d="M472.66,43.37h-.01c-5.93-6.09-14.12-9.29-23.26-9.29-19.09,0-33.2,16.01-33.2,36.83,0,6.39,1.32,12.32,3.68,17.47-4.5,4.85-9.42,7.04-14.74,7.04-8.19,0-13.47-4.97-13.47-15.05s5.61-21.95,18.12-32.36l-6.41-12.33h-36.72v12.81h25.98c-8.98,9.93-14.76,22.42-14.76,33.79,0,16.5,10.91,25.63,25.82,25.63,8.6,0,16.92-3.83,22.41-10.14,5.88,6.33,14,10.14,23.3,10.14,9.3,0,17.49-3.85,23.26-10.09v8.49h14.28V35.69h-14.28v7.69ZM451.49,95.42c-11.71,0-21.17-9.61-21.17-24.5s9.62-24.34,21.17-24.34c11.55,0,21.17,9.45,21.17,24.34s-9.46,24.5-21.17,24.5Z" />
      <path d="M344.18,43.36c-5.93-6.09-13.96-9.29-22.93-9.29-18.92,0-33.52,15.53-33.52,36.99,0,19.06,12.04,33.79,28.23,36.36-7.38,4.32-10.75,8.98-10.75,16.02,0,10.09,8.34,18.1,23.26,18.1,19.72,0,29.99-13.46,29.99-30.91V35.67h-14.28v7.69ZM344.18,112.08c0,11.69-6.9,17.13-14.92,17.13-7.22,0-10.59-4.17-10.59-8.49s2.73-9.77,14.76-15.21c4.17-1.92,7.87-4.49,10.75-7.69v14.26ZM323.02,95.42c-11.7,0-21.17-9.61-21.17-24.5,0-14.89,9.62-24.34,21.17-24.34,11.55,0,21.17,9.45,21.17,24.34s-9.46,24.5-21.17,24.5Z" />
    </svg>
  );
}

/**
 * Official 2026 Mobile Back Arrow (<-) used in Direct Inbox header
 */
export function BackArrowIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <line x1="2.909" x2="22.001" y1="12.004" y2="12.004" />
      <polyline points="9.276 4.726 2.001 12.004 9.276 19.274" />
    </svg>
  );
}

/**
 * Official 2026 Instagram Camera Logo (top-left of sidebar)
 */
export function InstagramLogoIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-label="Instagram" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M12 2.982c2.937 0 3.285.011 4.445.064a6.087 6.087 0 0 1 2.042.379 3.408 3.408 0 0 1 1.265.823 3.408 3.408 0 0 1 .823 1.265 6.087 6.087 0 0 1 .379 2.042c.053 1.16.064 1.508.064 4.445s-.011 3.285-.064 4.445a6.087 6.087 0 0 1-.379 2.042 3.643 3.643 0 0 1-2.088 2.088 6.087 6.087 0 0 1-2.042.379c-1.16.053-1.508.064-4.445.064s-3.285-.011-4.445-.064a6.087 6.087 0 0 1-2.043-.379 3.408 3.408 0 0 1-1.264-.823 3.408 3.408 0 0 1-.823-1.265 6.087 6.087 0 0 1-.379-2.042c-.053-1.16-.064-1.508-.064-4.445s.011-3.285.064-4.445a6.087 6.087 0 0 1 .379-2.042 3.408 3.408 0 0 1 .823-1.265 3.408 3.408 0 0 1 1.265-.823 6.087 6.087 0 0 1 2.042-.379c1.16-.053 1.508-.064 4.445-.064M12 1c-2.987 0-3.362.013-4.535.066a8.074 8.074 0 0 0-2.67.511 5.392 5.392 0 0 0-1.949 1.27 5.392 5.392 0 0 0-1.269 1.948 8.074 8.074 0 0 0-.51 2.67C1.012 8.638 1 9.013 1 12s.013 3.362.066 4.535a8.074 8.074 0 0 0 .511 2.67 5.392 5.392 0 0 0 1.27 1.949 5.392 5.392 0 0 0 1.948 1.269 8.074 8.074 0 0 0 2.67.51C8.638 22.988 9.013 23 12 23s3.362-.013 4.535-.066a8.074 8.074 0 0 0 2.67-.511 5.625 5.625 0 0 0 3.218-3.218 8.074 8.074 0 0 0 .51-2.67C22.988 15.362 23 14.987 23 12s-.013-3.362-.066-4.535a8.074 8.074 0 0 0-.511-2.67 5.392 5.392 0 0 0-1.27-1.949 5.392 5.392 0 0 0-1.948-1.269 8.074 8.074 0 0 0-2.67-.51C15.362 1.012 14.987 1 12 1Zm0 5.351A5.649 5.649 0 1 0 17.649 12 5.649 5.649 0 0 0 12 6.351Zm0 9.316A3.667 3.667 0 1 1 15.667 12 3.667 3.667 0 0 1 12 15.667Zm5.872-10.859a1.32 1.32 0 1 0 1.32 1.32 1.32 1.32 0 0 0-1.32-1.32Z" />
    </svg>
  );
}

/**
 * Official 2026 Instagram Gradient Camera Glyph (used on Login / Register pages)
 */
export function InstagramGradientIcon({ size = 56, className = "", ...props }: IconProps) {
  const gradId = React.useId();
  return (
    <svg aria-label="Instagram" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <defs>
        <radialGradient id={gradId} cx="28%" cy="100%" r="120%">
          <stop offset="0%" stopColor="#FFD600" />
          <stop offset="25%" stopColor="#FF7A00" />
          <stop offset="55%" stopColor="#FF0069" />
          <stop offset="82%" stopColor="#D300C5" />
          <stop offset="100%" stopColor="#7638FA" />
        </radialGradient>
      </defs>
      <path
        fill={`url(#${gradId})`}
        d="M12 2.982c2.937 0 3.285.011 4.445.064a6.087 6.087 0 0 1 2.042.379 3.408 3.408 0 0 1 1.265.823 3.408 3.408 0 0 1 .823 1.265 6.087 6.087 0 0 1 .379 2.042c.053 1.16.064 1.508.064 4.445s-.011 3.285-.064 4.445a6.087 6.087 0 0 1-.379 2.042 3.643 3.643 0 0 1-2.088 2.088 6.087 6.087 0 0 1-2.042.379c-1.16.053-1.508.064-4.445.064s-3.285-.011-4.445-.064a6.087 6.087 0 0 1-2.043-.379 3.408 3.408 0 0 1-1.264-.823 3.408 3.408 0 0 1-.823-1.265 6.087 6.087 0 0 1-.379-2.042c-.053-1.16-.064-1.508-.064-4.445s.011-3.285.064-4.445a6.087 6.087 0 0 1 .379-2.042 3.408 3.408 0 0 1 .823-1.265 3.408 3.408 0 0 1 1.265-.823 6.087 6.087 0 0 1 2.042-.379c1.16-.053 1.508-.064 4.445-.064M12 1c-2.987 0-3.362.013-4.535.066a8.074 8.074 0 0 0-2.67.511 5.392 5.392 0 0 0-1.949 1.27 5.392 5.392 0 0 0-1.269 1.948 8.074 8.074 0 0 0-.51 2.67C1.012 8.638 1 9.013 1 12s.013 3.362.066 4.535a8.074 8.074 0 0 0 .511 2.67 5.392 5.392 0 0 0 1.27 1.949 5.392 5.392 0 0 0 1.948 1.269 8.074 8.074 0 0 0 2.67.51C8.638 22.988 9.013 23 12 23s3.362-.013 4.535-.066a8.074 8.074 0 0 0 2.67-.511 5.625 5.625 0 0 0 3.218-3.218 8.074 8.074 0 0 0 .51-2.67C22.988 15.362 23 14.987 23 12s-.013-3.362-.066-4.535a8.074 8.074 0 0 0-.511-2.67 5.392 5.392 0 0 0-1.27-1.949 5.392 5.392 0 0 0-1.948-1.269 8.074 8.074 0 0 0-2.67-.51C15.362 1.012 14.987 1 12 1Zm0 5.351A5.649 5.649 0 1 0 17.649 12 5.649 5.649 0 0 0 12 6.351Zm0 9.316A3.667 3.667 0 1 1 15.667 12 3.667 3.667 0 0 1 12 15.667Zm5.872-10.859a1.32 1.32 0 1 0 1.32 1.32 1.32 1.32 0 0 0-1.32-1.32Z"
      />
    </svg>
  );
}

/**
 * Official Meta Infinity Wordmark SVG (used in Login / Register footer)
 */
export function MetaWordmarkIcon({ className = "", height = 14 }: { className?: string; height?: number }) {
  return (
    <span className={`inline-flex items-center gap-1.5 select-none ${className}`} aria-label="Meta">
      <svg
        width={Math.round(height * 1.45)}
        height={height}
        viewBox="0 0 28 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M2.2 12.2C2.2 7.5 4.8 3.2 8.2 3.2C10.5 3.2 12.1 5 14 8.1C15.9 5 17.5 3.2 19.8 3.2C23.2 3.2 25.8 7.5 25.8 12.2C25.8 14.6 24.3 15.8 22.4 15.8C20.2 15.8 18.6 13.7 16.4 10.1L14 6.2L11.6 10.1C9.4 13.7 7.8 15.8 5.6 15.8C3.7 15.8 2.2 14.6 2.2 12.2Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-semibold tracking-[-0.01em]" style={{ fontSize: `${height}px`, lineHeight: 1 }}>
        Meta
      </span>
    </span>
  );
}

/**
 * Official 2026 Home Icon (Active Filled / Inactive Outline)
 */
export function HomeIcon({ size = 24, active = false, className = "", ...props }: IconProps) {
  if (active) {
    return (
      <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
        <path d="m21.762 8.786-7-6.68a3.994 3.994 0 0 0-5.524 0l-7 6.681A4.017 4.017 0 0 0 1 11.68V19c0 2.206 1.794 4 4 4h3.005a1 1 0 0 0 1-1v-7.003a2.997 2.997 0 0 1 5.994 0V22a1 1 0 0 0 1 1H19c2.206 0 4-1.794 4-4v-7.32a4.02 4.02 0 0 0-1.238-2.894Z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="m21.762 8.786-7-6.68C13.266.68 10.734.68 9.238 2.106l-7 6.681A4.017 4.017 0 0 0 1 11.68V20c0 1.654 1.346 3 3 3h5.005a1 1 0 0 0 1-1L10 15c0-1.103.897-2 2-2 1.09 0 1.98.877 2 1.962L13.999 22a1 1 0 0 0 1 1H20c1.654 0 3-1.346 3-3v-8.32a4.021 4.021 0 0 0-1.238-2.894ZM21 20a1 1 0 0 1-1 1h-4.001L16 15c0-2.206-1.794-4-4-4s-4 1.794-4 4l.005 6H4a1 1 0 0 1-1-1v-8.32c0-.543.226-1.07.62-1.447l7-6.68c.747-.714 2.013-.714 2.76 0l7 6.68c.394.376.62.904.62 1.448V20Z" />
    </svg>
  );
}

/**
 * Official 2026 Reels Icon (NEW Squircle Play Outline / Filled)
 */
export function ReelsIcon({ size = 24, active = false, className = "", ...props }: IconProps) {
  if (active) {
    return (
      <svg aria-label="Reels" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
        <path d="M11.5.498c1.594 0 3.685-.097 5.493.602v.001a5.532 5.532 0 0 1 2.042 1.313c.543.536.922 1.08 1.22 1.742l.123.292.007.018c.185.495.398 1.182.495 2.273l.034.493v.007c.027.632.049 1.826.063 2.847.008.513.013.99.017 1.336l.004.413.002.113v.098l-.002.113-.004.412-.017 1.336a124.521 124.521 0 0 1-.063 2.847c-.058 1.386-.306 2.21-.536 2.792l-.001-.001a5.468 5.468 0 0 1-1.331 2.023 5.686 5.686 0 0 1-2.054 1.324l-.016.007c-.571.209-1.393.453-2.791.522h-.007c-1.196.05-.558.074-2.678.074-1.055 0-1.457-.022-2.698-.074-1.4-.058-2.23-.302-2.816-.529a5.533 5.533 0 0 1-2.042-1.313 5.62 5.62 0 0 1-1.342-2.034l-.007-.017c-.212-.566-.46-1.382-.53-2.767v-.007c-.028-.635-.044-1.831-.053-2.852-.005-.514-.007-.99-.01-1.337l-.001-.412L2 12.04v-.086l.001-.113.002-.413c.002-.347.004-.824.009-1.337.009-1.02.025-2.217.052-2.852.059-1.387.307-2.21.538-2.792a5.532 5.532 0 0 1 1.342-2.033A5.686 5.686 0 0 1 5.998 1.09l.017-.006C7.844.416 9.875.498 11.5.498Zm-1.3 7.698A1.47 1.47 0 0 0 8 9.472v5.037a1.47 1.47 0 0 0 2.2 1.276l4.406-2.519c.99-.562.99-1.989 0-2.551L10.2 8.196Z" />
      </svg>
    );
  }
  return (
    <svg aria-label="Reels" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path clipRule="evenodd" d="M7 9.473c0-1.887 2.041-3.089 3.694-2.144h.001L15.1 9.845c1.664.945 1.665 3.343.002 4.29l-4.407 2.517C9.042 17.598 7 16.397 7 14.509V9.473Zm2.702-.408A.47.47 0 0 0 9 9.473v5.036a.47.47 0 0 0 .703.407L14.11 12.4l.002-.002a.467.467 0 0 0 0-.813h-.002l-4.408-2.52Z" fillRule="evenodd" />
      <path clipRule="evenodd" d="M11.5.497c1.594 0 3.685-.096 5.493.603v.001a5.531 5.531 0 0 1 2.042 1.312c.543.537.922 1.08 1.22 1.743l.123.292.007.017c.185.496.398 1.182.495 2.274l.034.493v.007c.027.631.049 1.825.063 2.846.008.514.013.99.017 1.336l.004.413.002.114v.097l-.002.114-.004.412-.017 1.336a124.508 124.508 0 0 1-.063 2.846c-.058 1.387-.306 2.211-.536 2.792h-.001a5.467 5.467 0 0 1-1.331 2.023 5.686 5.686 0 0 1-2.054 1.324l-.016.007c-.571.208-1.393.453-2.791.521h-.007c-1.196.05-.558.074-2.678.074-1.055 0-1.457-.021-2.698-.074-1.4-.057-2.23-.302-2.816-.528a5.533 5.533 0 0 1-2.042-1.314 5.618 5.618 0 0 1-1.342-2.034l-.007-.016c-.212-.567-.46-1.382-.53-2.768v-.007a106.28 106.28 0 0 1-.053-2.851c-.005-.514-.007-.99-.01-1.337l-.001-.412L2 12.039v-.085l.001-.114.002-.413c.002-.347.004-.823.009-1.337.009-1.02.025-2.217.052-2.851.059-1.387.307-2.211.538-2.792a5.531 5.531 0 0 1 1.342-2.034A5.686 5.686 0 0 1 5.998 1.09l.017-.006C7.844.415 9.875.497 11.5.497Zm0 2c-1.78 0-3.381-.052-4.799.465a3.686 3.686 0 0 0-1.351.874 3.543 3.543 0 0 0-.887 1.342l-.002.005c-.152.384-.35.989-.398 2.14v.003c-.025.593-.042 1.754-.051 2.783-.005.51-.007.984-.01 1.329l-.001.41L4 11.96v.072l.001.112.002.41c.002.345.004.819.009 1.33.01 1.028.026 2.189.051 2.782.058 1.134.25 1.744.399 2.143l.082.197c.198.445.438.786.806 1.15.363.359.708.6 1.149.788l.195.078.014.005c.392.151 1.006.348 2.177.395 1.245.053 1.609.072 2.615.072 2.063 0 1.306-.017 2.586-.072l.415-.027c.9-.077 1.42-.242 1.775-.371a3.69 3.69 0 0 0 1.364-.878c.415-.41.672-.795.873-1.323l.005-.014c.152-.384.35-.988.398-2.14v-.003c.026-.596.047-1.76.061-2.788.008-.51.013-.984.017-1.329l.005-.41.001-.113v-.06l-.001-.112c0-.097-.003-.238-.005-.41l-.017-1.33a123.572 123.572 0 0 0-.061-2.782c-.058-1.148-.254-1.76-.403-2.16a3.62 3.62 0 0 0-.884-1.336 3.54 3.54 0 0 0-1.345-.865l-.012-.005c-1.374-.53-2.998-.469-4.772-.469Z" fillRule="evenodd" />
    </svg>
  );
}

/**
 * Official 2026 Messages / Direct Icon (NEW Paper Plane Outline / Filled)
 */
export function MessengerIcon({ size = 24, active = false, className = "", ...props }: IconProps) {
  if (active) {
    return (
      <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
        <path d="M22.513 3.576C21.826 2.552 20.617 2 19.384 2H4.621c-1.474 0-2.878.818-3.46 2.173-.6 1.398-.297 2.935.784 3.997l3.359 3.295a1 1 0 0 0 1.195.156l8.522-4.849a1 1 0 1 1 .988 1.738l-8.526 4.851a1 1 0 0 0-.477 1.104l1.218 5.038c.343 1.418 1.487 2.534 2.927 2.766.208.034.412.051.616.051 1.26 0 2.401-.644 3.066-1.763l7.796-13.118a3.572 3.572 0 0 0-.116-3.863Z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M13.973 20.046 21.77 6.928C22.8 5.195 21.55 3 19.535 3H4.466C2.138 3 .984 5.825 2.646 7.456l4.842 4.752 1.723 7.121c.548 2.266 3.571 2.721 4.762.717Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
      <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="7.488" x2="15.515" y1="12.208" y2="7.641" />
    </svg>
  );
}

/**
 * Official 2026 Share Icon (identical paper plane)
 */
export function ShareIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M13.973 20.046 21.77 6.928C22.8 5.195 21.55 3 19.535 3H4.466C2.138 3 .984 5.825 2.646 7.456l4.842 4.752 1.723 7.121c.548 2.266 3.571 2.721 4.762.717Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
      <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="7.488" x2="15.515" y1="12.208" y2="7.641" />
    </svg>
  );
}

/**
 * Official 2026 Search Icon
 */
export function SearchIcon({ size = 24, active = false, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path
        d="M19 10.5A8.5 8.5 0 1 1 10.5 2a8.5 8.5 0 0 1 8.5 8.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={active ? "3" : "2"}
      />
      <line
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={active ? "3" : "2"}
        x1="16.511"
        x2="22"
        y1="16.511"
        y2="22"
      />
    </svg>
  );
}

/**
 * Explore Compass (retained for mobile/auxiliary use)
 */
export function ExploreIcon({ size = 24, active = false, className = "", ...props }: IconProps) {
  if (active) {
    return (
      <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
        <path d="M13.173 13.164 14.664 9.33l-3.834 1.491 2.343 2.343ZM12.001.5a11.5 11.5 0 1 0 11.5 11.5A11.513 11.513 0 0 0 12.001.5Zm5.35 7.443-2.478 6.36a1 1 0 0 1-.57.57l-6.36 2.478a1 1 0 0 1-1.294-1.294l2.478-6.36a1 1 0 0 1 .57-.57l6.36-2.478a1 1 0 0 1 1.294 1.294Z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <polygon points="13.941 13.953 7.581 16.424 10.06 10.056 16.42 7.585 13.941 13.953" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      <polygon fill="currentColor" fillRule="evenodd" points="10.06 10.056 13.949 13.945 7.581 16.424 10.06 10.056" />
      <circle cx="12.001" cy="12.005" r="10.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

/**
 * Official 2026 Heart Icon (Outline / Filled)
 */
export function HeartIcon({
  size = 24,
  active = false,
  red = false,
  className = "",
  ...props
}: IconProps & { red?: boolean }) {
  if (active) {
    return (
      <svg aria-hidden="true" fill={red ? "#FF3040" : "currentColor"} height={size} width={size} viewBox="0 0 48 48" className={className} {...props}>
        <path d="M34.6 3.1c-4.5 0-7.9 1.8-10.6 5.6-2.7-3.7-6.1-5.5-10.6-5.5C6 3.1 0 9.6 0 17.6c0 7.3 5.4 12 10.6 16.5.6.5 1.3 1.1 1.9 1.7l2.3 2c4.4 3.9 6.6 5.9 7.6 6.5.5.3 1.1.5 1.6.5s1.1-.2 1.6-.5c1-.6 2.8-2.2 7.8-6.8l2-1.8c.7-.6 1.3-1.2 2-1.7C42.7 29.6 48 25 48 17.6c0-8-6-14.5-13.4-14.5z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938m0-2a6.04 6.04 0 0 0-4.797 2.127 6.052 6.052 0 0 0-4.787-2.127A6.985 6.985 0 0 0 .5 9.122c0 3.61 2.55 5.827 5.015 7.97.283.246.569.494.853.747l1.027.918a44.998 44.998 0 0 0 3.518 3.018 2 2 0 0 0 2.174 0 45.263 45.263 0 0 0 3.626-3.115l.922-.824c.293-.26.59-.519.885-.774 2.334-2.025 4.98-4.32 4.98-7.94a6.985 6.985 0 0 0-6.708-7.218Z" />
    </svg>
  );
}

/**
 * Official 2026 Create Icon (NEW Clean Plus)
 */
export function CreateIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M21 11h-8V3a1 1 0 1 0-2 0v8H3a1 1 0 1 0 0 2h8v8a1 1 0 1 0 2 0v-8h8a1 1 0 1 0 0-2Z" />
    </svg>
  );
}

/**
 * Official 2026 Create Menu -> Post (帖子) 9-Grid Outline Icon (verbatim from instagram.com)
 */
export function CreatePostGridIcon({ size = 22, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="9.015" x2="9.015" y1="3" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="14.985" x2="14.985" y1="3" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="21" x2="3" y1="9.015" y2="9.015" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="21" x2="3" y1="14.985" y2="14.985" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Official 2026 Create Menu -> Story (快拍) Dashed-Circle-Plus Icon (verbatim from instagram.com)
 */
export function CreateStoryDashedIcon({ size = 22, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path
        d="M3.914 5.32q.338-.406.714-.778m-3.122 7.855a9.903 9.903 0 0 1-.007-.386 10.49 10.49 0 0 1 .517-3.265m3.242 11.337a10.568 10.568 0 0 1-2.89-3.864m14.482 5.109a10.535 10.535 0 0 1-8.162.649M12.001 1.51a10.505 10.505 0 0 1 7.926 17.392"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="12" x2="12" y1="8.006" y2="16.006" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" x2="8" y1="12.006" y2="12.006" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Official 2026 More Icon (3 Rounded Horizontal Bars)
 */
export function MoreMenuIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M3.5 6.5h17a1.5 1.5 0 0 0 0-3h-17a1.5 1.5 0 0 0 0 3Zm17 4h-17a1.5 1.5 0 0 0 0 3h17a1.5 1.5 0 0 0 0-3Zm0 7h-17a1.5 1.5 0 0 0 0 3h17a1.5 1.5 0 0 0 0-3Z" />
    </svg>
  );
}

/**
 * Official 2026 "Also from Meta" Icon (3 Rounded Squares)
 */
export function AlsoFromMetaIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M9.5 11h5c1.379 0 2.5-1.122 2.5-2.5v-5C17 2.122 15.879 1 14.5 1h-5A2.503 2.503 0 0 0 7 3.5v5C7 9.878 8.12 11 9.5 11ZM9 3.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-5ZM8.499 13h-5a2.503 2.503 0 0 0-2.5 2.5v5c0 1.378 1.12 2.5 2.5 2.5h5c1.379 0 2.5-1.122 2.5-2.5v-5c0-1.378-1.121-2.5-2.5-2.5Zm.5 7.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v5Zm11.5-7.5h-5a2.503 2.503 0 0 0-2.5 2.5v5c0 1.378 1.12 2.5 2.5 2.5h5c1.379 0 2.5-1.122 2.5-2.5v-5c0-1.378-1.121-2.5-2.5-2.5Zm.5 7.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v5Z" />
    </svg>
  );
}

/**
 * Official 2026 Comment Icon
 */
export function CommentIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

/**
 * Official 2026 Bookmark Icon
 */
export function BookmarkIcon({ size = 24, active = false, className = "", ...props }: IconProps) {
  if (active) {
    return (
      <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
        <path d="M20 22a.999.999 0 0 1-.687-.273L12 14.815l-7.313 6.912A1 1 0 0 1 3 21V3a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1Z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <polygon points="20 21 12 13.44 4 21 4 3 20 3 20 21" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

/**
 * Official 2026 Verified Badge (#0095F6)
 */
export function VerifiedBadgeIcon({ size = 14, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="#0095F6" height={size} width={size} viewBox="0 0 40 40" className={className} {...props}>
      <path d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z" fillRule="evenodd" />
    </svg>
  );
}

export function EllipsisIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="6" cy="12" r="1.5" />
      <circle cx="18" cy="12" r="1.5" />
    </svg>
  );
}

/**
 * Official 2026 Profile 3:4 Portrait Grid Tab Icon (9 Rounded Portrait Rects)
 */
export function GridIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <rect height="6" rx="1" ry="1" width="4.667" x="3" y="1" />
      <rect height="6" rx="1" ry="1" width="4.667" x="16.333" y="1" />
      <rect height="6" rx="1" ry="1" width="4.667" x="9.667" y="1" />
      <rect height="6" rx="1" ry="1" width="4.667" x="3" y="9" />
      <rect height="6" rx="1" ry="1" width="4.667" x="16.333" y="9" />
      <rect height="6" rx="1" ry="1" width="4.667" x="9.667" y="9" />
      <rect height="6" rx="1" ry="1" width="4.667" x="3" y="17" />
      <rect height="6" rx="1" ry="1" width="4.667" x="16.333" y="17" />
      <rect height="6" rx="1" ry="1" width="4.667" x="9.667" y="17" />
    </svg>
  );
}

/**
 * Official 2026 Profile Tagged Tab Icon
 */
export function TaggedIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M21 7.48a2 2 0 0 0-2-2h-3.046a2.002 2.002 0 0 1-1.506-.683l-1.695-1.939a1 1 0 0 0-1.506 0L9.552 4.797c-.38.434-.93.682-1.506.682H5a2 2 0 0 0-2 2V19l.01.206A2 2 0 0 0 5 21h14a2 2 0 0 0 2-2V7.48ZM23 19a4 4 0 0 1-4 4H5a4 4 0 0 1-3.995-3.794L1 19V7.48a4 4 0 0 1 4-4h3.046l1.696-1.94a3 3 0 0 1 4.516 0l1.696 1.94H19a4 4 0 0 1 4 4V19Z" />
      <path d="M14.5 10.419a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Zm2 0a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM12 16.003c3.511 0 6.555 1.99 8.13 4.906a1 1 0 0 1-1.76.95c-1.248-2.31-3.64-3.857-6.37-3.857S6.878 19.55 5.63 21.86a1 1 0 0 1-1.76-.951c1.575-2.915 4.618-4.906 8.13-4.906Z" />
    </svg>
  );
}

/**
 * Official 2026 Direct Empty State (96x96 Circle + Paper Plane)
 */
export function DirectEmptyPlaneIcon({ size = 96, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 96 96" className={className} {...props}>
      <circle cx="48" cy="48" r="47" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      <path d="m52.309 67.221 17.024-28.643c2.25-3.784-.478-8.578-4.88-8.578H31.55c-5.084 0-7.605 6.169-3.976 9.73l10.574 10.376 3.762 15.55c1.197 4.947 7.798 5.94 10.399 1.565Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
      <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="38.148" x2="55.675" y1="50.106" y2="40.134" />
    </svg>
  );
}

/**
 * Official 2026 Settings Gear
 */
export function SettingsGearIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <circle cx="12" cy="12" r="8.635" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      <path d="M14.232 3.656a1.269 1.269 0 0 1-.796-.66L12.93 2h-1.86l-.505.996a1.269 1.269 0 0 1-.796.66m-.001 16.688a1.269 1.269 0 0 1 .796.66l.505.996h1.862l.505-.996a1.269 1.269 0 0 1 .796-.66M3.656 9.768a1.269 1.269 0 0 1-.66.796L2 11.07v1.862l.996.505a1.269 1.269 0 0 1 .66.796m16.688-.001a1.269 1.269 0 0 1 .66-.796L22 12.93v-1.86l-.996-.505a1.269 1.269 0 0 1-.66-.796M7.678 4.522a1.269 1.269 0 0 1-1.03.096l-1.06-.348L4.27 5.587l.348 1.062a1.269 1.269 0 0 1-.096 1.03m11.8 11.799a1.269 1.269 0 0 1 1.03-.096l1.06.348 1.318-1.317-.348-1.062a1.269 1.269 0 0 1 .096-1.03m-14.956.001a1.269 1.269 0 0 1 .096 1.03l-.348 1.06 1.317 1.318 1.062-.348a1.269 1.269 0 0 1 1.03.096m11.799-11.8a1.269 1.269 0 0 1-.096-1.03l.348-1.06-1.317-1.318-1.062.348a1.269 1.269 0 0 1-1.03-.096" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

export function ActivityIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M7 14l3-3 3 2 4-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

export function ReportIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M4 4h16v12H7l-3 3V4Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" />
      <line x1="12" y1="8" x2="12" y2="11" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
      <circle cx="12" cy="13.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function GlobeIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.9" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9.5" stroke="currentColor" strokeWidth="1.8" />
      <line x1="2.8" y1="9" x2="21.2" y2="9" stroke="currentColor" strokeWidth="1.7" />
      <line x1="2.8" y1="15" x2="21.2" y2="15" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function CarouselIcon({ size = 22, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 48 48" className={className} {...props}>
      <path d="M34.8 29.7V11c0-2.9-2.3-5.2-5.2-5.2H11c-2.9 0-5.2 2.3-5.2 5.2v18.7c0 2.9 2.3 5.2 5.2 5.2h18.7c2.8-.1 5.1-2.4 5.1-5.2zM39.2 15v16.1c0 4.5-3.7 8.2-8.2 8.2H14.9c-.6 0-.9.7-.5 1.1 1 1.1 2.4 1.8 4.1 1.8h13.4c5.7 0 10.3-4.6 10.3-10.3V18.5c0-1.6-.7-3.1-1.8-4.1-.5-.4-1.2 0-1.2.6z" />
    </svg>
  );
}

export function EmojiIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M15.83 10.997a1.167 1.167 0 1 0 1.167 1.167 1.167 1.167 0 0 0-1.167-1.167Zm-6.5 1.167a1.167 1.167 0 1 0-1.166 1.167 1.167 1.167 0 0 0 1.166-1.167Zm5.163 3.24a3.406 3.406 0 0 1-4.982.007 1 1 0 1 0-1.557 1.256 5.397 5.397 0 0 0 8.09 0 1 1 0 0 0-1.55-1.263ZM12 .503a11.5 11.5 0 1 0 11.5 11.5A11.513 11.513 0 0 0 12 .503Zm0 21a9.5 9.5 0 1 1 9.5-9.5 9.51 9.51 0 0 1-9.5 9.5Z" fill="currentColor" />
    </svg>
  );
}

export function AudioOnIcon({ size = 16, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M16.636 7.028a1.5 1.5 0 1 0-2.395 1.807 5.365 5.365 0 0 1 1.103 3.17 5.378 5.378 0 0 1-1.105 3.176 1.5 1.5 0 1 0 2.395 1.806 8.396 8.396 0 0 0 1.71-4.981 8.39 8.39 0 0 0-1.708-4.978Zm3.73-2.332A1.5 1.5 0 1 0 18.04 6.59 8.823 8.823 0 0 1 20 12.007a8.798 8.798 0 0 1-1.96 5.415 1.5 1.5 0 0 0 2.326 1.894 11.672 11.672 0 0 0 2.635-7.31 11.682 11.682 0 0 0-2.635-7.31Zm-8.963-3.613a1.001 1.001 0 0 0-1.082.187L5.265 6H2a1 1 0 0 0-1 1v10.003a1 1 0 0 0 1 1h3.265l5.01 4.682.02.021a1 1 0 0 0 1.704-.814L12.005 2a1 1 0 0 0-.602-.917Z" />
    </svg>
  );
}

export function AudioOffIcon({ size = 16, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 48 48" className={className} {...props}>
      <path clipRule="evenodd" d="M1.5 13.3c-.8 0-1.5.7-1.5 1.5v18.4c0 .8.7 1.5 1.5 1.5h8.7l12.9 12.9c.9.9 2.5.3 2.5-1v-9.8c0-.4-.2-.8-.4-1.1l-22-22c-.3-.3-.7-.4-1.1-.4h-.6zm46.8 31.4-5.5-5.5C44.9 36.6 48 31.4 48 24c0-11.4-7.2-17.4-7.2-17.4-.6-.6-1.6-.6-2.2 0L37.2 8c-.6.6-.6 1.6 0 2.2 0 0 5.7 5 5.7 13.8 0 5.4-2.1 9.3-3.8 11.6L35.5 32c1.1-1.7 2.3-4.4 2.3-8 0-6.8-4.1-10.3-4.1-10.3-.6-.6-1.6-.6-2.2 0l-1.4 1.4c-.6.6-.6 1.6 0 2.2 0 0 2.6 2 2.6 6.7 0 1.8-.4 3.2-.9 4.3L25.5 22V1.4c0-1.3-1.6-1.9-2.5-1L13.5 10 3.3-.3c-.6-.6-1.5-.6-2.1 0L-.2 1.1c-.6.6-.6 1.5 0 2.1L4 7.6l26.8 26.8 13.9 13.9c.6.6 1.5.6 2.1 0l1.4-1.4c.7-.6.7-1.6.1-2.2z" fillRule="evenodd" />
    </svg>
  );
}

export function PlayIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M5.888 22.5a3.46 3.46 0 0 1-1.721-.46l-.003-.002a3.451 3.451 0 0 1-1.72-2.982V4.943a3.445 3.445 0 0 1 5.163-2.987l12.226 7.059a3.444 3.444 0 0 1-.001 5.967l-12.22 7.056a3.462 3.462 0 0 1-1.724.462Z" />
    </svg>
  );
}

export function CloseIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" x1="21" x2="3" y1="3" y2="21" />
      <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" x1="21" x2="3" y1="21" y2="3" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <polyline points="15 18 9 12 15 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <polyline points="9 18 15 12 9 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
    </svg>
  );
}

export function ChevronUpIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <polyline points="18 15 12 9 6 15" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
    </svg>
  );
}

export function SunIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="2" />
      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.55 1.55M17.52 17.52l1.55 1.55M2 12h2.2M19.8 12H22M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

export function MoonIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

export function NewMessageIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M12.202 3.203H5.25a3 3 0 0 0-3 3V18.75a3 3 0 0 0 3 3h12.547a3 3 0 0 0 3-3v-6.952" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      <path d="M10.002 17.226H6.774v-3.228L18.607 2.165a1.417 1.417 0 0 1 2.004 0l1.224 1.225a1.417 1.417 0 0 1 0 2.004Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
      <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="16.848" x2="20.076" y1="3.924" y2="7.153" />
    </svg>
  );
}

export function ImageUploadIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
      <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

export function AddPersonIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <circle cx="9.5" cy="7.5" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M2.5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
      <line x1="19" y1="8" x2="19" y2="14" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
      <line x1="16" y1="11" x2="22" y2="11" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

export function MediaUploadIllustration({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" height="77" viewBox="0 0 97.6 77.3" width="96">
      <path d="M16.3 24h.3c2.8-.2 4.9-2.6 4.8-5.4-.2-2.8-2.6-4.9-5.4-4.8s-4.9 2.6-4.8 5.4c.1 2.7 2.4 4.8 5.1 4.8zm-2.4-7.2c.5-.6 1.3-1 2.1-1h.2c1.7 0 3.1 1.4 3.1 3.1 0 1.7-1.4 3.1-3.1 3.1-1.7 0-3.1-1.4-3.1-3.1 0-.8.3-1.5.8-2.1z" />
      <path d="M84.7 18.4 58 16.9l-.2-3c-.3-5.7-5.2-10.1-11-9.8L12.9 6c-5.7.3-10.1 5.3-9.8 11L5 51v.8c.7 5.2 5.1 9.1 10.3 9.1h.6l21.7-1.2v.6c-.3 5.7 4 10.7 9.8 11l34 2h.6c5.5 0 10.1-4.3 10.4-9.8l2-34c.4-5.8-4-10.7-9.7-11.1zM7.2 10.8C8.7 9.1 10.8 8.1 13 8l34-1.9c4.6-.3 8.6 3.3 8.9 7.9l.2 2.8-5.3-.3c-5.7-.3-10.7 4-11 9.8l-.6 9.5-9.5 10.7c-.2.3-.6.4-1 .5-.4 0-.7-.1-1-.4l-7.8-7c-1.4-1.3-3.5-1.1-4.8.3L7 49 5.2 17c-.2-2.3.6-4.5 2-6.2zm8.7 48c-4.3.2-8.1-2.8-8.8-7.1l9.4-10.5c.2-.3.6-.4 1-.5.4 0 .7.1 1 .4l7.8 7c.7.6 1.6.9 2.5.9.9 0 1.7-.5 2.3-1.1l7.8-8.8-1.1 18.6-21.9 1.1zm76.5-29.5-2 34c-.3 4.6-4.3 8.2-8.9 7.9l-34-2c-4.6-.3-8.2-4.3-7.9-8.9l2-34c.3-4.4 3.9-7.9 8.4-7.9h.5l34 2c4.7.3 8.2 4.3 7.9 8.9z" />
      <path d="M78.2 41.6 61.3 30.5c-2.1-1.4-4.9-.8-6.2 1.3-.4.7-.7 1.4-.7 2.2l-1.2 20.1c-.1 2.5 1.7 4.6 4.2 4.8h.3c.7 0 1.4-.2 2-.5l18-9c2.2-1.1 3.1-3.8 2-6-.4-.7-.9-1.3-1.5-1.8zm-1.4 6-18 9c-.4.2-.8.3-1.3.3-.4 0-.9-.2-1.2-.4-.7-.5-1.2-1.3-1.1-2.2l1.2-20.1c.1-.9.6-1.7 1.4-2.1.8-.4 1.7-.3 2.5.1L77 43.3c1.2.8 1.5 2.3.7 3.4-.2.4-.5.7-.9.9z" />
    </svg>
  );
}

/**
 * Official 2026 Threads Logo
 */
export function ThreadsIcon({ size = 16, className = "", ...props }: IconProps) {
  return (
    <svg aria-label="Threads" fill="currentColor" height={size} width={size} viewBox="0 0 976.98 1082" className={className} {...props}>
      <path d="M770.347,500.347c-1.355-156.85-86.386-251.367-230.025-251.367-95.872,0-176.499,43.362-218.846,112.472l92.823,64.705c24.053-37.942,57.252-69.448,118.231-69.448,68.77,0,104.341,38.281,114.504,109.423-33.2-5.081-66.399-7.791-100.615-7.791-185.646,0-273.049,84.015-273.049,195.131,0,113.149,87.403,179.548,216.136,179.548,141.267,0,225.621-95.194,260.176-213.086,35.91,16.261,60.64,54.203,60.64,111.116,0,152.447-175.822,235.446-324.881,235.446-219.862,0-363.501-144.316-363.501-379.084,0-287.616,190.05-471.907,445.483-471.907,171.418,0,256.11,75.207,313.701,176.16l94.856-66.399C913.308,94.501,773.396,1,563.358,1,228.653,1,.999,238.478.999,583.008c0,315.057,222.911,497.992,488.507,497.992,219.523,0,441.418-128.055,441.418-347.24,0-114.504-65.721-190.389-160.577-233.413ZM485.441,718.854c-48.444,0-91.129-23.036-91.129-65.383,0-66.738,81.983-87.064,162.271-87.064,30.489,0,60.301,2.032,86.725,7.792-18.971,86.725-75.207,144.655-157.867,144.655Z" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path
        d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 8.4c-.2-.45-.4-.46-.6-.47h-.5c-.18 0-.47.07-.72.34-.25.27-.95.93-.95 2.26 0 1.33.97 2.62 1.1 2.8.14.18 1.88 3 4.64 4.09 2.3.91 2.77.73 3.27.68.5-.05 1.6-.66 1.83-1.29.22-.63.22-1.18.16-1.29-.07-.11-.25-.18-.52-.32-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.19-1.35-.81-.72-1.35-1.61-1.51-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.6-1.46-.83-2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ExpandWindowIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M15 3h6v6M9 21H3v-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MicIcon({ size = 22, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <rect x="9" y="2.5" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.9" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M9 21.5h6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StickerIcon({ size = 22, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M15.5 21H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8.5L15.5 21Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M15 21v-4a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <circle cx="9.25" cy="10" r="1.15" fill="currentColor" />
      <circle cx="14.75" cy="10" r="1.15" fill="currentColor" />
      <path d="M9.2 13.8c.75 1 1.75 1.5 2.8 1.5s2.05-.5 2.8-1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function LinkChainIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M10.5 13.5a4.5 4.5 0 0 0 6.364 0l2.121-2.121a4.5 4.5 0 0 0-6.364-6.364l-1.06 1.06" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.5 10.5a4.5 4.5 0 0 0-6.364 0l-2.121 2.121a4.5 4.5 0 1 0 6.364 6.364l1.06-1.06" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckCircleSolidIcon({ size = 24, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" height={size} width={size} viewBox="0 0 24 24" fill="none" className={className} {...props}>
      <circle cx="12" cy="12" r="10.5" fill="currentColor" />
      <path d="M7.8 12.2l2.9 2.9 5.7-6" stroke="var(--ig-primary-bg)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FacebookCircleIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M13.2 21.3v-7h2.3l.35-2.7H13.2V9.9c0-.78.22-1.32 1.35-1.32h1.44V6.15c-.25-.03-1.1-.1-2.1-.1-2.08 0-3.5 1.27-3.5 3.6v1.95H8.1v2.7h2.29v7" fill="currentColor" />
    </svg>
  );
}

export function MessengerCircleIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M12 2.5c-5.25 0-9.5 3.92-9.5 8.75 0 2.75 1.38 5.2 3.55 6.8V21.5l3.3-1.81c.85.24 1.74.36 2.65.36 5.25 0 9.5-3.92 9.5-8.75S17.25 2.5 12 2.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7.5 13.8l3.2-3.4 2.3 2.1 3.5-2.1-3.2 3.4-2.3-2.1-3.5 2.1Z" fill="currentColor" />
    </svg>
  );
}

export function EmailIcon({ size = 20, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function XSocialIcon({ size = 18, className = "", ...props }: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" height={size} width={size} viewBox="0 0 24 24" className={className} {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
