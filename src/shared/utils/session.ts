export const ADMIN_ROLE = "admin";

export function isAdmin(roles: string[]) {
    return roles.includes(ADMIN_ROLE);
}

export function isCatalogUser(roles: string[]) {
    return roles.some((role) => role.startsWith("user_"));
}

export function getHomePath(roles: string[]) {
    if (isAdmin(roles)) return "/dashboard/admin";
    if (isCatalogUser(roles)) return "/dashboard/catalogo";
    return null;
}
