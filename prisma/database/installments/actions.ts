"use server";

import { runInstallmentGeneration } from "@database/installments/generate";
import { isAdminRequest, UNAUTHORIZED } from "utils/auth/adminGuard";
import prisma from "@database/prisma";
import { revalidatePath } from "next/cache";
import { getSession } from 'utils/auth/dataAccessLayer';
import { DASHBOARD_URL } from "utils/configs";
import { recalculateUserPunctuality } from "@database/gamification/punctuality";

export async function payAnInstallment(id: number) {
  if (!(await isAdminRequest())) return UNAUTHORIZED;

  try {
    const installment = await prisma.installment.findFirst({
      where: { id },
      include: {
        account: { select: { userId: true } },
      },
    });

    // check this installment has been paid or not
    if (!installment || installment.paidAt) {
      return {
        status: "ERROR",
        message: "The installment already has been paid",
      }
    }

    const session = await getSession();

    // pay
    await prisma.installment.update({
      where: { id },
      data: {
        paidAt: new Date(),
        approvedById: Number(session?.userId!),
        approvedAt: new Date(),
      }
    });

    // Update account balance
    const totalAmount = await prisma.installment.aggregate({
      _sum: {
        amount: true
      },
      where: {
        accountId: installment.accountId,
        paidAt: { not: null }
      }
    })
    await prisma.account.update({
      where: { id: installment.accountId! },
      data: {
        balance: Number(totalAmount._sum.amount)
      }
    });

    if (installment.account?.userId) {
      try {
        await recalculateUserPunctuality(installment.account.userId);
      } catch (err) {
        console.error("Failed to recalculate punctuality:", err);
      }
    }

    // revalidate the list of installments page after updating an installment.
    revalidatePath(`/${DASHBOARD_URL}/installments`);
    revalidatePath("/home");
    return {
      status: "SUCCESS",
      message: "Installment paid successfully",
    }
  } catch (error) {
    console.error(error);
    return {
      status: "ERROR",
      message: "Failed to pay the installment",
    }
  }
}

export async function generateAllUndueInstallments() {
  if (!(await isAdminRequest())) return { ...UNAUTHORIZED, createdCount: 0 };

  return runInstallmentGeneration();
}
