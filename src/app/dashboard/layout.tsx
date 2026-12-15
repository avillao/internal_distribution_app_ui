import AdminDashboardShell from "@/shared/components/dashboard/adminDashboardShell";
import DashboardHeader from "@/shared/components/dashboard/header";
import AuthHydrator from "@/features/auth/components/hydrator/authHydrator";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
    return (
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
        <DashboardHeader />
        <div style={{ display: "flex", flex: "1 1 auto", alignItems: "stretch" }}>
          <AuthHydrator>
            <AdminDashboardShell>
              {children}
            </AdminDashboardShell>
          </AuthHydrator>
        </div>
      </div>
    )
}
