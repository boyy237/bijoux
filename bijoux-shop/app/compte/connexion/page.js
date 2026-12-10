"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PrivacyPolicyContent from "@/components/PrivacyPolicyContent";

export default function ClientAuthPage() {
  return (
    <Suspense fallback={null}>
      <ClientAuthForm />
    </Suspense>
  );
}

function ClientAuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/compte";

  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!policyOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key === "Escape") setPolicyOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [policyOpen]);

  function selectTab(nextTab) {
    setTab(nextTab);
    setPrivacyAccepted(false);
    setError("");
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/api/client/login" : "/api/client/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...(tab === "register" ? { privacyAccepted } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Une erreur est survenue.");
      router.push(redirect);
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container section auth-section">
      <div className="card auth-card">
        <div className="tabs">
          <button type="button" className={tab === "login" ? "active" : ""} onClick={() => selectTab("login")}>
            Connexion
          </button>
          <button type="button" className={tab === "register" ? "active" : ""} onClick={() => selectTab("register")}>
            Créer un compte
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {tab === "register" && (
            <div className="field">
              <label>Nom complet</label>
              <input required value={form.name} onChange={(e) => update("name", e.target.value)} />
            </div>
          )}
          {tab === "register" && (
            <div className="field">
              <label htmlFor="phone">Numéro de téléphone</label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                required
                minLength={9}
                maxLength={9}
                pattern="[0-9]{9}"
                title="Le numéro doit contenir exactement 9 chiffres."
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} />
          </div>
          <div className="field">
            <label>Mot de passe</label>
            <input
              type="password"
              required
              minLength={tab === "register" ? 6 : undefined}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
            />
          </div>
          {tab === "register" && (
            <div className="privacy-consent">
              <input
                id="privacy-accepted"
                type="checkbox"
                required
                checked={privacyAccepted}
                onChange={(event) => setPrivacyAccepted(event.target.checked)}
              />
              <label htmlFor="privacy-accepted">
                J’ai lu et j’accepte la{" "}
                <button type="button" className="privacy-link" onClick={() => setPolicyOpen(true)}>
                  politique de confidentialité
                </button>.
              </label>
            </div>
          )}
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Chargement..." : tab === "login" ? "Se connecter" : "Créer mon compte"}
          </button>
        </form>

        <p className="admin-link">
          Vous êtes nouveau ?{" "}
          <button type="button" onClick={() => selectTab("register")}>
            Créer un compte
          </button>
        </p>

        {policyOpen && (
          <div className="privacy-modal-backdrop">
            <section className="privacy-modal" role="dialog" aria-modal="true" aria-label="Politique de confidentialité">
              <div className="privacy-modal-header">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  autoFocus
                  onClick={() => setPolicyOpen(false)}
                >
                  Retour à la création du compte
                </button>
                <Link href="/politique-confidentialite" target="_blank" rel="noreferrer">
                  Ouvrir la page complète
                </Link>
              </div>
              <div className="privacy-modal-content">
                <PrivacyPolicyContent />
              </div>
            </section>
          </div>
        )}

      <style>{`
        .auth-section { display: flex; justify-content: center; }
        .auth-card { width: 100%; max-width: 420px; padding: 32px; }
        .tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
        .tabs button {
          flex: 1; padding: 12px; background: none; border: none;
          font-weight: 600; color: var(--muted); border-bottom: 2px solid transparent;
        }
        .tabs button.active { color: var(--dark); border-color: var(--primary); }
        .error-text { color: var(--danger); font-size: 0.85rem; margin-bottom: 14px; }
        .privacy-consent { display: flex; align-items: flex-start; gap: 10px; margin: 18px 0; font-size: 0.85rem; line-height: 1.5; }
        .privacy-consent input { margin-top: 3px; flex-shrink: 0; }
        .privacy-link { display: inline; padding: 0; border: 0; background: none; color: var(--accent); text-decoration: underline; cursor: pointer; font: inherit; }
        .privacy-modal-backdrop { position: fixed; inset: 0; z-index: 100; display: flex; justify-content: center; padding: 24px; background: rgba(0,0,0,0.65); }
        .privacy-modal { display: flex; flex-direction: column; width: min(900px, 100%); max-height: calc(100vh - 48px); border-radius: var(--radius); background: white; overflow: hidden; }
        .privacy-modal-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 20px; border-bottom: 1px solid var(--border); }
        .privacy-modal-header a { color: var(--accent); font-size: 0.85rem; text-decoration: underline; }
        .privacy-modal-content { overflow-y: auto; }
        .privacy-modal-content .privacy-policy { padding-top: 20px; }
        .admin-link { text-align: center; font-size: 0.82rem; color: var(--muted); margin-top: 20px; }
        .admin-link button {
          padding: 0; background: none; border: none; color: var(--accent);
          font: inherit; font-weight: 600; cursor: pointer;
        }
      `}</style>
      </div>
    </div>
  );
}
