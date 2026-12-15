import { redirect } from "next/navigation";

// The admin area has no landing page yet; applications is its main section. Role guard lives in AdminDashboardShell.
export default function DashBoardAdmin () {
    redirect("/dashboard/admin/aplicaciones");
}
