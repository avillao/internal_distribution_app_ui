"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// The admin area has no landing page yet; applications is its main section. Role guard lives in AdminDashboardShell.
export default function DashBoardAdmin () {
    const router = useRouter();

    useEffect(() => {
        router.replace("/dashboard/admin/aplicaciones");
    }, [router]);

    return <div />;
}
