interface SsmLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function SsmLogo({ className = "", size = "md" }: SsmLogoProps) {
  const dims =
    size === "sm"
      ? "h-8 w-8"
      : size === "lg"
        ? "h-11 w-11"
        : "h-9 w-9";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SSM Transport Logo"
      className={`${dims} shrink-0 ${className}`}
    >
      {/* Rounded Industrial Badge */}
      <rect width="64" height="64" rx="14" fill="#774936" />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="12"
        stroke="#E3D5CA"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />

      {/* Faceted Gravel / Aggregate Pile above the tipper bed */}
      <polygon points="18,17 25,11 33,15 27,20" fill="#E3D5CA" />
      <polygon points="31,14 39,10 46,16 37,19" fill="#E3D5CA" fillOpacity="0.85" />
      <polygon points="24,20 34,17 41,21 29,22" fill="#FFFFFF" fillOpacity="0.9" />

      {/* Stylized Tipper Bed Angle Line */}
      <path
        d="M12 22H47L52 28H14L12 22Z"
        fill="#E3D5CA"
        fillOpacity="0.25"
        stroke="#E3D5CA"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Bold Geometric "SSM" Monogram */}
      <text
        x="32"
        y="46"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="18"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.8"
      >
        SSM
      </text>

      {/* Wheel / Road Base Accent */}
      <rect x="13" y="51" width="38" height="2.5" rx="1.25" fill="#E3D5CA" />
      <circle cx="21" cy="54.5" r="3" fill="#E3D5CA" />
      <circle cx="43" cy="54.5" r="3" fill="#E3D5CA" />
    </svg>
  );
}
