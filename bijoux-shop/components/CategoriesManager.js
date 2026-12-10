"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CategoriesManager({ initialCategories }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [subcategoryNames, setSubcategoryNames] = useState(["Général"]);
  const [saving, setSaving] = useState(false);
  const [deletingSubcategory, setDeletingSubcategory] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, tagline, subcategories: subcategoryNames }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible d'ajouter la catégorie.");

      setCategories((current) => [...current, data.category]);
      setName("");
      setTagline("");
      setSubcategoryNames(["Général"]);
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function updateSubcategoryName(index, value) {
    setSubcategoryNames((current) => current.map((name, i) => (i === index ? value : name)));
  }

  function addSubcategoryField() {
    setSubcategoryNames((current) => [...current, ""]);
  }

  function removeSubcategoryField(index) {
    setSubcategoryNames((current) => current.filter((_, i) => i !== index));
  }

  async function handleDelete(category) {
    const productCount = Number(category.products_count || 0);
    const confirmMessage = productCount
      ? `Supprimer « ${category.name} » et ses ${productCount} produit(s) ? Les détails des anciennes commandes seront conservés.`
      : `Supprimer la catégorie « ${category.name} » ?`;
    if (!confirm(confirmMessage)) return;

    setError("");
    try {
      const response = await fetch(`/api/categories/${encodeURIComponent(category.slug)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de supprimer la catégorie.");

      setCategories((current) => current.filter((item) => item.slug !== category.slug));
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDeleteSubcategory(category, subcategory) {
    const productCount = Number(subcategory.products_count || 0);
    const confirmMessage = productCount
      ? `Supprimer « ${subcategory.name} » et ses ${productCount} produit(s) ? Les détails des anciennes commandes seront conservés.`
      : `Supprimer la sous-catégorie « ${subcategory.name} » ?`;
    if (!confirm(confirmMessage)) return;

    const key = `${category.slug}:${subcategory.slug}`;
    setDeletingSubcategory(key);
    setError("");
    try {
      const response = await fetch(
        `/api/categories/${encodeURIComponent(category.slug)}/subcategories/${encodeURIComponent(subcategory.slug)}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de supprimer la sous-catégorie.");

      setCategories((current) =>
        current.map((item) =>
          item.slug === category.slug
            ? {
                ...item,
                products_count: Math.max(0, Number(item.products_count || 0) - data.deletedProducts),
                subcategories: item.subcategories.filter((entry) => entry.slug !== subcategory.slug),
              }
            : item
        )
      );
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingSubcategory("");
    }
  }

  return (
    <div className="categories-manager">
      <form className="card category-form" onSubmit={handleSubmit}>
        <h2>Ajouter une catégorie</h2>
        <div className="field">
          <label htmlFor="category-name">Nom</label>
          <input
            id="category-name"
            required
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="category-tagline">Description courte (facultative)</label>
          <input
            id="category-tagline"
            maxLength={200}
            value={tagline}
            onChange={(event) => setTagline(event.target.value)}
          />
        </div>
        <div className="subcategories-fields">
          <label>Sous-catégories</label>
          {subcategoryNames.map((subcategoryName, index) => (
            <div className="subcategory-input" key={index}>
              <input
                required
                maxLength={100}
                aria-label={`Nom de la sous-catégorie ${index + 1}`}
                placeholder="Ex. Colliers"
                value={subcategoryName}
                onChange={(event) => updateSubcategoryName(index, event.target.value)}
              />
              {subcategoryNames.length > 1 && (
                <button
                  className="btn btn-outline btn-sm"
                  type="button"
                  onClick={() => removeSubcategoryField(index)}
                >
                  Retirer
                </button>
              )}
            </div>
          ))}
          <button
            className="btn btn-outline btn-sm add-subcategory"
            type="button"
            disabled={subcategoryNames.length >= 20}
            onClick={addSubcategoryField}
          >
            + Ajouter une sous-catégorie
          </button>
        </div>
        <p className="hint">Chaque catégorie doit garder au moins une sous-catégorie.</p>
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? "Ajout..." : "Ajouter la catégorie"}
        </button>
      </form>

      {error && <p className="error-text" role="alert">{error}</p>}

      <h2 className="list-title">Catégories existantes</h2>
      {categories.length === 0 ? (
        <p className="empty-state">Aucune catégorie.</p>
      ) : (
        <div className="category-list">
          {categories.map((category) => (
            <article className="card category-card" key={category.slug}>
              <div>
                <h3>{category.name}</h3>
                {category.tagline && <p className="tagline">{category.tagline}</p>}
                <p className="meta">
                  {Number(category.products_count || 0)} produit(s)
                </p>
                <ul className="subcategory-list">
                  {category.subcategories.map((subcategory) => {
                    const key = `${category.slug}:${subcategory.slug}`;
                    const isLast = category.subcategories.length === 1;
                    return (
                      <li key={subcategory.slug}>
                        <span>
                          {subcategory.name} ({Number(subcategory.products_count || 0)} produit(s))
                        </span>
                        <button
                          className="btn btn-danger btn-sm"
                          type="button"
                          disabled={isLast || deletingSubcategory === key}
                          title={isLast ? "Une catégorie doit garder au moins une sous-catégorie." : undefined}
                          onClick={() => handleDeleteSubcategory(category, subcategory)}
                        >
                          {deletingSubcategory === key ? "Suppression..." : "Supprimer"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <button
                className="btn btn-danger btn-sm"
                type="button"
                onClick={() => handleDelete(category)}
              >
                Supprimer
              </button>
            </article>
          ))}
        </div>
      )}

      <style>{`
        .categories-manager { max-width: 760px; }
        .category-form { padding: 24px; margin-bottom: 32px; }
        .category-form h2, .list-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 18px; }
        .category-form .field { margin-bottom: 16px; }
        .hint, .meta { color: var(--muted); font-size: 0.82rem; margin-bottom: 16px; }
        .subcategories-fields { margin-bottom: 12px; }
        .subcategories-fields > label { display: block; font-size: 0.9rem; font-weight: 600; margin-bottom: 8px; }
        .subcategory-input { display: flex; gap: 8px; margin-bottom: 8px; }
        .subcategory-input input { flex: 1; min-width: 0; }
        .add-subcategory { margin: 4px 0 8px; }
        .category-list { display: grid; gap: 12px; }
        .category-card { padding: 18px 20px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
        .category-card h3 { font-weight: 700; }
        .tagline { color: var(--muted); font-size: 0.88rem; margin-top: 3px; }
        .meta { margin: 8px 0 0; }
        .subcategory-list { list-style: none; margin-top: 12px; }
        .subcategory-list li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--border); font-size: 0.88rem; }
        .error-text { color: var(--danger); margin: 12px 0; }
        .btn-sm { padding: 7px 12px; font-size: 0.82rem; flex-shrink: 0; }
        @media (max-width: 520px) {
          .category-card { align-items: flex-start; }
        }
      `}</style>
    </div>
  );
}
