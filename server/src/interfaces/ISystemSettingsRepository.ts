import { sql, poolPromise } from "../core/database";

export interface ISystemSettingsRepository {
    getAllSettings(): Promise<Record<string, string>>;
    getSetting(key: string): Promise<string | null>;
    updateSetting(key: string, value: string): Promise<void>;
}
