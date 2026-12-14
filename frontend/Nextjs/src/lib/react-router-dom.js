"use client";

import NextLink from "next/link";
import { usePathname, useRouter, useSearchParams as useNextSearchParams } from "next/navigation";
import { forwardRef } from "react";

export const Link = forwardRef(function Link({ to, href, children, className, ...rest }, ref) {
    const finalHref = href || to || "#";
    return (
        <NextLink href={finalHref} className={className} ref={ref} {...rest}>
            {children}
        </NextLink>
    );
});

export function useNavigate() {
    const router = useRouter();
    return (to, opts) => {
        if (typeof to === "number") {
            if (to < 0) router.back();
            return;
        }
        if (opts?.replace) router.replace(to);
        else router.push(to);
    };
}

export function useLocation() {
    const pathname = usePathname() || "/";
    const searchParams = useNextSearchParams();
    const search = searchParams?.toString() ? `?${searchParams.toString()}` : "";
    return { pathname, search, hash: "", state: null, key: "next" };
}

export function useParams() {
    return {};
}

export function useSearchParams() {
    return useNextSearchParams();
}

export function Navigate({ to, replace }) {
    const router = useRouter();
    if (typeof window !== "undefined") {
        if (replace) router.replace(to);
        else router.push(to);
    }
    return null;
}

export function Outlet() {
    return null;
}

export function BrowserRouter({ children }) {
    return children;
}

export function Routes({ children }) {
    return children;
}

export function Route() {
    return null;
}
