"use client";

import useStore from "@/shared/hooks/useStore";
import CatalogView from "./catalogView";
import { fetchApplications } from "../services/catalogClient";
import type { Application } from "../models/catalog";
import { useEffect, useState } from "react";
import { getAccessibleApplicationCodes } from "@/shared/utils/roles";

export default function CatalogRoute() {
    const roles = useStore((state) => state.roles);
    const [applications, setApplications] = useState<Application[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string>();

    useEffect(() => {
        setIsLoading(true);
        setError(undefined);
        fetchApplications()
            .then((allApplications) => {
                const accessibleCodes = getAccessibleApplicationCodes(roles);
                if (accessibleCodes.length === 0) {
                    setApplications([]);
                    return;
                }
                const filtered = allApplications.filter((app) => accessibleCodes.includes(app.applicationCode));
                setApplications(filtered);
            })
            .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "No se pudo cargar el catálogo"))
            .finally(() => setIsLoading(false));
    }, [roles]);

    if (isLoading) return <div>Cargando catálogo...</div>;
    if (error) return <div>{error}</div>;
    return <CatalogView applications={applications} />;
}