"use client";

import useAuth from "@/features/auth/hooks/useAuth";
import useStore from "@/shared/hooks/useStore";
import Styles from "@/shared/styles/dashboard/session.module.css";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Restores the session (user + roles) from /auth/me. The store is in memory, so this runs after every
 * full page load; children render only once roles are known, which keeps role-based UI and guards consistent.
 */
export default function AuthHydrator({
  children,
}: {
  children: React.ReactNode
}) {
    const sessionStatus = useStore((state) => state.sessionStatus);
    const { me } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (sessionStatus === "idle") me();
    }, [sessionStatus]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (sessionStatus === "error") router.replace("/login");
    }, [sessionStatus, router]);

    if (sessionStatus !== "ready") {
        return (
            <div className={Styles.sessionState} role="status">
                <i className="bi bi-arrow-repeat" aria-hidden="true"></i>
                <span>{sessionStatus === "error" ? "Sesión no válida, redirigiendo..." : "Cargando sesión..."}</span>
            </div>
        );
    }

    return <>{children}</>
}
