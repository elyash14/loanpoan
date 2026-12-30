"use server";

import { isAdminRequest, UNAUTHORIZED } from "utils/auth/adminGuard";
import prisma from "@database/prisma";
import { updateTag } from "next/cache";
import { SaveCurrencyResponseType, saveCurrencySchema } from "utils/form-validations/config/saveCurrencyConfig";
import { SaveGeneralConfigResponseType, saveGeneralConfigSchema } from "utils/form-validations/config/saveGlobalConfig";
import { SaveInstallmentConfigResponseType, saveInstallmentConfigSchema } from "utils/form-validations/config/saveInstallmentConfig";
import { SaveLoanConfigResponseType, saveLoanConfigSchema } from "utils/form-validations/config/saveLoanConfig";
import { GlobalConfigType } from "utils/types/configs";
import { getGlobalConfigs } from "./data";

export async function saveCurrencyConfig(formData: FormData): Promise<SaveCurrencyResponseType> {
    if (!(await isAdminRequest())) return UNAUTHORIZED;

    // validate the form data on the server
    const validatedFields = saveCurrencySchema.safeParse({
        name: formData.get('name'),
        symbol: formData.get('symbol'),
    })
    // Return early if the form data is invalid
    if (!validatedFields.success) {
        return {
            status: "ERROR",
            error: validatedFields.error.flatten().fieldErrors,
        }
    }

    // save data to the database
    try {
        const config = (await getGlobalConfigs()) as GlobalConfigType;
        const newConfig: GlobalConfigType = {
            ...config,
            currency: {
                name: validatedFields.data.name,
                symbol: validatedFields.data.symbol,
            }
        }

        await prisma.config.upsert({
            where: {
                name: "global"
            },
            update: {
                value: newConfig,
            },
            create: {
                name: 'global',
                value: newConfig
            }
        });

        updateTag('global-config');
        return {
            data: newConfig,
            status: "SUCCESS",
            message: "Currency saved successfully",
        }
    } catch (error) {
        console.error(error);
        return {
            status: "ERROR",
            message: "Failed to save currency",
        }
    }
}

export async function saveGeneralConfig(formData: FormData): Promise<SaveGeneralConfigResponseType> {
    if (!(await isAdminRequest())) return UNAUTHORIZED;

    // validate the form data on the server
    const validatedFields = saveGeneralConfigSchema.safeParse({
        applicationName: formData.get('applicationName'),
        dateType: formData.get('dateType'),
        telegramMessageLocale: formData.get('telegramMessageLocale'),
    })
    // Return early if the form data is invalid
    if (!validatedFields.success) {
        return {
            status: "ERROR",
            error: validatedFields.error.flatten().fieldErrors,
        }
    }

    // save data to the database
    try {
        const config = (await getGlobalConfigs()) as GlobalConfigType;
        const newConfig: GlobalConfigType = {
            ...config,
            applicationName: validatedFields.data.applicationName,
            dateType: validatedFields.data.dateType,
            telegramMessageLocale: validatedFields.data.telegramMessageLocale,
        }

        await prisma.config.upsert({
            where: {
                name: "global"
            },
            update: {
                value: newConfig,
            },
            create: {
                name: 'global',
                value: newConfig
            },
        });

        updateTag('global-config');
        return {
            data: newConfig,
            status: "SUCCESS",
            message: "Global config saved successfully",
        }
    } catch (error) {
        console.error(error);
        return {
            status: "ERROR",
            message: "Failed to save currency",
        }
    }
}

export async function saveLoanConfig(formData: FormData): Promise<SaveLoanConfigResponseType> {
    if (!(await isAdminRequest())) return UNAUTHORIZED;

    // validate the form data on the server
    const validatedFields = saveLoanConfigSchema.safeParse({
        minimumFactor: formData.get('minimumFactor'),
        maximumFactor: formData.get('maximumFactor'),
        restrict: formData.get('restrict'),
    })
    // Return early if the form data is invalid
    if (!validatedFields.success) {
        return {
            status: "ERROR",
            error: validatedFields.error.flatten().fieldErrors,
        }
    }

    // save data to the database
    try {
        const config = (await getGlobalConfigs()) as GlobalConfigType;
        const newConfig: GlobalConfigType = {
            ...config,
            loan: {
                minimumFactor: validatedFields.data.minimumFactor,
                maximumFactor: validatedFields.data.maximumFactor,
                restrict: validatedFields.data.restrict,
            }
        }

        await prisma.config.upsert({
            where: {
                name: "global"
            },
            update: {
                value: newConfig,
            },
            create: {
                name: 'global',
                value: newConfig
            },
        });

        updateTag('global-config');
        return {
            data: newConfig,
            status: "SUCCESS",
            message: "Loan config saved successfully",
        }
    } catch (error) {
        console.error(error);
        return {
            status: "ERROR",
            message: "Failed to save currency",
        }
    }
}

export async function saveInstallmentConfig(formData: FormData): Promise<SaveInstallmentConfigResponseType> {
    if (!(await isAdminRequest())) return UNAUTHORIZED;

    // validate the form data on the server
    const validatedFields = saveInstallmentConfigSchema.safeParse({
        dueDay: formData.get('dueDay'),
        payDay: formData.get('payDay'),
    })
    // Return early if the form data is invalid
    if (!validatedFields.success) {
        return {
            status: "ERROR",
            error: validatedFields.error.flatten().fieldErrors,
        }
    }

    // save data to the database
    try {
        const config = (await getGlobalConfigs()) as GlobalConfigType;
        const newConfig: GlobalConfigType = {
            ...config,
            installment: {
                dueDay: validatedFields.data.dueDay,
                payDay: validatedFields.data.payDay,
            }
        }

        await prisma.config.upsert({
            where: {
                name: "global"
            },
            update: {
                value: newConfig,
            },
            create: {
                name: 'global',
                value: newConfig
            },
        });

        updateTag('global-config');
        return {
            data: newConfig,
            status: "SUCCESS",
            message: "Installment config saved successfully",
        }
    } catch (error) {
        console.error(error);
        return {
            status: "ERROR",
            message: "Failed to save installment config",
        }
    }
}