interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 34 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="36" height="36" rx="9" fill="#0B1B2B" stroke="#2DD4BF" strokeOpacity="0.55" strokeWidth="1.5" />
      <path
        d="M20 7.5L30.5 12V19.6C30.5 25.5 26 30.2 20 32.5C14 30.2 9.5 25.5 9.5 19.6V12L20 7.5Z"
        fill="rgba(45, 212, 191, 0.12)"
        stroke="#2DD4BF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Forensic crosshair & keyhole inspection lens */}
      <circle cx="20" cy="18.5" r="4.2" stroke="#38BDF8" strokeWidth="1.6" />
      <path d="M20 22.7V26.2" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M13 18.5H15.2M24.8 18.5H27" stroke="#2DD4BF" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
