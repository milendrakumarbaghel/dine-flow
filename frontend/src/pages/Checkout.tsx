import { useState, useEffect, type FormEvent } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import { api, message } from "../lib/api";
import { EMPTY_CART, useCart } from "../store/cart";
export default function Checkout() {
  const { slug = "" } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const table = params.get("table");
  const lines = useCart((s) => s.carts[slug] ?? EMPTY_CART);
  const change = useCart((s) => s.change);
  const clear = useCart((s) => s.clear);
  const sync = useCart((s) => s.sync);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState(table ? "DINE_IN" : "TAKEAWAY");
  const { data } = useQuery({
    queryKey: ["menu", slug, table],
    queryFn: async () =>
      (
        await api.get(`/public/menu/${slug}`, {
          params: table ? { table } : undefined,
        })
      ).data,
  });
  useEffect(() => {
    if (data?.items) sync(slug, data.items);
  }, [data, slug, sync]);
  const subtotal = lines.reduce(
    (n, l) => n + l.quantity * Number(l.dish.price),
    0,
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      const fresh = (
        await api.get(`/public/menu/${slug}`, {
          params: table ? { table } : undefined,
        })
      ).data;
      if (!fresh.restaurant.open) throw Error("Restaurant is closed");
      for (const l of lines) {
        const item = fresh.items.find(
          (x: { id: number; available: boolean }) => x.id === l.dish.id,
        );
        if (!item?.available) throw Error(`${l.dish.name} is unavailable`);
        if (Number(item.price) !== Number(l.dish.price)) {
          sync(slug, fresh.items);
          throw Error(
            "Menu prices changed. Please review your order and submit again.",
          );
        }
      }
      const key = crypto.randomUUID();
      const r = await api.post(
        `/public/menu/${slug}/orders`,
        {
          customerName: form.get("customerName"),
          customerPhone: form.get("customerPhone"),
          orderType: type,
          tableIdentifier: type === "DINE_IN" ? table : null,
          specialInstructions: form.get("specialInstructions"),
          items: lines.map((l) => ({
            menuItemId: l.dish.id,
            quantity: l.quantity,
          })),
        },
        { headers: { "Idempotency-Key": key } },
      );
      clear(slug);
      nav(`/order/${r.data.trackingToken}`, { state: { confirmation: true } });
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <main className="checkout-page">
      <div className="checkout-header">
        <Link className="brand" to="/">
          DineFlow<span className="brand-dot">.</span>
        </Link>
        <Link
          className="back-link"
          to={`/m/${slug}${table ? `?table=${table}` : ""}`}
        >
          <ArrowLeft size={17} /> Back to menu
        </Link>
      </div>
      <div className="checkout-layout">
        <div>
          <span className="eyebrow">ALMOST THERE</span>
          <h1>
            Your order<span className="brand-dot">.</span>
          </h1>
          <p>Just a few details and we’ll send it to the kitchen.</p>
          <form id="checkout-form" onSubmit={submit}>
            <div className="form-card">
              <h2>How would you like it?</h2>
              <div className="choice-row">
                <button
                  type="button"
                  className={type === "DINE_IN" ? "selected" : ""}
                  onClick={() => setType("DINE_IN")}
                  disabled={!table}
                >
                  Dine in{" "}
                  {table && data?.tableNumber && (
                    <small>Table {data.tableNumber}</small>
                  )}
                </button>
                <button
                  type="button"
                  className={type === "TAKEAWAY" ? "selected" : ""}
                  onClick={() => setType("TAKEAWAY")}
                >
                  Takeaway
                </button>
              </div>
              {type === "DINE_IN" && !table && (
                <p className="form-error">
                  Scan a table QR code to order for dine in.
                </p>
              )}
            </div>
            <div className="form-card">
              <h2>Your details</h2>
              <label>
                Your name
                <input
                  name="customerName"
                  required
                  maxLength={160}
                  placeholder="What should we call you?"
                />
              </label>
              <label>
                Phone number <span className="optional">optional</span>
                <input
                  name="customerPhone"
                  type="tel"
                  placeholder="For order updates"
                />
              </label>
              <label>
                Special instructions <span className="optional">optional</span>
                <textarea
                  name="specialInstructions"
                  rows={3}
                  placeholder="Anything we should know?"
                />
              </label>
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
        <aside className="summary-card">
          <h2>Order summary</h2>
          {lines.length ? (
            lines.map((l) => (
              <div className="summary-line" key={l.dish.id}>
                <div>
                  <strong>{l.dish.name}</strong>
                  <small>₹{Number(l.dish.price).toFixed(0)} each</small>
                </div>
                <div className="quantity">
                  <button
                    aria-label={`Remove ${l.dish.name}`}
                    onClick={() => change(slug, l.dish.id, -1)}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{l.quantity}</span>
                  <button
                    aria-label={`Add ${l.dish.name}`}
                    onClick={() => change(slug, l.dish.id, 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>
              Your cart is empty. <Link to={`/m/${slug}`}>Explore menu</Link>
            </p>
          )}
          <div className="summary-total">
            <span>Subtotal</span>
            <strong>₹{subtotal.toFixed(2)}</strong>
          </div>
          <p className="payment-note">Payment is handled at the restaurant.</p>
          <button
            className="button wide"
            form="checkout-form"
            disabled={!lines.length || busy || (type === "DINE_IN" && !table)}
          >
            {busy ? (
              <>
                <span className="orb" /> Placing order…
              </>
            ) : (
              <>
                Place order <ArrowRight size={18} />
              </>
            )}
          </button>
        </aside>
      </div>
    </main>
  );
}
