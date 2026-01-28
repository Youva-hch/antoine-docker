import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const API = "/api/pg";

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

function useCustomers() {
  return useQuery({
    queryKey: ["customers"],
    queryFn: () => fetchJson(`${API}/customers`),
  });
}

function useOrders(customerId) {
  const isAll = customerId === "all";
  return useQuery({
    queryKey: isAll ? ["orders", "all"] : ["orders", customerId],
    queryFn: () => {
      const url = isAll
        ? `${API}/orders`
        : `${API}/orders?customerId=${customerId}`;
      return fetchJson(url);
    },
    enabled: isAll || typeof customerId === "number",
  });
}

function CustomerList({ customers, selectedId, onSelect, isLoading, error }) {
  if (error) return <p className="list-msg list-msg--error">Erreur : {error.message}</p>;
  if (isLoading) return <p className="list-msg">Chargement…</p>;
  if (!customers?.length) return <p className="list-msg list-msg--empty">Aucun client.</p>;
  return (
    <ul className="customer-list">
      {customers.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            className={`customer-btn ${selectedId === c.id ? "customer-btn--active" : ""}`}
            onClick={() => onSelect(c.id)}
          >
            <span className="customer-name">{c.first_name} {c.last_name}</span>
            <span className="customer-email">{c.email}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function OrderList({ orders, isLoading, error, showCustomerName }) {
  if (error) return <p className="list-msg list-msg--error">Erreur : {error.message}</p>;
  if (isLoading) return <p className="list-msg">Chargement des commandes…</p>;
  if (!orders?.length) return <p className="list-msg list-msg--empty">Aucune commande.</p>;
  return (
    <ul className="order-list">
      {orders.map((o) => (
        <li key={o.id} className="order-card">
          <div className="order-header">
            <span className="order-id">#{o.id}</span>
            <span className={`order-status order-status--${o.status}`}>{o.status}</span>
            {showCustomerName && o.customer_name && (
              <span className="order-customer">{o.customer_name}</span>
            )}
            <span className="order-date">{new Date(o.ordered_at).toLocaleDateString("fr-FR")}</span>
          </div>
          <ul className="order-items">
            {(o.items || []).map((it, i) => (
              <li key={`${o.id}-${it.product_id}-${i}`} className="order-item">
                <span>{it.product_name}</span>
                <span>× {it.quantity}</span>
                <span>{Number(it.unit_price).toFixed(2)} €</span>
              </li>
            ))}
          </ul>
          <div className="order-total">
            Total : {((o.items || []).reduce((s, it) => s + Number(it.unit_price) * it.quantity, 0)).toFixed(2)} €
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [viewMode, setViewMode] = useState("all");
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const queryClient = useQueryClient();

  const customersQuery = useCustomers();
  const ordersQuery = useOrders(viewMode === "all" ? "all" : selectedCustomerId);

  const customers = customersQuery.data;
  const orders = ordersQuery.data;

  return (
    <div className="app">
      <header className="header">
        <h1>TP Shop Client</h1>
        <div className="header-actions">
          <button
            type="button"
            className="btn-refresh"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ["customers"] });
              queryClient.invalidateQueries({ queryKey: ["orders"] });
            }}
          >
            Rafraîchir
          </button>
        </div>
      </header>

      <div className="view-toggle">
        <button
          type="button"
          className={viewMode === "all" ? "active" : ""}
          onClick={() => {
            setViewMode("all");
            setSelectedCustomerId(null);
          }}
        >
          Toutes les commandes
        </button>
        <button
          type="button"
          className={viewMode === "customer" ? "active" : ""}
          onClick={() => setViewMode("customer")}
        >
          Par client
        </button>
      </div>

      <div className="layout">
        {viewMode === "customer" && (
          <aside className="sidebar">
            <h2>Clients</h2>
            <CustomerList
              customers={customers}
              selectedId={selectedCustomerId}
              onSelect={(id) => setSelectedCustomerId(id)}
              isLoading={customersQuery.isLoading}
              error={customersQuery.error}
            />
            {customers?.length && !selectedCustomerId && (
              <p className="hint">Sélectionnez un client pour voir ses commandes.</p>
            )}
          </aside>
        )}

        <main className="main">
          {viewMode === "customer" && !selectedCustomerId ? (
            <p className="list-msg">Sélectionnez un client.</p>
          ) : (
            <>
              <h2>
                {viewMode === "all"
                  ? "Toutes les commandes"
                  : (() => {
                      const c = customers?.find((x) => x.id === selectedCustomerId);
                      return c
                        ? `Commandes de ${c.first_name} ${c.last_name}`
                        : "Commandes du client";
                    })()}
              </h2>
              <OrderList
                orders={orders}
                isLoading={ordersQuery.isLoading}
                error={ordersQuery.error}
                showCustomerName={viewMode === "all"}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
