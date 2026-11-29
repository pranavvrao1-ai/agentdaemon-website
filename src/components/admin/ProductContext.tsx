"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ProductSource } from "@/lib/products";

export type GlobalProductFilter = "all" | ProductSource;

const ProductContext = createContext<{
  product: GlobalProductFilter;
  setProduct: (p: GlobalProductFilter) => void;
}>({
  product: "all",
  setProduct: () => {},
});

export function ProductProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<GlobalProductFilter>("all");
  return (
    <ProductContext.Provider value={{ product, setProduct }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useGlobalProduct() {
  return useContext(ProductContext);
}
