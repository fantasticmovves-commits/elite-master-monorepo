import React, { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { Toaster } from "@/components/ui/sonner";
import api from "@/api";
import { LangProvider } from "@/context/LangContext";
import { AuthProvider } from "@/context/AuthContext";
import ThemeManager from "@/context/ThemeManager";
import CustomCode from "@/context/CustomCode";
import SitePage from "@/pages/site/SitePage";
import BlogList from "@/pages/site/BlogList";
import BlogPost from "@/pages/site/BlogPost";
import AdminApp from "@/admin/AdminApp";
import "@/App.css";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
        return { error };
    }
    render() {
        if (this.state.error) {
            return (
                <div style={{ padding: 48, fontFamily: "Manrope, sans-serif" }}>
                    <h1 className="font-serif text-3xl">Щось пішло не так</h1>
                    <p style={{ color: "#5C5D60" }}>Перезавантажте сторінку — і все запрацює.</p>
                </div>
            );
        }
        return this.props.children;
    }
}

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

function getSessionId() {
    let sid = sessionStorage.getItem("em_sid");
    if (!sid) {
        sid = crypto.randomUUID();
        sessionStorage.setItem("em_sid", sid);
    }
    return sid;
}

function AnalyticsTracker() {
    const { pathname } = useLocation();
    const secondsRef = useRef(0);
    const lastTrackedRef = useRef("");
    const isAdmin = pathname.startsWith("/admin");

    useEffect(() => {
        if (isAdmin) return;
        if (lastTrackedRef.current === pathname) return;
        lastTrackedRef.current = pathname;
        api.post("/track/pageview", { sid: getSessionId(), path: pathname, lang: localStorage.getItem("lang") || "ua" }).catch(() => {});
    }, [pathname, isAdmin]);

    // Call tracking: every tap on a phone number, with the page it happened on.
    useEffect(() => {
        const onClick = (e) => {
            const link = e.target.closest?.('a[href^="tel:"]');
            if (!link || window.location.pathname.startsWith("/admin")) return;
            fetch(`${process.env.REACT_APP_BACKEND_URL}/api/track/call`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sid: getSessionId(),
                    path: window.location.pathname,
                    phone: link.getAttribute("href").slice(4),
                    lang: localStorage.getItem("lang") || "ua",
                }),
                keepalive: true,
            }).catch(() => {});
        };
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
    }, []);

    useEffect(() => {
        if (isAdmin) return;
        const tick = setInterval(() => {
            if (document.visibilityState === "visible") secondsRef.current += 5;
        }, 5000);
        const beat = setInterval(() => {
            api.post("/track/beat", { sid: getSessionId(), seconds: secondsRef.current }).catch(() => {});
        }, 20000);
        const onHide = () => {
            fetch(`${process.env.REACT_APP_BACKEND_URL}/api/track/beat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sid: getSessionId(), seconds: secondsRef.current }),
                keepalive: true,
            }).catch(() => {});
        };
        window.addEventListener("pagehide", onHide);
        return () => {
            clearInterval(tick);
            clearInterval(beat);
            window.removeEventListener("pagehide", onHide);
        };
    }, [isAdmin]);

    return null;
}

export default function App() {
    const lenisRef = useRef(null);

    useEffect(() => {
        const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        lenisRef.current = lenis;
        let rafId;
        const raf = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
        };
    }, []);

    return (
        <ErrorBoundary>
            <LangProvider>
                <ThemeManager />
                <AuthProvider>
                    <BrowserRouter>
                        <CustomCode />
                        <ScrollToTop />
                        <AnalyticsTracker />
                        <Routes>
                            <Route path="/admin/*" element={<AdminApp />} />
                            <Route path="/blog" element={<BlogList />} />
                            <Route path="/blog/:slug" element={<BlogPost />} />
                            <Route path="*" element={<SitePage />} />
                        </Routes>
                        <Toaster position="bottom-right" richColors />
                    </BrowserRouter>
                </AuthProvider>
            </LangProvider>
        </ErrorBoundary>
    );
}
