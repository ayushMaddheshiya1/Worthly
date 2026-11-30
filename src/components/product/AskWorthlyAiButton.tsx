"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import Button from "@/components/ui/Button";
import { useAiChat } from "@/context/AiChatContext";

interface AskWorthlyAiButtonProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    brand: string;
    thumbnail?: string;
  };
}

export default function AskWorthlyAiButton({ product }: AskWorthlyAiButtonProps) {
  const { openChatForProduct } = useAiChat();

  return (
    <Button
      variant="primary"
      size="md"
      fullWidth
      onClick={() => openChatForProduct(product)}
      className="flex-1 min-w-[160px] shadow-sm"
    >
      <Sparkles className="h-4 w-4" />
      <span>Ask Worthly AI</span>
    </Button>
  );
}
