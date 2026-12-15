"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useStore from "@/shared/hooks/useStore";
import { getHomePath } from "@/shared/utils/session";

// Rendered inside AuthHydrator, so the session is already loaded here.
export default function DashboardHome() {
    const router = useRouter();
    const roles = useStore((state) => state.roles);
    const homePath = getHomePath(roles);

    useEffect(() => {
        router.replace(homePath ?? "/login");
    }, [homePath, router]);

    return <div />;
}
