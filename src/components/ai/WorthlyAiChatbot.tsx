"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  X,
  Minimize2,
  Maximize2,
  RotateCcw,
  Trash2,
  Send,
  Heart,
  ChevronRight,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { useAiChat, type ChatProductContext } from "@/context/AiChatContext";
import StarRating from "@/components/ui/StarRating";
import { formatPrice } from "@/lib/utils/format";

const SUGGESTED_QUESTIONS = [
  "Summarize customer reviews.",
  "What are the main pros and cons?",
  "Are customers satisfied with this product?",
  "What problems do customers commonly report?",
  "Is this product worth buying?",
  "Is this product good value for money?",
];

export default function WorthlyAiChatbot() {
  const {
    isOpen,
    isMinimized,
    activeProduct,
    conversationId,
    messages,
    switchProduct,
    closeChat,
    toggleMinimize,
    appendMessage,
    newConversation,
    clearHistory,
  } = useAiChat();

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<ChatProductContext[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Record<string, boolean>>({});
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(0);

  // Load catalog products for context switching when chatbot opens
  useEffect(() => {
    if (!isOpen || catalog.length > 0) return;
    fetch("/api/products?limit=15&sort=rating_desc")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setCatalog(
            json.data.map(
              (p: {
                _id: string;
                name: string;
                slug: string;
                brand?: { name: string };
                thumbnail?: string;
              }) => ({
                _id: p._id,
                name: p.name,
                slug: p.slug,
                brand: p.brand?.name || "",
                thumbnail: p.thumbnail,
              })
            )
          );
        }
      })
      .catch(() => {});
  }, [isOpen, catalog.length]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  if (!isOpen || !activeProduct) return null;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    msgCounterRef.current += 1;
    const userMsgId = `u-${msgCounterRef.current}`;
    appendMessage({
      id: userMsgId,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    });
    setInput("");
    setSending(true);

    try {
      const historyPayload = messages
        .filter((m) => !m.id.startsWith("welcome-"))
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: activeProduct._id,
          conversationId,
          message: trimmed,
          history: historyPayload,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Worthly AI could not reply right now.");
      }

      msgCounterRef.current += 1;
      appendMessage({
        id: `a-${msgCounterRef.current}`,
        role: "assistant",
        content: json.reply,
        recommendedProducts: json.recommendedProducts || [],
        createdAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to connect to Worthly AI."
      );
    } finally {
      setSending(false);
    }
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          type="button"
          onClick={toggleMinimize}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-pill bg-primary text-white shadow-xl hover:bg-primary-dark transition-all"
        >
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-bold">Worthly AI</span>
          <Maximize2 className="h-3.5 w-3.5 opacity-80" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 sm:inset-auto sm:bottom-5 sm:right-5 z-50 sm:w-[420px] sm:h-[640px] sm:max-h-[85vh] bg-white sm:rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden animate-scale-in">
      {/* ================================================================
          CHAT HEADER (Inspired by Reference Image)
          ================================================================ */}
      <div className="px-4 py-3.5 border-b border-border bg-white flex items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="text-base font-bold text-text-primary">Chat</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-primary text-white text-xs font-semibold shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Worthly AI
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={newConversation}
            title="New conversation"
            aria-label="New conversation"
            className="p-1.5 rounded-input text-text-muted hover:text-primary hover:bg-surface-raised transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={clearHistory}
            title="Clear chat history"
            aria-label="Clear chat history"
            className="p-1.5 rounded-input text-text-muted hover:text-danger hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleMinimize}
            title="Minimize"
            aria-label="Minimize chatbot"
            className="hidden sm:flex p-1.5 rounded-input text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
          >
            <Minimize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={closeChat}
            title="Close"
            aria-label="Close chatbot"
            className="p-1.5 rounded-input text-text-muted hover:text-danger hover:bg-red-50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Product Context Switcher Bar */}
      <div className="px-4 py-2 bg-surface-raised/70 border-b border-border flex items-center justify-between gap-2 text-xs flex-shrink-0">
        <span className="text-2xs text-text-muted font-medium flex-shrink-0">
          Product:
        </span>
        <div className="relative flex-1 min-w-0">
          <select
            value={activeProduct._id}
            aria-label="Switch product context"
            onChange={(e) => {
              const found = catalog.find((c) => c._id === e.target.value);
              if (found) switchProduct(found);
            }}
            className="w-full appearance-none bg-white border border-border rounded-input pl-2.5 pr-7 py-1 text-xs font-semibold text-text-primary truncate focus:outline-none focus:border-primary"
          >
            <option value={activeProduct._id}>{activeProduct.name}</option>
            {catalog
              .filter((c) => c._id !== activeProduct._id)
              .map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
          </select>
          <ChevronDown className="h-3.5 w-3.5 text-text-muted absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* ================================================================
          MESSAGE FEED
          ================================================================ */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#FAF9FC]">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div key={msg.id} className="space-y-2.5">
              <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-sm ${
                    isUser
                      ? "bg-[#E2DFDA] text-slate-900 rounded-br-sm"
                      : "bg-[#4F5D8C] text-white rounded-bl-sm"
                  }`}
                >
                  {!isUser && (
                    <div className="text-2xs font-bold text-white/90 mb-1 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      <span>Worthly AI</span>
                    </div>
                  )}
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>
              </div>

              {/* Complementary / Recommended Product Cards (matching Reference Image) */}
              {!isUser &&
                msg.recommendedProducts &&
                msg.recommendedProducts.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {msg.recommendedProducts.map((rp) => {
                      const saved = Boolean(wishlistIds[rp._id]);
                      return (
                        <div
                          key={rp._id}
                          className="bg-white border border-border rounded-xl overflow-hidden shadow-card flex flex-col"
                        >
                          <div className="relative h-24 bg-surface-raised">
                            {rp.thumbnail ? (
                              <Image
                                src={rp.thumbnail}
                                alt={rp.name}
                                fill
                                className="object-contain p-2"
                              />
                            ) : (
                              <span className="flex items-center justify-center h-full text-xl">
                                📦
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setWishlistIds((prev) => ({
                                  ...prev,
                                  [rp._id]: !prev[rp._id],
                                }))
                              }
                              className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-white/90 border border-border flex items-center justify-center text-text-muted hover:text-danger transition-colors"
                              aria-label="Add to wishlist"
                            >
                              <Heart
                                className={`h-3 w-3 ${
                                  saved ? "fill-danger text-danger" : ""
                                }`}
                              />
                            </button>
                          </div>

                          <div className="p-2.5 flex-1 flex flex-col justify-between space-y-1">
                            <Link
                              href={`/products/${rp.slug}`}
                              className="text-2xs font-bold text-text-primary hover:text-primary line-clamp-2 leading-snug"
                            >
                              {rp.name}
                            </Link>
                            <div>
                              <StarRating rating={rp.rating} size="sm" />
                              <div className="text-xs font-bold text-text-primary mt-0.5">
                                {rp.price !== null
                                  ? formatPrice(rp.price, rp.currency)
                                  : "Check price"}
                              </div>
                            </div>
                            <Link
                              href={`/products/${rp.slug}`}
                              className="mt-1 inline-flex items-center justify-center w-full py-1 rounded-input bg-surface-raised hover:bg-primary hover:text-white text-2xs font-semibold text-primary transition-colors"
                            >
                              View Product
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
            </div>
          );
        })}

        {/* Suggested Questions (shown initially or when only welcome exists) */}
        {messages.length === 1 && !sending && (
          <div className="pt-2 space-y-2">
            <p className="text-2xs font-semibold uppercase tracking-wider text-text-muted">
              Suggested Questions
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-left px-3 py-1.5 rounded-pill bg-white border border-border hover:border-primary hover:text-primary text-xs text-text-secondary transition-colors shadow-sm"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-[#4F5D8C] text-white rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-white/80 animate-bounce" />
              <span
                className="h-1.5 w-1.5 rounded-full bg-white/80 animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <span
                className="h-1.5 w-1.5 rounded-full bg-white/80 animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </div>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="p-2.5 rounded-input bg-red-50 border border-red-200 text-xs text-danger flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* ================================================================
          MESSAGE INPUT BAR (Reference Image Style)
          ================================================================ */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 border-t border-border bg-white flex items-center gap-2 flex-shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Say something..."
          disabled={sending}
          className="flex-1 h-10 px-3.5 rounded-xl bg-white border border-border text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={sending || input.trim().length < 2}
          aria-label="Send message"
          className="h-10 w-10 rounded-xl bg-primary hover:bg-primary-dark text-white flex items-center justify-center transition-colors disabled:opacity-40 flex-shrink-0 shadow-sm"
        >
          {input.trim().length >= 2 ? (
            <Send className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </button>
      </form>
    </div>
  );
}
