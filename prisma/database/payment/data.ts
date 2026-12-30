import "server-only";

import { RichTableSortDir } from "@dashboard/components/table/interface";
import prisma from "@database/prisma";
import { ITEMS_PER_PAGE } from "utils/configs";

export async function paginatedPaymentsList(
    page: number,
    limit: number,
    status: string,
    loanId?: number,
    search?: string,
    sortBy?: string,
    sortDir?: RichTableSortDir,
    userId?: number) {
    try {
        const now = new Date();
        let where: Record<string, unknown> = {};

        if (loanId) {
            where.loanId = loanId;
        }
        if (userId) {
            where.loan = { account: { userId } };
        }
        if (status === 'Not Paid') {
            where.paidAt = null;
        }
        if (status === 'Paid') {
            where.paidAt = { not: null };
        }
        if (status === 'Overdue') {
            where.paidAt = null;
            where.dueDate = { lt: now };
        }

        if (search) {
            where = {
                ...where,
                loan: {
                    ...(where.loan as object ?? {}),
                    account: {
                        ...(userId ? { userId } : {}),
                        OR: [
                            {
                                code: { contains: search.toLowerCase(), mode: 'insensitive' },
                            },
                            {
                                user: {
                                    OR: [
                                        { firstName: { contains: search.toLowerCase(), mode: 'insensitive' } },
                                        { lastName: { contains: search.toLowerCase(), mode: 'insensitive' } },
                                    ],
                                }
                            }
                        ],
                    },
                }
            }
        }

        const [data, total] = await Promise.all([
            prisma.payment.findMany({
                where,
                include: {
                    loan: {
                        include: {
                            account: {
                                include: {
                                    user: {
                                        select: { id: true, fullName: true }
                                    }
                                }
                            }
                        }
                    }
                },
                take: limit ?? ITEMS_PER_PAGE,
                skip: (page - 1) * (limit ?? ITEMS_PER_PAGE),
                orderBy: {
                    [sortBy ?? 'createdAt']: sortDir == '+' ? 'asc' : 'desc',
                },
            }),
            prisma.payment.count({
                where,
            })
        ]);

        return { total, data };
    } catch (error) {
        throw new Error("Failed to load payments list");
    }
}

export async function paginatedPaymentRequestsList(
    page: number,
    limit: number,
    status: string,
    search?: string,
    sortBy?: string,
    sortDir?: RichTableSortDir
) {
    try {
        let where: Record<string, any> = {};

        if (status && status !== 'All') {
            where.status = status;
        }

        if (search) {
            where.user = {
                OR: [
                    { firstName: { contains: search.toLowerCase(), mode: 'insensitive' } },
                    { lastName: { contains: search.toLowerCase(), mode: 'insensitive' } },
                ],
            };
        }

        const [data, total] = await Promise.all([
            prisma.paymentRequest.findMany({
                where,
                include: {
                    user: {
                        select: { id: true, firstName: true, lastName: true, email: true },
                    },
                    installments: {
                        include: {
                            account: true,
                        },
                    },
                    payments: {
                        include: {
                            loan: {
                                include: {
                                    account: true,
                                },
                            },
                        },
                    },
                    reviewedBy: {
                        select: { id: true, firstName: true, lastName: true },
                    },
                },
                take: limit ?? ITEMS_PER_PAGE,
                skip: (page - 1) * (limit ?? ITEMS_PER_PAGE),
                orderBy: {
                    [sortBy ?? 'createdAt']: sortDir == '+' ? 'asc' : 'desc',
                },
            }),
            prisma.paymentRequest.count({
                where,
            })
        ]);

        return { total, data };
    } catch (error) {
        console.error("Failed to load payment requests:", error);
        throw new Error("Failed to load payment requests list");
    }
}
