"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { normalizeProduct } from "@/lib/normalize";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
      ]);
      const [productsData, categoriesData] = await Promise.all([
        productsResponse.json(),
        categoriesResponse.json(),
      ]);
      if (!productsResponse.ok) throw new Error(productsData.error || "Impossible de charger les produits.");
      if (!categoriesResponse.ok) throw new Error(categoriesData.error || "Impossible de charger les catégories.");
      setProducts((productsData.products || []).map(normalizeProduct));
      setCategories(categoriesData.categories || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id, name) {
    if (!confirm(`Supprimer "${name}" ?`)) return;
    const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Impossible de supprimer le produit.");
      return;
    }
    load();
  }

  const filtered = useMemo(
    () => (categoryFilter ? products.filter((p) => p.category === categoryFilter) : products),
    [products, categoryFilter]
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="section-title">Produits</h1>
          <p className="section-subtitle">{products.length} produit(s) au catalogue</p>
        </div>
        <Link href="/admin/produits/nouveau" className="btn btn-primary">+ Ajouter un produit</Link>
      </div>

      <div className="filters">
        <button className={!categoryFilter ? "pill active" : "pill"} onClick={() => setCategoryFilter("")}>Toutes</button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            className={categoryFilter === cat.slug ? "pill active" : "pill"}
            onClick={() => setCategoryFilter(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {error && <p className="error-text" role="alert">{error}</p>}
      {loading ? (
        <p className="empty-state">Chargement...</p>
      ) : filtered.length === 0 ? (
        <p className="empty-state">Aucun produit dans cette catégorie.</p>
      ) : (
        <div className="card products-table">
          {filtered.map((p) => (
            <div key={p.id} className="product-row">
              <img src={p.image} alt={p.name} />
              <div className="row-info">
                <p className="row-name">{p.name}</p>
                <p className="row-meta">{p.category} / {p.subcategory}</p>
              </div>
              <span className={`badge ${p.inStock ? "badge-success" : "badge-danger"}`}>
                {p.inStock ? "En stock" : "Rupture"}
              </span>
              <b className="row-price">{formatPrice(p.price)}</b>
              <div className="row-actions">
                <Link href={`/admin/produits/${p.id}`} className="btn btn-outline btn-sm">Modifier</Link>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.name)}>Suppr.</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .page-head { display: flex; justify-content: space-between; align-items: start; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
        .error-text { color: var(--danger); margin-bottom: 14px; }
        .filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
        .pill {
          padding: 7px 16px; border-radius: 999px; border: 1.5px solid var(--border);
          background: white; font-size: 0.82rem; font-weight: 600;
        }
        .pill.active { background: var(--dark); color: var(--light); border-color: var(--dark); }
        .products-table { padding: 8px 20px; }
        .product-row {
          display: grid; grid-template-columns: 56px 1fr 100px 90px auto;
          align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--border);
        }
        .product-row:last-child { border-bottom: none; }
        .product-row img { width: 56px; height: 56px; object-fit: cover; border-radius: 8px; }
        .row-name { font-weight: 600; font-size: 0.92rem; }
        .row-meta { font-size: 0.78rem; color: var(--muted); }
        .row-actions { display: flex; gap: 8px; }
        .btn-sm { padding: 6px 12px; font-size: 0.78rem; }
        @media (max-width: 760px) {
          .product-row { grid-template-columns: 44px 1fr; row-gap: 6px; }
          .row-price, .row-actions, .badge { grid-column: 2 / 3; }
        }
      `}</style>
    </div>
  );
}
