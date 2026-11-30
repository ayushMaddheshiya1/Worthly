"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { MAX_COMPARE_PRODUCTS } from "@/lib/constants";
import type { ProductCard } from "@/types/product";

interface CompareContextType {
  selectedProducts: ProductCard[];
  isModalOpen: boolean;
  isSelected: (slugOrId: string) => boolean;
  toggleProduct: (product: ProductCard) => void;
  removeProduct: (slugOrId: string) => void;
  replaceProduct: (oldSlug: string, newProduct: ProductCard) => void;
  clearAll: () => void;
  openModal: () => void;
  closeModal: () => void;
  limitWarning: string | null;
  clearLimitWarning: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

const STORAGE_KEY = "worthly_compare_products";

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [selectedProducts, setSelectedProducts] = useState<ProductCard[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [limitWarning, setLimitWarning] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from URL ?cmprshr=... or localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const shared = params.get("cmprshr");

    if (shared) {
      const slugsOrIds = Array.from(
        new Set(shared.split(",").map((s) => s.trim()).filter(Boolean))
      ).slice(0, MAX_COMPARE_PRODUCTS);

      if (slugsOrIds.length > 0) {
        fetch(`/api/products?slugs=${encodeURIComponent(slugsOrIds.join(","))}&includeDetails=true`)
          .then((res) => res.json())
          .then((json) => {
            if (json.success && Array.isArray(json.data) && json.data.length > 0) {
              setSelectedProducts(json.data.slice(0, MAX_COMPARE_PRODUCTS));
              setIsModalOpen(true);
            }
          })
          .catch(() => {})
          .finally(() => setHydrated(true));
        return;
      }
    }

    Promise.resolve().then(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setSelectedProducts(parsed.slice(0, MAX_COMPARE_PRODUCTS));
          }
        }
      } catch {
        // Ignore malformed storage
      }
      setHydrated(true);
    });
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedProducts));
    } catch {
      // Ignore quota errors
    }
  }, [selectedProducts, hydrated]);

  const isSelected = useCallback(
    (slugOrId: string) =>
      selectedProducts.some((p) => p.slug === slugOrId || p._id === slugOrId),
    [selectedProducts]
  );

  const toggleProduct = useCallback((product: ProductCard) => {
    setLimitWarning(null);
    setSelectedProducts((prev) => {
      const exists = prev.some((p) => p.slug === product.slug || p._id === product._id);
      if (exists) {
        return prev.filter((p) => p.slug !== product.slug && p._id !== product._id);
      }
      if (prev.length >= MAX_COMPARE_PRODUCTS) {
        setLimitWarning(`You can compare up to ${MAX_COMPARE_PRODUCTS} products at once.`);
        return prev;
      }
      return [...prev, product];
    });
  }, []);

  const removeProduct = useCallback((slugOrId: string) => {
    setLimitWarning(null);
    setSelectedProducts((prev) =>
      prev.filter((p) => p.slug !== slugOrId && p._id !== slugOrId)
    );
  }, []);

  const replaceProduct = useCallback((oldSlug: string, newProduct: ProductCard) => {
    setLimitWarning(null);
    setSelectedProducts((prev) => {
      if (prev.some((p) => p.slug === newProduct.slug)) return prev;
      return prev.map((p) => (p.slug === oldSlug ? newProduct : p));
    });
  }, []);

  const clearAll = useCallback(() => {
    setLimitWarning(null);
    setSelectedProducts([]);
    setIsModalOpen(false);
  }, []);

  const openModal = useCallback(() => {
    if (selectedProducts.length >= 2) {
      setIsModalOpen(true);
    } else {
      setLimitWarning("Select at least 2 products to compare.");
    }
  }, [selectedProducts.length]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const clearLimitWarning = useCallback(() => {
    setLimitWarning(null);
  }, []);

  return (
    <CompareContext.Provider
      value={{
        selectedProducts,
        isModalOpen,
        isSelected,
        toggleProduct,
        removeProduct,
        replaceProduct,
        clearAll,
        openModal,
        closeModal,
        limitWarning,
        clearLimitWarning,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}
