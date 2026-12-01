import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Leaf,
  UtensilsCrossed,
} from "lucide-react";
import { api, type Category, type Dish, type Restaurant } from "../lib/api";
import { EMPTY_CART, useCart } from "../store/cart";
type Data = {
  restaurant: Restaurant;
  categories: Category[];
  items: Dish[];
  tableNumber: string;
};
export default function Menu() {
  const { slug = "" } = useParams();
  const [params] = useSearchParams();
  const table = params.get("table");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<number | null>(null);
  const { data, isLoading, error } = useQuery<Data>({
    queryKey: ["menu", slug, table],
    queryFn: async () =>
      (
        await api.get(`/public/menu/${slug}`, {
          params: table ? { table } : undefined,
        })
      ).data,
  });
  const lines = useCart((s) => s.carts[slug] ?? EMPTY_CART);
  const add = useCart((s) => s.add);
  const change = useCart((s) => s.change);
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const total = lines.reduce((n, l) => n + l.quantity * l.dish.price, 0);
  if (isLoading)
    return (
      <div className="screen-center">
        <span className="orb" /> Preparing the menu…
      </div>
    );
  if (error || !data)
    return (
      <div className="screen-center">
        This menu is unavailable. <Link to="/">Return home</Link>
      </div>
    );
  const r = data.restaurant;
  const visible = data.items.filter(
    (d) =>
      (category === null || d.categoryId === category) &&
      `${d.name} ${d.description}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main className="menu-page">
      <header className="menu-top">
        <Link className="brand" to="/">
          <span className="brand-icon">
            <UtensilsCrossed size={18} />
          </span>
          DineFlow<span className="brand-dot">.</span>
        </Link>
        <span>THE DIGITAL MENU</span>
      </header>
      <section className="menu-banner">
        <div>
          <span className="eyebrow">WELCOME TO THE TABLE</span>
          <h1>{r.name}</h1>
          <p>{r.description || "Discover something delicious today."}</p>
          <div className="banner-meta">
            <span className={r.open ? "status-open" : "status-closed"}>
              {r.open ? "Open for orders" : "Currently closed"}
            </span>
            {data.tableNumber && <span>Table {data.tableNumber}</span>}
          </div>
        </div>
        <div className="menu-banner-art">
          <span>
            GOOD FOOD,
            <br />
            GOOD MOMENTS.
          </span>
        </div>
      </section>
      <div className="menu-content">
        <div className="menu-intro">
          <div>
            <span className="eyebrow">MADE WITH CARE</span>
            <h2>
              Explore our menu<span className="brand-dot">.</span>
            </h2>
          </div>
          <label className="search-box">
            <Search size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find your next favorite"
              aria-label="Search dishes"
            />
          </label>
        </div>
        <div className="category-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={category === null}
            className={category === null ? "active" : ""}
            onClick={() => setCategory(null)}
          >
            All dishes
          </button>
          {data.categories.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={category === c.id}
              className={category === c.id ? "active" : ""}
              onClick={() => setCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="dish-grid">
          {visible.map((d) => {
            const quantity =
              lines.find((l) => l.dish.id === d.id)?.quantity || 0;
            return (
              <article className="dish-card" key={d.id}>
                <div className="dish-image">
                  {d.imageUrl ? (
                    <img src={d.imageUrl} alt={d.name} loading="lazy" />
                  ) : (
                    <div className="dish-placeholder">
                      <UtensilsCrossed size={44} />
                    </div>
                  )}
                  {d.tag && <span className="dish-tag">{d.tag}</span>}
                </div>
                <div className="dish-info">
                  <div className="dish-type">
                    <Leaf size={13} />
                    {d.foodType?.replace("_", " ").toLowerCase()}
                  </div>
                  <h3>{d.name}</h3>
                  <p>{d.description}</p>
                  <div className="dish-bottom">
                    <strong>₹{Number(d.price).toFixed(0)}</strong>
                    {!d.available ? (
                      <span className="sold-out">Sold out</span>
                    ) : quantity ? (
                      <div className="quantity">
                        <button
                          aria-label={`Remove ${d.name}`}
                          onClick={() => change(slug, d.id, -1)}
                        >
                          <Minus size={16} />
                        </button>
                        <span>{quantity}</span>
                        <button
                          aria-label={`Add ${d.name}`}
                          onClick={() => add(slug, d)}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    ) : (
                      <button
                        className="add-button"
                        onClick={() => add(slug, d)}
                        aria-label={`Add ${d.name} to cart`}
                      >
                        <Plus size={17} /> Add
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {visible.length === 0 && (
          <div className="empty-state">
            No dishes found. Try another search or category.
          </div>
        )}
      </div>
      {count > 0 && (
        <Link
          className="cart-bar"
          to={`/m/${slug}/checkout${table ? `?table=${table}` : ""}`}
        >
          <span className="cart-count">
            <ShoppingBag size={18} />
            {count}
          </span>
          <span>View your order</span>
          <strong>₹{total.toFixed(0)}</strong>
          <ArrowRight size={18} />
        </Link>
      )}
    </main>
  );
}
