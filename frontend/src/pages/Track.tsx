import { useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Client } from "@stomp/stompjs";
import {
  Check,
  ChefHat,
  Clock,
  PackageCheck,
  UtensilsCrossed,
} from "lucide-react";
import { api } from "../lib/api";
const steps = ["NEW", "ACCEPTED", "PREPARING", "READY", "COMPLETED"];
export default function Track() {
  const { token = "" } = useParams();
  const loc = useLocation();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["order", token],
    queryFn: async () => (await api.get(`/public/orders/${token}`)).data,
    refetchInterval: 15000,
  });
  useEffect(() => {
    const c = new Client({
      brokerURL: import.meta.env.VITE_WS_URL || "ws://localhost:8080/ws",
      reconnectDelay: 5000,
      onConnect: () =>
        c.subscribe(`/topic/orders/${token}/status`, () =>
          qc.invalidateQueries({ queryKey: ["order", token] }),
        ),
    });
    c.activate();
    return () => {
      void c.deactivate();
    };
  }, [token, qc]);
  if (isLoading)
    return (
      <div className="screen-center">
        <span className="orb" /> Checking your order…
      </div>
    );
  if (error || !data)
    return <div className="screen-center">Order not found.</div>;
  const index = steps.indexOf(data.status);
  return (
    <main className="track-page">
      <header>
        <Link className="brand" to="/">
          DineFlow<span className="brand-dot">.</span>
        </Link>
      </header>
      <div className="track-card">
        <div className="success-icon">
          <Check size={34} />
        </div>
        <span className="eyebrow">
          {loc.state?.confirmation ? "ORDER PLACED" : "LIVE ORDER STATUS"}
        </span>
        <h1>
          {data.status === "CANCELLED"
            ? "Order cancelled"
            : "Your order is in good hands."}
        </h1>
        <p>
          Order <strong>{data.orderNumber}</strong> at {data.restaurantName}
        </p>
        <div className="timeline">
          {steps.map((s, i) => (
            <div
              className={"timeline-step " + (i <= index ? "done" : "")}
              key={s}
            >
              <span className="timeline-dot">
                {i < index ? (
                  <Check size={17} />
                ) : i === 2 ? (
                  <ChefHat size={17} />
                ) : i === 3 ? (
                  <PackageCheck size={17} />
                ) : i === 0 ? (
                  <UtensilsCrossed size={17} />
                ) : (
                  <Clock size={17} />
                )}
              </span>
              <div>
                <strong>
                  {s === "NEW"
                    ? "Order received"
                    : s === "ACCEPTED"
                      ? "Accepted"
                      : s === "PREPARING"
                        ? "Preparing"
                        : s === "READY"
                          ? "Ready to serve"
                          : "Completed"}
                </strong>
                <small>
                  {i === index
                    ? "Current status"
                    : i < index
                      ? "Done"
                      : "Coming up"}
                </small>
              </div>
            </div>
          ))}
        </div>
        <div className="track-total">
          <span>
            {data.items?.length || 0} items ·{" "}
            {data.orderType?.replace("_", " ").toLowerCase()}
          </span>
          <strong>₹{Number(data.total).toFixed(2)}</strong>
        </div>
        <Link className="button wide" to={`/m/${data.restaurantSlug}`}>
          Back to menu
        </Link>
      </div>
    </main>
  );
}
