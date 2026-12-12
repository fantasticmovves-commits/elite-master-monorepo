import { createContext, useContext, useEffect, useState } from "react";
import api, {
    clearStoredTokens,
    getStoredAccessToken,
    getStoredRefreshToken,
    setStoredTokens,
} from "@/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null); // null = checking, false = guest, object = authed

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const token = getStoredAccessToken();
                const { data } = await api.get(
                    "/auth/me",
                    token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
                );
                if (alive) setUser(data);
            } catch {
                try {
                    const storedRefresh = getStoredRefreshToken();
                    const { data: refreshed } = await api.post(
                        "/auth/refresh",
                        storedRefresh ? { refresh_token: storedRefresh } : {}
                    );
                    if (refreshed?.access_token || refreshed?.refresh_token) {
                        setStoredTokens({
                            access_token: refreshed.access_token ?? "",
                            refresh_token: refreshed.refresh_token ?? storedRefresh,
                        });
                    }
                    const nextToken = refreshed?.access_token || getStoredAccessToken();
                    const { data } = await api.get(
                        "/auth/me",
                        nextToken ? { headers: { Authorization: `Bearer ${nextToken}` } } : undefined
                    );
                    if (alive) setUser(data);
                } catch {
                    clearStoredTokens();
                    if (alive) setUser(false);
                }
            }
        })();
        return () => {
            alive = false;
        };
    }, []);

    const login = async (email, password) => {
        const { data } = await api.post("/auth/login", { email, password });
        if (data?.access_token || data?.refresh_token) {
            setStoredTokens({
                access_token: data.access_token || "",
                refresh_token: data.refresh_token || "",
            });
        }
        setUser(data);
        return data;
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch {
            // ignore logout network errors
        } finally {
            clearStoredTokens();
            setUser(false);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
