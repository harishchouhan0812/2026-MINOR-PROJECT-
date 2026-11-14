import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("studentos_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("studentos_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data);
        localStorage.setItem("studentos_user", JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem("studentos_token");
        localStorage.removeItem("studentos_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(email, password) {
        const { data } = await api.post("/auth/login", { email, password });
        localStorage.setItem("studentos_token", data.access_token);
        localStorage.setItem("studentos_user", JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
      },
      async register(payload) {
        const { data } = await api.post("/auth/register", payload);
        localStorage.setItem("studentos_token", data.access_token);
        localStorage.setItem("studentos_user", JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
      },
      async logout() {
        try {
          await api.post("/auth/logout");
        } catch {
          /* token discard is local */
        }
        localStorage.removeItem("studentos_token");
        localStorage.removeItem("studentos_user");
        setUser(null);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
