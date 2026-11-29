import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { User } from "lucide-react";

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  fallback?: string;
}

const sizeMap = {
  xs: { pixels: 24, container: "h-6 w-6", text: "text-2xs", icon: 12 },
  sm: { pixels: 32, container: "h-8 w-8", text: "text-xs", icon: 14 },
  md: { pixels: 40, container: "h-10 w-10", text: "text-sm", icon: 18 },
  lg: { pixels: 48, container: "h-12 w-12", text: "text-base", icon: 20 },
  xl: { pixels: 64, container: "h-16 w-16", text: "text-lg", icon: 24 },
};

export default function Avatar({
  src,
  alt = "Avatar",
  size = "md",
  className,
  fallback,
}: AvatarProps) {
  const { pixels, container, text, icon } = sizeMap[size];

  if (src) {
    return (
      <div
        className={cn(
          "relative rounded-full overflow-hidden bg-surface-raised flex-shrink-0 inline-flex items-center justify-center",
          container,
          className
        )}
      >
        <Image
          src={src}
          alt={alt}
          width={pixels}
          height={pixels}
          className="object-cover rounded-full h-full w-full"
        />
      </div>
    );
  }

  if (fallback) {
    return (
      <div
        className={cn(
          "rounded-full bg-primary/20 text-primary flex items-center justify-center font-semibold flex-shrink-0",
          container,
          text,
          className
        )}
      >
        {fallback.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-full bg-surface-raised text-text-muted flex items-center justify-center flex-shrink-0",
        container,
        className
      )}
    >
      <User size={icon} />
    </div>
  );
}
