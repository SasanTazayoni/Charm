"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import CascadeButton from "@/components/CascadeButton";
import { useLanguage } from "@/context/LanguageContext";
import { translations as tr } from "@/constants/translations";
import { ROUTES } from "@/constants/routes";
import { httpStatusOf, sendJson } from "@/lib/http";
import { localizedPath } from "@/lib/i18n";

export default function AdminLogin() {
  const { language } = useLanguage();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const loginErrorText = (err: unknown) => {
    const status = httpStatusOf(err);
    if (status === 401) return tr.adminLogin.errorWrongPassword[language];
    if (status === 429) return tr.adminLogin.errorTooManyAttempts[language];
    if (status === 500) return tr.adminLogin.errorServer[language];
    if (err instanceof TypeError) return tr.adminLogin.errorNoConnection[language];
    return tr.adminLogin.errorGeneric[language];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendJson("/api/admin/login", "POST", { password });
      router.push(localizedPath(language, ROUTES.admin));
    } catch (err) {
      setError(loginErrorText(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <Image src="/logo.png" alt="Charm" width={160} height={160} priority />
        <h1 className="section-heading admin-login-heading">{tr.adminLogin.heading[language]}</h1>
        <form onSubmit={handleSubmit} className="admin-login-form">
          <input
            type="password"
            placeholder={tr.adminLogin.passwordPlaceholder[language]}
            aria-label={tr.adminLogin.passwordPlaceholder[language]}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="admin-login-input"
            aria-invalid={error ? true : undefined}
            autoFocus
          />
          <div className="admin-login-status" role="alert">
            {error && <p className="admin-login-error">{error}</p>}
          </div>
          <CascadeButton type="submit" variant="gold" className="gold-button admin-login-button" disabled={loading}>
            {loading ? tr.adminLogin.submitting[language] : tr.adminLogin.submit[language]}
          </CascadeButton>
        </form>
      </div>
    </div>
  );
}
