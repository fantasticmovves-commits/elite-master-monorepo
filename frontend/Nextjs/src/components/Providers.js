"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { LangProvider } from "@/context/LangContext";
import ThemeManager from "@/context/ThemeManager";
import CustomCode from "@/context/CustomCode";

export default function Providers({ children }) {
    const [client] = useState(() => new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
    }));

    return (
        <QueryClientProvider client={client}>
            <LangProvider>
                <ThemeManager>
                    <CustomCode />
                    {children}
                    <Toaster position="top-center" richColors />
                </ThemeManager>
            </LangProvider>
        </QueryClientProvider>
    );
}
