"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Styles from "@/shared/styles/dashboard/admin-sidebar.module.css";

const navigationItems = [
    { label: "Aplicaciones", href: "/dashboard/admin/aplicaciones", icon: "bi-grid-1x2" },
    { label: "Artefactos", href: "/dashboard/admin/artefactos", icon: "bi-box-seam" },
    { label: "Permisos", href: "/dashboard/admin/permisos", icon: "bi-shield-lock" },
];

interface AdminSidebarProps {
    collapsed?: boolean;
    onToggle?: () => void;
}

export default function AdminSidebar({ collapsed = false, onToggle }: AdminSidebarProps) {
    const pathname = usePathname();
    const toggleLabel = collapsed ? "Expandir menú lateral" : "Contraer menú lateral";

    return (
        <aside className={`${Styles.sidebar} ${collapsed ? Styles.sidebarCollapsed : ""}`} aria-label="Administración">
            <div className={Styles.sidebarHeader}>
                <div className={Styles.sidebarHeading} aria-hidden={collapsed}>
                    <span className={Styles.eyebrow}>Workspace</span>
                    <h2>Administración</h2>
                </div>
                <button
                    type="button"
                    className={Styles.toggleButton}
                    onClick={onToggle}
                    aria-label={toggleLabel}
                    aria-expanded={!collapsed}
                    aria-controls="admin-navigation"
                    title={toggleLabel}
                >
                    <i className={`bi ${collapsed ? "bi-layout-sidebar" : "bi-layout-sidebar-inset"}`} aria-hidden="true"></i>
                </button>
            </div>
            <nav className={Styles.navigation} id="admin-navigation">
                {navigationItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

                    return (
                        <Link
                            className={`${Styles.navLink} ${isActive ? Styles.active : ""}`}
                            href={item.href}
                            key={item.href}
                            title={collapsed ? item.label : undefined}
                            aria-label={collapsed ? item.label : undefined}
                            aria-current={isActive ? "page" : undefined}
                        >
                            <i className={`bi ${item.icon}`} aria-hidden="true"></i>
                            <span className={Styles.navLabel}>{item.label}</span>
                            {isActive && <span className={Styles.activeIndicator} aria-hidden="true"></span>}
                        </Link>
                    );
                })}
            </nav>
            <div className={Styles.sidebarFooter} title={collapsed ? "Entorno interno" : undefined}>
                <span className={Styles.statusDot} aria-hidden="true"></span>
                <span className={Styles.footerLabel}>Entorno interno</span>
            </div>
        </aside>
    );
}
