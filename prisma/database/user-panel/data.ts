"use server";

import {
    decimalToString,
    getPayableDuesForUser,
    paginatedUserAccounts,
    paginatedUserInstallments,
    paginatedUserLoans,
    paginatedUserPayments,
    type PayableDueItem,
} from "@database/user-panel/queries";
import { RichTableSortDir } from "@dashboard/components/table/interface";
import { getPanelUserId } from "utils/auth/userSession";
import { ITEMS_PER_PAGE } from "utils/configs";

// Callable from the browser: the member always comes from the session, never from an argument.

export async function loadMoreUserAccounts(options: {
    page: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortDir?: RichTableSortDir;
}) {
    const userId = await getPanelUserId();
    if (!userId) {
        return { data: [], total: 0, hasMore: false };
    }

    const limit = options.limit ?? ITEMS_PER_PAGE;
    const { data, total } = await paginatedUserAccounts(
        userId,
        options.page,
        limit,
        options.search,
        options.sortBy,
        options.sortDir,
    );

    return {
        data: data.map((row) => ({
            id: row.id,
            code: row.code,
            name: row.name,
            balance: decimalToString(row.balance),
            openedAt: row.openedAt?.toISOString() ?? null,
            loans: row.loans.map((loan) => ({
                id: loan.id,
                amount: decimalToString(loan.amount),
                status: loan.status,
            })),
        })),
        total,
        hasMore: options.page * limit < total,
    };
}

export async function loadMoreUserLoans(options: {
    page: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortDir?: RichTableSortDir;
    status?: string;
}) {
    const userId = await getPanelUserId();
    if (!userId) {
        return { data: [], total: 0, hasMore: false };
    }

    const limit = options.limit ?? ITEMS_PER_PAGE;
    const { data, total } = await paginatedUserLoans(
        userId,
        options.page,
        limit,
        options.search,
        options.sortBy,
        options.sortDir,
        options.status,
    );

    return {
        data: data
            .filter((row) => row.account)
            .map((row) => ({
                id: row.id,
                amount: decimalToString(row.amount),
                status: row.status,
                createdAt: row.createdAt.toISOString(),
                account: {
                    id: row.account!.id,
                    code: row.account!.code,
                },
            })),
        total,
        hasMore: options.page * limit < total,
    };
}

export async function loadMoreUserInstallments(options: {
    page: number;
    limit?: number;
    status?: string;
    search?: string;
    sortBy?: string;
    sortDir?: RichTableSortDir;
    accountId?: number;
}) {
    const userId = await getPanelUserId();
    if (!userId) {
        return { data: [], total: 0, hasMore: false };
    }

    const limit = options.limit ?? ITEMS_PER_PAGE;
    const { data, total } = await paginatedUserInstallments(
        userId,
        options.page,
        limit,
        options.status ?? "",
        options.search,
        options.sortBy,
        options.sortDir,
        options.accountId,
    );

    return {
        data: data
            .filter((row) => row.account)
            .map((row) => ({
                id: row.id,
                amount: decimalToString(row.amount),
                dueDate: row.dueDate.toISOString(),
                paidAt: row.paidAt?.toISOString() ?? null,
                account: {
                    id: row.account!.id,
                    code: row.account!.code,
                    name: row.account!.name,
                },
            })),
        total,
        hasMore: options.page * limit < total,
    };
}

export async function loadMoreUserPayments(options: {
    page: number;
    limit?: number;
    status?: string;
    search?: string;
    sortBy?: string;
    sortDir?: RichTableSortDir;
    loanId?: number;
}) {
    const userId = await getPanelUserId();
    if (!userId) {
        return { data: [], total: 0, hasMore: false };
    }

    const limit = options.limit ?? ITEMS_PER_PAGE;
    const { data, total } = await paginatedUserPayments(
        userId,
        options.page,
        limit,
        options.status ?? "",
        options.search,
        options.sortBy,
        options.sortDir,
        options.loanId,
    );

    return {
        data: data
            .filter((row) => row.loan?.account)
            .map((row) => ({
                id: row.id,
                amount: decimalToString(row.amount),
                dueDate: row.dueDate.toISOString(),
                paidAt: row.paidAt?.toISOString() ?? null,
                loan: {
                    id: row.loan!.id,
                    account: {
                        id: row.loan!.account!.id,
                        code: row.loan!.account!.code,
                        name: row.loan!.account!.name,
                    },
                },
            })),
        total,
        hasMore: options.page * limit < total,
    };
}

export async function getUserPayableDues(): Promise<PayableDueItem[]> {
    const userId = await getPanelUserId();
    return userId ? getPayableDuesForUser(userId) : [];
}
