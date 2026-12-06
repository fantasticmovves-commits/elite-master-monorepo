import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { useAuth } from "@/context/AuthContext";
import { LogoMark } from "@/components/site/Logo";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            await login(email, password);
            navigate("/admin");
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6] px-6" data-testid="admin-login-page">
            <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-[0_16px_48px_rgba(0,0,0,0.08)]">
                <div className="flex items-center gap-3">
                    <LogoMark className="h-9 w-9" />
                    <div className="leading-none">
                        <p className="font-serif text-xl font-semibold">Elite Master</p>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">адмін-панель</p>
                    </div>
                </div>
                <form onSubmit={submit} className="mt-8 space-y-4">
                    <input
                        type="email"
                        required
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-input bg-white px-4 py-3 text-[15px] focus:border-accent"
                        data-testid="admin-login-email-input"
                    />
                    <input
                        type="password"
                        required
                        placeholder="Пароль"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-input bg-white px-4 py-3 text-[15px] focus:border-accent"
                        data-testid="admin-login-password-input"
                    />
                    <button
                        type="submit"
                        disabled={busy}
                        className="w-full rounded-xl bg-accent py-3 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                        data-testid="admin-login-submit-button"
                    >
                        {busy ? "Перевіряємо…" : "Увійти"}
                    </button>
                </form>
            </div>
        </div>
    );
}
