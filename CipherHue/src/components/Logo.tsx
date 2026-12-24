export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="brand-link" aria-label="CipherHue">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className="brand-shield"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="chShieldGrad" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5dfce8" />
            <stop offset="0.55" stopColor="#20d4ca" />
            <stop offset="1" stopColor="#0ea5e9" />
          </linearGradient>
          <linearGradient id="chInnerGrad" x1="14" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0e2c42" />
            <stop offset="1" stopColor="#061221" />
          </linearGradient>
        </defs>
        <path
          d="M32 5.5L10.5 14V29.5C10.5 43.4 19.6 54.6 32 58.5C44.4 54.6 53.5 43.4 53.5 29.5V14L32 5.5Z"
          fill="url(#chInnerGrad)"
          stroke="url(#chShieldGrad)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <rect x="22.5" y="29" width="19" height="14.5" rx="3.2" fill="url(#chShieldGrad)" />
        <path
          d="M26 29V24.2C26 20.89 28.69 18.2 32 18.2C35.31 18.2 38 20.89 38 24.2V29"
          stroke="url(#chShieldGrad)"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <circle cx="32" cy="35.3" r="2.1" fill="#061626" />
        <path d="M32 37V40.2" stroke="#061626" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
      <span className="brand-wordmark">
        Cipher<span>Hue</span>
      </span>
    </span>
  );
}
