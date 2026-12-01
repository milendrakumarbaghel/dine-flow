import ThemeToggle from "../components/ui/ThemeToggle";
import axios from "axios";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Client } from "@stomp/stompjs";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Layers3,
  Grid2X2,
  QrCode,
  ClipboardList,
  Settings,
  LogOut,
  Plus,
  Trash2,
  ArrowRight,
  Menu as MenuIcon,
  X,
  ExternalLink,
  Download,
  RefreshCcw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  api,
  message,
  type Restaurant,
  type Category,
  type Dish,
  type Table,
  type Order,
} from "../lib/api";
type Tab =
  | "Overview"
  | "Restaurant"
  | "Categories"
  | "Menu"
  | "Tables"
  | "QR Codes"
  | "Orders"
  | "Settings";
const navItems: [Tab, typeof LayoutDashboard][] = [
  ["Overview", LayoutDashboard],
  ["Restaurant", UtensilsCrossed],
  ["Categories", Layers3],
  ["Menu", Grid2X2],
  ["Tables", Grid2X2],
  ["QR Codes", QrCode],
  ["Orders", ClipboardList],
  ["Settings", Settings],
];
const next: Record<string, string> = {
  NEW: "ACCEPTED",
  ACCEPTED: "PREPARING",
  PREPARING: "READY",
  READY: "COMPLETED",
};
export default function Owner() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("Overview");
  const [mobile, setMobile] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const {
    data: restaurants = [],
    isPending: restaurantsPending,
    isError: restaurantsFailed,
    error: restaurantsError,
    refetch: refetchRestaurants,
  } = useQuery<Restaurant[]>({
    queryKey: ["restaurants"],
    queryFn: async () => (await api.get("/owner/restaurants")).data,
    enabled: !!localStorage.getItem("accessToken"),
  });
  const [id, setId] = useState<number | null>(null);
  useEffect(() => {
    if (!localStorage.getItem("accessToken"))
      navigate("/login", { replace: true });
  }, [navigate]);
  useEffect(() => {
    if (
      restaurantsFailed &&
      axios.isAxiosError(restaurantsError) &&
      restaurantsError.response?.status === 401
    ) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate("/login", { replace: true });
    }
  }, [restaurantsFailed, restaurantsError, navigate]);
  useEffect(() => {
    if (restaurants.length && id === null) setId(restaurants[0].id);
  }, [restaurants, id]);
  const r = restaurants.find((x) => x.id === id);
  const ownerAccessDenied =
    restaurantsFailed &&
    axios.isAxiosError(restaurantsError) &&
    restaurantsError.response?.status === 403;
  const base = `/owner/restaurants/${id}`;
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories", id],
    queryFn: async () => (await api.get(`${base}/categories`)).data,
    enabled: !!id,
  });
  const { data: dishes = [] } = useQuery<Dish[]>({
    queryKey: ["dishes", id],
    queryFn: async () => (await api.get(`${base}/menu`)).data,
    enabled: !!id,
  });
  const { data: tables = [] } = useQuery<Table[]>({
    queryKey: ["tables", id],
    queryFn: async () => (await api.get(`${base}/tables`)).data,
    enabled: !!id,
  });
  const { data: orders = [] } = useQuery<
    { order: Order; items: { itemName: string; quantity: number }[] }[]
  >({
    queryKey: ["orders", id],
    queryFn: async () => (await api.get(`${base}/orders`)).data,
    enabled: !!id,
    refetchInterval: 15000,
  });
  const { data: stats } = useQuery<Record<string, number>>({
    queryKey: ["stats", id],
    queryFn: async () => (await api.get(`${base}/stats`)).data,
    enabled: !!id,
  });
  useEffect(() => {
    if (!id) return;
    const c = new Client({
      brokerURL: import.meta.env.VITE_WS_URL || "ws://localhost:8080/ws",
      reconnectDelay: 5000,
      onConnect: () =>
        c.subscribe(
          `/topic/restaurants/${id}/orders`,
          () => {
            qc.invalidateQueries({ queryKey: ["orders", id] });
            qc.invalidateQueries({ queryKey: ["stats", id] });
          },
          { Authorization: `Bearer ${localStorage.getItem("accessToken")}` },
        ),
    });
    c.activate();
    return () => {
      void c.deactivate();
    };
  }, [id, qc]);
  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await qc.invalidateQueries();
      return true;
    } catch (e) {
      setError(message(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  function form(e: FormEvent<HTMLFormElement>) {
    return Object.fromEntries(new FormData(e.currentTarget));
  }
  function signout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/login", { replace: true });
  }
  return (
    <div className="owner-shell">
      <aside className={"sidebar " + (mobile ? "show" : "")}>
        <div className="sidebar-top">
          <Link className="brand" to="/">
            DineFlow<span className="brand-dot">.</span>
          </Link>
          <button
            className="icon-button close-nav"
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          >
            <X />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        {restaurants.length > 1 && (
          <select
            aria-label="Choose restaurant"
            value={id || ""}
            onChange={(e) => setId(Number(e.target.value))}
          >
            {restaurants.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        )}
        <nav className="owner-nav">
          {navItems.map(([name, Icon]) => {
            const requiresRestaurant = ![
              "Overview",
              "Restaurant",
              "Settings",
            ].includes(name);
            const unavailable = requiresRestaurant && !r;
            return (
              <button
                className={tab === name ? "active" : ""}
                key={name}
                disabled={unavailable}
                title={unavailable ? "Create a restaurant first" : undefined}
                onClick={() => {
                  setTab(name);
                  setMobile(false);
                }}
              >
                <Icon size={19} />
                {name}
              </button>
            );
          })}
        </nav>
        {!restaurantsPending && !restaurantsFailed && !r && (
          <p className="sidebar-hint">
            Create a restaurant to unlock your menu, tables, QR codes, and
            orders.
          </p>
        )}
        <div className="sidebar-bottom">
          <button onClick={signout}>
            <LogOut size={18} /> Log out
          </button>
        </div>
      </aside>
      <main className="owner-main">
        <header className="owner-header">
          <button
            className="icon-button owner-mobile-toggle"
            onClick={() => setMobile(true)}
            aria-label="Open navigation"
          >
            <MenuIcon />
          </button>
          <div>
            <span className="eyebrow">RESTAURANT WORKSPACE</span>
            <h1>
              {tab}
              <span className="brand-dot">.</span>
            </h1>
          </div>
          <div className="owner-header-actions">
            {r && (
              <Link
                className="outline-button"
                to={`/m/${r.slug}`}
                target="_blank"
              >
                View menu <ExternalLink size={16} />
              </Link>
            )}
          </div>
        </header>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        {tab === "Settings" ? (
          <section className="owner-section">
            <h2>Account settings</h2>
            <p>Signed in to DineFlow.</p>
            <div className="theme-setting">
              <span>Appearance</span>
              <ThemeToggle />
            </div>
            <button className="outline-button" onClick={signout}>
              Log out
            </button>
          </section>
        ) : restaurantsPending ? (
          <section className="owner-section">
            <div className="empty-state">Loading your restaurants…</div>
          </section>
        ) : restaurantsFailed ? (
          <section className="owner-section">
            <div className="empty-state" role="alert">
              <h2>
                {ownerAccessDenied
                  ? "You can’t access this workspace."
                  : "Couldn’t load your restaurants."}
              </h2>
              <p>
                {ownerAccessDenied
                  ? "Your session may have expired, or this account may not have owner access. Sign in again with an owner account."
                  : message(restaurantsError)}
              </p>
              <button
                className="button owner-empty-action"
                onClick={
                  ownerAccessDenied ? signout : () => void refetchRestaurants()
                }
              >
                {ownerAccessDenied ? "Sign in again" : "Try again"}
              </button>
            </div>
          </section>
        ) : !r && tab === "Overview" ? (
          <section className="owner-section">
            <div className="empty-state">
              <h2>Your workspace starts with a restaurant.</h2>
              <p>
                Create one to manage categories, menu items, tables, QR codes,
                and orders.
              </p>
              <button
                className="button owner-empty-action"
                onClick={() => setTab("Restaurant")}
              >
                Create restaurant
              </button>
            </div>
          </section>
        ) : !r ? (
          <section className="owner-section">
            <div className="empty-state">
              <h2>Let’s create your restaurant.</h2>
              <p>Your menu and QR code start here.</p>
            </div>
            <RestaurantForm
              save={(p) =>
                act(async () => {
                  await api.post("/owner/restaurants", p);
                })
              }
              busy={busy}
            />
          </section>
        ) : (
          <>
            <div className="owner-subtitle">
              {r.name} <span>·</span> {r.open ? "Open for orders" : "Closed"}
            </div>
            {tab === "Overview" && (
              <>
                <div className="stats-grid">
                  {[
                    ["Menu items", "menuItems"],
                    ["Categories", "categories"],
                    ["Available", "available"],
                    ["Today’s orders", "todayOrders"],
                    ["Pending", "pending"],
                    ["Completed", "completed"],
                    ["Completed value", "revenue"],
                  ].map(([label, key]) => (
                    <div className="stat-card" key={key}>
                      <span>{label}</span>
                      <strong>
                        {key === "revenue" ? "₹" : ""}
                        {stats?.[key] ?? "—"}
                      </strong>
                    </div>
                  ))}
                </div>
                <div className="owner-section">
                  <div className="section-row">
                    <div>
                      <span className="eyebrow">ORDER FLOW</span>
                      <h2>Order status</h2>
                    </div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart
                        data={[
                          "NEW",
                          "ACCEPTED",
                          "PREPARING",
                          "READY",
                          "COMPLETED",
                        ].map((status) => ({
                          status,
                          count: orders.filter((x) => x.order.status === status)
                            .length,
                        }))}
                      >
                        <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          fill="#e96f50"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="owner-section">
                  <div className="section-row">
                    <div>
                      <span className="eyebrow">RECENT ACTIVITY</span>
                      <h2>Latest orders</h2>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => setTab("Orders")}
                    >
                      See all <ArrowRight size={16} />
                    </button>
                  </div>
                  <OrderList
                    orders={orders.slice(0, 4)}
                    update={(oid, status) =>
                      act(() =>
                        api.patch(`${base}/orders/${oid}/status`, { status }),
                      )
                    }
                    busy={busy}
                  />
                </div>
              </>
            )}
            {tab === "Restaurant" && (
              <section className="owner-section">
                <div className="section-row">
                  <div>
                    <span className="eyebrow">YOUR PLACE</span>
                    <h2>Restaurant profile</h2>
                  </div>
                </div>
                <RestaurantForm
                  restaurant={r}
                  save={(p) => act(() => api.put(`${base}`, p))}
                  busy={busy}
                />
              </section>
            )}
            {tab === "Categories" && (
              <section className="owner-section">
                <div className="section-row">
                  <div>
                    <span className="eyebrow">ORGANIZE YOUR MENU</span>
                    <h2>Categories</h2>
                  </div>
                </div>
                <form
                  className="inline-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const p = form(e);
                    act(() =>
                      api.post(`${base}/categories`, {
                        name: p.name,
                        displayOrder: categories.length,
                      }),
                    );
                    e.currentTarget.reset();
                  }}
                >
                  <input
                    name="name"
                    required
                    placeholder="New category name"
                    aria-label="New category name"
                  />
                  <button className="button" disabled={busy}>
                    <Plus size={17} /> Add category
                  </button>
                </form>
                <div className="simple-list">
                  {categories.map((c) => (
                    <div key={c.id}>
                      {editingCategory?.id === c.id ? (
                        <form
                          className="inline-edit"
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const name = new FormData(e.currentTarget).get(
                              "name",
                            );
                            if (
                              await act(() =>
                                api.put(`${base}/categories/${c.id}`, {
                                  name,
                                  displayOrder: c.displayOrder,
                                }),
                              )
                            )
                              setEditingCategory(null);
                          }}
                        >
                          <input
                            name="name"
                            defaultValue={c.name}
                            required
                            aria-label={`Edit ${c.name}`}
                          />
                          <button className="text-button" disabled={busy}>
                            Save
                          </button>
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => setEditingCategory(null)}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <strong>{c.name}</strong>
                      )}
                      <span>
                        {dishes.filter((d) => d.categoryId === c.id).length}{" "}
                        dishes
                      </span>
                      <button
                        className="text-button"
                        onClick={() => setEditingCategory(c)}
                      >
                        Edit
                      </button>
                      <button
                        className="icon-button danger"
                        title="Delete category"
                        aria-label={`Delete ${c.name}`}
                        onClick={() => {
                          if (confirm(`Delete ${c.name}?`))
                            act(() => api.delete(`${base}/categories/${c.id}`));
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {tab === "Menu" && (
              <section className="owner-section">
                <div className="section-row">
                  <div>
                    <span className="eyebrow">CURATE YOUR OFFERING</span>
                    <h2>Menu items</h2>
                  </div>
                </div>
                <DishForm
                  base={base}
                  categories={categories}
                  save={(p) => act(() => api.post(`${base}/menu`, p))}
                  busy={busy}
                />
                {editingDish && (
                  <div className="edit-dish-panel">
                    <h3>Edit {editingDish.name}</h3>
                    <DishForm
                      key={editingDish.id}
                      base={base}
                      categories={categories}
                      dish={editingDish}
                      save={async (p) => {
                        const ok = await act(() =>
                          api.put(`${base}/menu/${editingDish.id}`, p),
                        );
                        if (ok) setEditingDish(null);
                        return ok;
                      }}
                      busy={busy}
                    />
                    <button
                      className="text-button"
                      onClick={() => setEditingDish(null)}
                    >
                      Cancel editing
                    </button>
                  </div>
                )}
                <div className="owner-dishes">
                  {dishes.map((d) => (
                    <div className="owner-dish" key={d.id}>
                      {d.imageUrl ? (
                        <img src={d.imageUrl} alt="" />
                      ) : (
                        <div className="dish-mini-placeholder">
                          <UtensilsCrossed size={24} />
                        </div>
                      )}
                      <div>
                        <strong>{d.name}</strong>
                        <small>
                          {categories.find((c) => c.id === d.categoryId)?.name}{" "}
                          · ₹{d.price}
                        </small>
                      </div>
                      <label className="toggle-label">
                        <input
                          type="checkbox"
                          checked={d.available}
                          onChange={() =>
                            act(() =>
                              api.put(`${base}/menu/${d.id}`, {
                                ...d,
                                available: !d.available,
                              }),
                            )
                          }
                        />{" "}
                        Available
                      </label>
                      <button
                        className="text-button"
                        onClick={() => setEditingDish(d)}
                      >
                        Edit
                      </button>
                      <button
                        className="icon-button danger"
                        title="Delete dish"
                        onClick={() => {
                          if (confirm(`Delete ${d.name}?`))
                            act(() => api.delete(`${base}/menu/${d.id}`));
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {tab === "Tables" && (
              <section className="owner-section">
                <div className="section-row">
                  <div>
                    <span className="eyebrow">YOUR FLOOR</span>
                    <h2>Dining tables</h2>
                  </div>
                </div>
                <form
                  className="inline-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const p = form(e);
                    act(() =>
                      api.post(`${base}/tables`, {
                        tableNumber: p.tableNumber,
                        active: true,
                      }),
                    );
                    e.currentTarget.reset();
                  }}
                >
                  <input
                    name="tableNumber"
                    required
                    placeholder="e.g. Table 01"
                    aria-label="Table name"
                  />
                  <button className="button" disabled={busy}>
                    <Plus size={17} /> Add table
                  </button>
                </form>
                <div className="table-grid">
                  {tables.map((t) => (
                    <div className="table-card" key={t.id}>
                      <span>TABLE</span>
                      <h3>{t.tableNumber}</h3>
                      <small>{t.active ? "Active" : "Inactive"}</small>
                      <div>
                        <button
                          className="text-button"
                          onClick={() =>
                            act(() =>
                              api.put(`${base}/tables/${t.id}`, {
                                tableNumber: t.tableNumber,
                                active: !t.active,
                              }),
                            )
                          }
                        >
                          {t.active ? "Deactivate" : "Activate"}
                        </button>
                        <a
                          className="text-button"
                          href={`${api.defaults.baseURL}${base}/tables/${t.id}/qr`}
                          onClick={(e) => {
                            e.preventDefault();
                            downloadQr(
                              `${base}/tables/${t.id}/qr`,
                              `${r.slug}-${t.tableNumber}.png`,
                            );
                          }}
                        >
                          <Download size={15} /> QR
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {tab === "QR Codes" && (
              <section className="owner-section qr-section">
                <div>
                  <span className="eyebrow">READY TO SCAN</span>
                  <h2>Your QR codes</h2>
                  <p>
                    Print these codes for your tables. Your menu can change
                    without reprinting.
                  </p>
                  <div className="qr-actions">
                    <button
                      className="button"
                      onClick={() =>
                        downloadQr(`${base}/qr`, `${r.slug}-menu.png`)
                      }
                    >
                      <Download size={17} /> Download menu QR
                    </button>
                    <button
                      className="outline-button"
                      onClick={() =>
                        navigator.clipboard.writeText(
                          `${location.origin}/m/${r.slug}`,
                        )
                      }
                    >
                      Copy menu link
                    </button>
                  </div>
                  <h3>Table QR codes</h3>
                  <div className="qr-table-list">
                    {tables.map((t) => (
                      <button
                        key={t.id}
                        onClick={() =>
                          downloadQr(
                            `${base}/tables/${t.id}/qr`,
                            `${r.slug}-${t.tableNumber}.png`,
                          )
                        }
                      >
                        <QrCode size={18} />
                        {t.tableNumber}
                        <Download size={16} />
                      </button>
                    ))}
                  </div>
                </div>
                <QrPreview base={base} name={r.name} />
              </section>
            )}
            {tab === "Orders" && (
              <section className="owner-section">
                <div className="section-row">
                  <div>
                    <span className="eyebrow">LIVE KITCHEN FEED</span>
                    <h2>Orders</h2>
                  </div>
                  <button
                    className="outline-button"
                    onClick={() =>
                      qc.invalidateQueries({ queryKey: ["orders", id] })
                    }
                  >
                    <RefreshCcw size={16} /> Refresh
                  </button>
                </div>
                <OrderList
                  orders={orders}
                  update={(oid, status) =>
                    act(() =>
                      api.patch(`${base}/orders/${oid}/status`, { status }),
                    )
                  }
                  busy={busy}
                />
              </section>
            )}
          </>
        )}
      </main>
      {mobile && (
        <button
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
    </div>
  );
}
async function downloadQr(path: string, name: string) {
  const r = await api.get(path, { responseType: "blob" });
  const url = URL.createObjectURL(r.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
function RestaurantForm({
  restaurant,
  save,
  busy,
}: {
  restaurant?: Restaurant;
  save: (p: object) => void;
  busy: boolean;
}) {
  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault();
        const p = Object.fromEntries(new FormData(e.currentTarget));
        save({
          ...p,
          open: p.open === "on",
          openingTime: p.openingTime || null,
          closingTime: p.closingTime || null,
        });
      }}
    >
      <label>
        Restaurant name
        <input
          name="name"
          required
          defaultValue={restaurant?.name}
          placeholder="The Good Table"
        />
      </label>
      <label>
        Public link slug
        <input
          name="slug"
          required
          pattern="[a-z0-9-]+"
          defaultValue={restaurant?.slug}
          readOnly={!!restaurant}
          placeholder="the-good-table"
        />
      </label>
      <label>
        Description
        <textarea
          name="description"
          rows={3}
          defaultValue={restaurant?.description}
        />
      </label>
      <label>
        Address
        <input name="address" defaultValue={restaurant?.address} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={restaurant?.phone} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={restaurant?.email} />
      </label>
      <label>
        Logo image URL
        <input name="logoUrl" type="url" defaultValue={restaurant?.logoUrl} />
      </label>
      <label>
        Opening time
        <input
          name="openingTime"
          type="time"
          defaultValue={restaurant?.openingTime}
        />
      </label>
      <label>
        Closing time
        <input
          name="closingTime"
          type="time"
          defaultValue={restaurant?.closingTime}
        />
      </label>
      <label className="check-label">
        <input
          name="open"
          type="checkbox"
          defaultChecked={restaurant?.open ?? true}
        />{" "}
        Open for orders
      </label>
      <button className="button" disabled={busy}>
        {restaurant ? "Save changes" : "Create restaurant"}{" "}
        <ArrowRight size={17} />
      </button>
    </form>
  );
}
function DishForm({
  base,
  categories,
  save,
  busy,
  dish,
}: {
  base: string;
  categories: Category[];
  save: (p: object) => Promise<boolean>;
  busy: boolean;
  dish?: Dish;
}) {
  const [image, setImage] = useState(dish?.imageUrl || "");
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  async function upload(file: File) {
    setUploadError("");
    setProgress(1);
    const body = new FormData();
    body.append("file", file);
    try {
      const r = await api.post(`${base}/images`, body, {
        onUploadProgress: (e) =>
          setProgress(Math.round(e.progress ? e.progress * 100 : 0)),
      });
      setImage(r.data.url);
      setProgress(0);
    } catch (e) {
      setUploadError(message(e));
      setProgress(0);
    }
  }
  return (
    <form
      className="admin-form dish-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const target = e.currentTarget;
        const p = Object.fromEntries(new FormData(target));
        const ok = await save({
          ...p,
          categoryId: Number(p.categoryId),
          price: Number(p.price),
          available: dish?.available ?? true,
        });
        if (ok && !dish) {
          target.reset();
          setImage("");
        }
      }}
    >
      <label>
        Dish name
        <input
          name="name"
          required
          placeholder="Signature dish"
          defaultValue={dish?.name}
        />
      </label>
      <label>
        Price (₹)
        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          required
          defaultValue={dish?.price}
        />
      </label>
      <label>
        Category
        <select name="categoryId" required defaultValue={dish?.categoryId}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Food type
        <select name="foodType" defaultValue={dish?.foodType}>
          <option value="VEGETARIAN">Vegetarian</option>
          <option value="NON_VEGETARIAN">Non-vegetarian</option>
          <option value="EGG">Egg</option>
        </select>
      </label>
      <label>
        Description
        <input
          name="description"
          placeholder="A few words about this dish"
          defaultValue={dish?.description}
        />
      </label>
      <label>
        Dish image
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        {progress > 0 && <small>Uploading image… {progress}%</small>}
        {uploadError && <small className="form-error">{uploadError}</small>}
        <input
          name="imageUrl"
          type="url"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Or paste an image URL"
        />
      </label>
      <label>
        Tag
        <select name="tag" defaultValue={dish?.tag || ""}>
          <option value="">None</option>
          <option>Popular</option>
          <option>Bestseller</option>
          <option>New</option>
          <option>Chef's Pick</option>
        </select>
      </label>
      <button className="button" disabled={busy || !categories.length}>
        <Plus size={17} /> {dish ? "Save dish" : "Add dish"}
      </button>
      {!categories.length && <small>Create a category first.</small>}
    </form>
  );
}
function OrderList({
  orders,
  update,
  busy,
}: {
  orders: { order: Order; items: { itemName: string; quantity: number }[] }[];
  update: (id: number, status: string) => void;
  busy: boolean;
}) {
  return orders.length ? (
    <div className="order-list">
      {orders.map(({ order: o, items }) => (
        <article className="order-card" key={o.id}>
          <div>
            <span className="order-number">{o.orderNumber}</span>
            <h3>{o.customerName}</h3>
            <p>{items.map((i) => `${i.quantity}× ${i.itemName}`).join(", ")}</p>
            {o.specialInstructions && (
              <small>Note: {o.specialInstructions}</small>
            )}
          </div>
          <div className="order-meta">
            <span className={"order-status status-" + o.status.toLowerCase()}>
              {o.status}
            </span>
            <strong>₹{Number(o.totalAmount).toFixed(2)}</strong>
            <small>{o.orderType?.replace("_", " ")}</small>
            {next[o.status] && (
              <button
                className="outline-button"
                disabled={busy}
                onClick={() => update(o.id, next[o.status])}
              >
                Mark {next[o.status].toLowerCase()}
              </button>
            )}
            {o.status === "NEW" && (
              <button
                className="text-button danger"
                disabled={busy}
                onClick={() => update(o.id, "CANCELLED")}
              >
                Cancel
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  ) : (
    <div className="empty-state">
      <ClipboardList size={34} />
      <h3>No orders yet</h3>
      <p>New orders will appear here as guests place them.</p>
    </div>
  );
}

function QrPreview({ base, name }: { base: string; name: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let active = true;
    let created = "";
    api
      .get(`${base}/qr`, { responseType: "blob" })
      .then((r) => {
        if (active) {
          created = URL.createObjectURL(r.data);
          setUrl(created);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [base]);
  return (
    <div className="qr-preview">
      {url ? (
        <img src={url} alt={`Scannable menu QR code for ${name}`} />
      ) : (
        <QrCode size={92} strokeWidth={1} />
      )}
      <span>{name}</span>
      <small>Scan to explore the menu</small>
    </div>
  );
}
