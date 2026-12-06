import { createContext, useContext, useEffect, useState } from "react";
import api from "@/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null); // null = checking, false = guest, object = authed

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const { data } = await api.get("/auth/me");
                if (alive) setUser(data);
            } catch {
                try {
                    await api.post("/auth/refresh");
                    const { data } = await api.get("/auth/me");
                    if (alive) setUser(data);
                } catch {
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
        setUser(data);
        return data;
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } finally {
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
