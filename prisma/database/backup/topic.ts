import "server-only";

import { getGlobalConfigs } from "@database/config/data";
import { GlobalConfigType } from "utils/types/configs";

export async function getEffectiveBackupTopicId(): Promise<number | undefined> {
    try {
        const config = ((await getGlobalConfigs()) as GlobalConfigType) || {};
        if (config.backup?.telegramTopicId !== undefined && config.backup?.telegramTopicId !== null) {
            return config.backup.telegramTopicId;
        }
        if (config.telegram?.backupTopicId !== undefined && config.telegram?.backupTopicId !== null) {
            return config.telegram.backupTopicId;
        }
    } catch {
        // Fall back to env variables
    }

    const envBackupTopic = process.env.TELEGRAM_BACKUP_TOPIC_ID?.trim();
    if (envBackupTopic) {
        const parsed = Number(envBackupTopic);
        if (!isNaN(parsed)) return parsed;
    }

    const envPaymentsTopic = process.env.TELEGRAM_PAYMENTS_TOPIC_ID?.trim();
    if (envPaymentsTopic) {
        const parsed = Number(envPaymentsTopic);
        if (!isNaN(parsed)) return parsed;
    }

    return undefined;
}
