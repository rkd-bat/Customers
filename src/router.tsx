import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import AppLayout from "./components/layout/menu/AppLayout";
import { NotFound } from "./components/layout/error/NotFound";
import { Forbidden } from "./components/layout/error/Forbidden";
import { ServerError } from "./components/layout/error/ServerError";
import { useAuthStore } from "@/stores/auth.store";
import Customers from "./app/Administration/Customers/pages/Customers";
import Welcome from "./app/Administration/Welcome";
import { redirectToSsoPortal } from "@/utils/sso";

const SSO_PARAMS = ["token", "from", "redirect", "returnUrl"];
const ROUTER_BASENAME = "/administration";

const RedirectToPortal = () => {
  useEffect(() => {
    redirectToSsoPortal();
  }, []);

  return null;
};

export default function AppRouter() {
  const { checkAuth, user } = useAuthStore();
  const [checking, setChecking] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === `${ROUTER_BASENAME}/`) {
      const clean = ROUTER_BASENAME + (location.search || "") + (location.hash || "");
      window.history.replaceState({}, "", clean);
    }
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    let changed = false;
    SSO_PARAMS.forEach((key) => {
      if (params.has(key)) { params.delete(key); changed = true; }
    });
    if (changed) {
      const clean = location.pathname + (params.toString() ? `?${params.toString()}` : "");
      window.history.replaceState({}, "", clean);
    }
  }, [location.search, location.pathname]);

  useEffect(() => {
    const verify = async () => {
      const isAuthenticated = await checkAuth();
      setChecking(false);

      if (!isAuthenticated) redirectToSsoPortal();
    };

    void verify();
  }, [checkAuth]);

  if (checking) return null;

  return (
    <Routes>
      <Route path="/Login" element={<RedirectToPortal />} />

      <Route path="/" element={user ? <AppLayout /> : <RedirectToPortal />}>
        <Route index element={<Welcome />} />
        <Route path="clientes" element={<Customers />} />
      </Route>

      <Route path="/NotFound" element={<NotFound />} />
      <Route path="/Forbidden" element={<Forbidden />} />
      <Route path="/ServerError" element={<ServerError />} />
      <Route path="*" element={<Navigate to="/NotFound" replace />} />
    </Routes>
  );
}