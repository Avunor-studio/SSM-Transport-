interface SsmLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dark" | "light";
}

export function SsmLogo({
  className = "",
  size = "md",
  variant = "dark",
}: SsmLogoProps) {
  const dims =
    size === "sm"
      ? "h-10 w-10"
      : size === "lg"
        ? "h-16 w-16"
        : size === "xl"
          ? "h-24 w-24 sm:h-28 sm:w-28"
          : "h-11 w-11 sm:h-12 sm:w-12";

  const frame =
    variant === "dark"
      ? "border-[#2D3642] bg-[#F5F5F2] shadow-sm shadow-black/40"
      : "border-[#D8D6CE] bg-white shadow-xs";

  return (
    <img
      src="/images/ssm-logo.jpg"
      alt="SSM Transport Logo"
      className={`${dims} shrink-0 rounded-md border object-contain p-0.5 ${frame} ${className}`}
    />
  );
}
