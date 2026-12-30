import fs from "fs";
import path from "path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, prismaTouched } = vi.hoisted(() => ({
    getSession: vi.fn(),
    prismaTouched: vi.fn(),
}));

vi.mock("utils/auth/dataAccessLayer", () => ({ getSession }));
vi.mock("next/cache", () => ({
    revalidatePath: vi.fn(),
    updateTag: vi.fn(),
    unstable_cache: (fn: unknown) => fn,
}));
vi.mock("@database/prisma", () => ({
    default: new Proxy({}, {
        get(_target, model) {
            prismaTouched(String(model));
            throw new Error(`database used: ${String(model)}`);
        },
    }),
}));

/** Public on purpose: they run before a session exists, or only end it. */
const PUBLIC = new Set(["loginAsMember", "loginAsAdmin", "login", "logout"]);
/** Any signed-in member, acting on their own data only. */
const MEMBER_FILES = new Set(["user-panel/actions.ts", "user-panel/data.ts"]);

const root = __dirname;
const modules = import.meta.glob<Record<string, unknown>>("./**/*.ts");
const actionFiles = fs
    .readdirSync(root, { recursive: true, encoding: "utf8" })
    .map((file) => file.split(path.sep).join("/"))
    .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
    .filter((file) => /^\s*['"]use server['"]/.test(fs.readFileSync(path.join(root, file), "utf8")));

/** A validation error does not count: only an explicit refusal, or an empty list. */
async function refused(fn: (...args: unknown[]) => Promise<unknown>) {
    try {
        const result = await fn(new FormData(), 1, 1);
        if (Array.isArray(result)) return result.length === 0;
        const { status, message, data } = result as { status?: string; message?: string; data?: unknown[] };
        return (status === "ERROR" && /^unauthorized/i.test(message ?? "")) || data?.length === 0;
    } catch (error) {
        return error instanceof Error && /^unauthorized/i.test(error.message);
    }
}

describe("server action access", () => {
    beforeEach(() => {
        prismaTouched.mockClear();
        getSession.mockReset();
    });

    it("finds the action files", () => {
        expect(actionFiles.length).toBeGreaterThan(10);
    });

    describe.each(actionFiles)("%s", (file) => {
        it("refuses anonymous callers before touching the database", async () => {
            getSession.mockResolvedValue(null);
            for (const [name, fn] of Object.entries(await modules[`./${file}`]())) {
                if (PUBLIC.has(name)) continue;
                expect(await refused(fn as never), name).toBe(true);
                expect(prismaTouched, name).not.toHaveBeenCalled();
            }
        });

        it.skipIf(MEMBER_FILES.has(file))("refuses members before touching the database", async () => {
            getSession.mockResolvedValue({ userId: "2", role: "USER" });
            for (const [name, fn] of Object.entries(await modules[`./${file}`]())) {
                if (PUBLIC.has(name)) continue;
                expect(await refused(fn as never), name).toBe(true);
                expect(prismaTouched, name).not.toHaveBeenCalled();
            }
        });
    });

    it("lets an admin through the guard", async () => {
        getSession.mockResolvedValue({ userId: "1", role: "ADMIN" });
        const { payAPayment } = await import("./payment/actions");
        await payAPayment(1);
        expect(prismaTouched).toHaveBeenCalledWith("payment");
    });
});
