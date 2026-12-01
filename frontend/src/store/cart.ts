import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Dish } from "../lib/api";
type Line = { dish: Dish; quantity: number };
export const EMPTY_CART: Line[] = [];
type State = {
  carts: Record<string, Line[]>;
  add: (slug: string, dish: Dish) => void;
  change: (slug: string, id: number, delta: number) => void;
  clear: (slug: string) => void;
  sync: (slug: string, items: Dish[]) => void;
};
export const useCart = create<State>()(
  persist(
    (set) => ({
      carts: {},
      add: (slug, dish) =>
        set((s) => {
          const lines = s.carts[slug] || [];
          const found = lines.find((l) => l.dish.id === dish.id);
          return {
            carts: {
              ...s.carts,
              [slug]: found
                ? lines.map((l) =>
                    l.dish.id === dish.id
                      ? { ...l, quantity: l.quantity + 1 }
                      : l,
                  )
                : [...lines, { dish, quantity: 1 }],
            },
          };
        }),
      change: (slug, id, delta) =>
        set((s) => ({
          carts: {
            ...s.carts,
            [slug]: (s.carts[slug] || [])
              .map((l) =>
                l.dish.id === id ? { ...l, quantity: l.quantity + delta } : l,
              )
              .filter((l) => l.quantity > 0),
          },
        })),
      clear: (slug) => set((s) => ({ carts: { ...s.carts, [slug]: [] } })),
      sync: (slug, items) =>
        set((s) => ({
          carts: {
            ...s.carts,
            [slug]: (s.carts[slug] || []).map((l) => ({
              ...l,
              dish: items.find((i) => i.id === l.dish.id) || l.dish,
            })),
          },
        })),
    }),
    { name: "dineflow-cart" },
  ),
);
