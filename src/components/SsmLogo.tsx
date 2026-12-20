interface SsmLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function SsmLogo({ className = "", size = "md" }: SsmLogoProps) {
  const dims =
    size === "sm"
      ? "h-9 w-9"
      : size === "lg"
        ? "h-12 w-12"
        : "h-10 w-10";

  return (
    <img
      src="/images/ssm-logo.jpg"
      alt="SSM Transport Logo"
      className={`${dims} shrink-0 rounded-lg border border-[#D6C7BC] bg-white object-cover shadow-xs ${className}`}
    />
  );
}
