"use client";

import useStore from "@/shared/hooks/useStore";
import AdminSidebar from "@/shared/components/dashboard/adminSidebar";
import Styles from "@/shared/styles/dashboard/admin-sidebar.module.css";
import { isAdmin, isCatalogUser } from "@/shared/utils/session";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "admin-sidebar-collapsed";

export default function AdminDashboardShell({ children }: { children: React.ReactNode }) {
    const roles = useStore((state) => state.roles);
    const pathname = usePathname();
    const router = useRouter();
    const isAdminRoute = pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/");
    const isCatalogRoute = pathname === "/dashboard/catalogo" || pathname.startsWith("/dashboard/catalogo/");
    // Roles are already loaded here (AuthHydrator renders this shell only when the session is ready).
    const forbidden = (isAdminRoute && !isAdmin(roles)) || (isCatalogRoute && !isCatalogUser(roles));

    useEffect(() => {
        if (forbidden) router.replace("/dashboard");
    }, [forbidden, router]);
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        try {
            setCollapsed(window.localStorage.getItem(STORAGE_KEY) === "true");
        } catch {}
    }, []);

    const toggleSidebar = () => {
        setCollapsed((value) => {
            const next = !value;
            try {
                window.localStorage.setItem(STORAGE_KEY, String(next));
            } catch {}
            return next;
        });
    };

    if (forbidden) return null;

    const showAdminSidebar = isAdminRoute;

    return (
        <div className={Styles.dashboardShell} style={{ flex: "1 1 auto", alignItems: "stretch", width: "100%", minWidth: 0 }}>
            {showAdminSidebar && <AdminSidebar collapsed={collapsed} onToggle={toggleSidebar} />}
            <div className={Styles.dashboardContent} style={{ flex: "1 1 auto", minWidth: 0 }}>
                {children}
            </div>
        </div>
    );
}
