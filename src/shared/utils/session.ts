export const ADMIN_ROLE = "admin";

export function isAdmin(roles: string[]) {
    return roles.includes(ADMIN_ROLE);
}

export const CATALOG_ROLES = ["user_qa", "user_prd"];

export function isCatalogUser(roles: string[]) {
    return roles.some((role) => CATALOG_ROLES.includes(role));
}

export function getHomePath(roles: string[]) {
    if (isAdmin(roles)) return "/dashboard/admin";
    if (isCatalogUser(roles)) return "/dashboard/catalogo";
    return null;
}
