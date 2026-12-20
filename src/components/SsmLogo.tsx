interface SsmLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export function SsmLogo({ className = "", size = "md" }: SsmLogoProps) {
  const dims =
    size === "sm"
      ? "h-12 w-12"
      : size === "lg"
        ? "h-20 w-20"
        : size === "xl"
          ? "h-24 w-24 sm:h-28 sm:w-28"
          : "h-14 w-14 sm:h-16 sm:w-16";

  return (
    <img
      src="/images/ssm-logo.jpg"
      alt="SSM Transport Logo"
      className={`${dims} shrink-0 rounded-xl border border-[#D6C7BC] bg-[#FAF7F4] object-contain p-0.5 shadow-sm ${className}`}
    />
  );
}
