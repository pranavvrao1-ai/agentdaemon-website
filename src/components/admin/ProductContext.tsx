"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ProductSource } from "@/lib/products";

export type GlobalProductFilter = "all" | ProductSource;

const ProductContext = createContext<{
  product: GlobalProductFilter;
  setProduct: (p: GlobalProductFilter) => void;
  mobileChatOpen: boolean;
  setMobileChatOpen: (open: boolean) => void;
}>({
  product: "all",
  setProduct: () => {},
  mobileChatOpen: false,
  setMobileChatOpen: () => {},
});

export function ProductProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<GlobalProductFilter>("all");
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  return (
    <ProductContext.Provider
      value={{ product, setProduct, mobileChatOpen, setMobileChatOpen }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useGlobalProduct() {
  return useContext(ProductContext);
}
