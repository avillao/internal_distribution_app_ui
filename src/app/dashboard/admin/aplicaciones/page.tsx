"use client";

import { useAdminApplications } from "@/features/admin-applications/hooks/useAdminApplications";
import ApplicationsListCards from "@/features/admin-applications/components/ApplicationsListCards";

export default function AdminApplicationsPage() {
  const { applications, loading, error } = useAdminApplications();
  return <ApplicationsListCards applications={applications} loading={loading} error={error} />;
}
