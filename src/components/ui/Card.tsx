"use client";

import { cn } from "@/lib/utils/cn";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  as?: "div" | "article" | "section";
}

export default function Card({
  children,
  className,
  hover = false,
  onClick,
  as: Tag = "div",
}: CardProps) {
  return (
    <Tag
      onClick={onClick}
      className={cn(
        "bg-[#121418]/75 backdrop-blur-md border border-white/10 rounded-card overflow-hidden",
        hover &&
          "hover:border-primary/50 hover:shadow-2xl hover:shadow-black/60 transition-all duration-200 cursor-pointer",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </Tag>
  );
}
