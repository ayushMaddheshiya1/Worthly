"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { RecommendedProductDTO } from "@/lib/ai/gemini";

export interface ChatProductContext {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  thumbnail?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedProducts?: RecommendedProductDTO[];
  createdAt: string;
}

interface AiChatContextType {
  isOpen: boolean;
  isMinimized: boolean;
  activeProduct: ChatProductContext | null;
  conversationId: string;
  messages: ChatMessage[];
  openChatForProduct: (product: ChatProductContext) => void;
  switchProduct: (product: ChatProductContext) => void;
  closeChat: () => void;
  toggleMinimize: () => void;
  appendMessage: (msg: ChatMessage) => void;
  newConversation: () => void;
  clearHistory: () => void;
}

const WELCOME_TEXT = `Hi! I'm Worthly AI. I can help you understand customer reviews, product quality, advantages, disadvantages, and purchasing decisions.

What would you like to know about this product?`;

function createWelcomeMessage(): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    role: "assistant",
    content: WELCOME_TEXT,
    createdAt: new Date().toISOString(),
  };
}

const AiChatContext = createContext<AiChatContextType | undefined>(undefined);

export function AiChatProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeProduct, setActiveProduct] = useState<ChatProductContext | null>(null);
  const [conversationId, setConversationId] = useState<string>(() =>
    typeof crypto !== "undefined" ? crypto.randomUUID() : `conv-${Date.now()}`
  );
  const [messages, setMessages] = useState<ChatMessage[]>([createWelcomeMessage()]);

  const openChatForProduct = useCallback(
    (product: ChatProductContext) => {
      setIsOpen(true);
      setIsMinimized(false);
      if (!activeProduct || activeProduct._id !== product._id) {
        setActiveProduct(product);
        setConversationId(
          typeof crypto !== "undefined" ? crypto.randomUUID() : `conv-${Date.now()}`
        );
        setMessages([createWelcomeMessage()]);
      }
    },
    [activeProduct]
  );

  const switchProduct = useCallback((product: ChatProductContext) => {
    setActiveProduct(product);
    setConversationId(
      typeof crypto !== "undefined" ? crypto.randomUUID() : `conv-${Date.now()}`
    );
    setMessages([createWelcomeMessage()]);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
    setIsMinimized(false);
  }, []);

  const toggleMinimize = useCallback(() => {
    setIsMinimized((m) => !m);
  }, []);

  const appendMessage = useCallback((msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
  }, []);

  const newConversation = useCallback(() => {
    setConversationId(
      typeof crypto !== "undefined" ? crypto.randomUUID() : `conv-${Date.now()}`
    );
    setMessages([createWelcomeMessage()]);
  }, []);

  const clearHistory = useCallback(() => {
    setMessages([createWelcomeMessage()]);
  }, []);

  return (
    <AiChatContext.Provider
      value={{
        isOpen,
        isMinimized,
        activeProduct,
        conversationId,
        messages,
        openChatForProduct,
        switchProduct,
        closeChat,
        toggleMinimize,
        appendMessage,
        newConversation,
        clearHistory,
      }}
    >
      {children}
    </AiChatContext.Provider>
  );
}

export function useAiChat() {
  const ctx = useContext(AiChatContext);
  if (!ctx) {
    throw new Error("useAiChat must be used inside AiChatProvider");
  }
  return ctx;
}
