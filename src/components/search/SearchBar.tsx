"use client";

import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect, Suspense } from "react";
import { cn } from "@/lib/utils/cn";

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
  large?: boolean;
  defaultValue?: string;
  /** Optional callback for live/debounced search pages; if omitted, submits navigate to /search?q=... */
  onSearch?: (value: string) => void;
  debounceMs?: number;
}

function SearchBarInner({
  className,
  placeholder = "Search products, brands, categories...",
  autoFocus = false,
  large = false,
  defaultValue = "",
  onSearch,
  debounceMs = 350,
}: SearchBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = searchParams.get("q") || defaultValue;
  const [query, setQuery] = useState(initial);
  const [lastInitial, setLastInitial] = useState(initial);
  const inputRef = useRef<HTMLInputElement>(null);
  const isFirstRender = useRef(true);

  // Keep browser back/forward navigation in sync without remounting the input.
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setQuery(initial);
  }

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (!onSearch) return;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      onSearch(query.trim());
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs, onSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleClear = () => {
    setQuery("");
    if (onSearch) {
      onSearch("");
    }
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className={cn("relative group", className)}>
      <div
        className={cn(
          "flex items-center gap-2 border border-border bg-surface-raised rounded-input",
          "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all",
          large ? "h-14 px-5 text-base" : "h-10 px-4 text-sm"
        )}
      >
        <Search
          className={cn(
            "flex-shrink-0 text-text-muted group-focus-within:text-primary transition-colors",
            large ? "h-5 w-5" : "h-4 w-4"
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-text-primary placeholder:text-text-muted focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="text-text-muted hover:text-text-primary transition-colors"
            aria-label="Clear search"
          >
            <X className={large ? "h-5 w-5" : "h-4 w-4"} />
          </button>
        )}
        {large && (
          <button
            type="submit"
            className="ml-1 h-9 px-4 bg-primary text-white text-sm font-medium rounded-input hover:bg-primary-dark transition-colors flex-shrink-0"
          >
            Search
          </button>
        )}
      </div>
    </form>
  );
}

export default function SearchBar(props: SearchBarProps) {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            "flex items-center gap-2 border border-border bg-surface-raised rounded-input",
            props.large ? "h-14 px-5" : "h-10 px-4",
            props.className
          )}
        >
          <Search className="h-4 w-4 text-text-muted" />
          <span className="text-text-muted text-sm">{props.placeholder || "Search..."}</span>
        </div>
      }
    >
      <SearchBarInner {...props} />
    </Suspense>
  );
}
