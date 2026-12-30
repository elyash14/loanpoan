import "server-only";

import { getSession } from "utils/auth/dataAccessLayer";

/**
 * Every export of a "use server" file is a public endpoint: the browser can call
 * it directly, without going through the page or the middleware. Admin actions
 * must therefore check the role themselves, as their first statement.
 */
export async function isAdminRequest(): Promise<boolean> {
    const session = await getSession();
    return Boolean(session?.userId) && session?.role === "ADMIN";
}

export async function assertAdminRequest(): Promise<void> {
    if (!(await isAdminRequest())) {
        throw new Error("Unauthorized");
    }
}

export const UNAUTHORIZED = { status: "ERROR" as const, message: "Unauthorized" };
