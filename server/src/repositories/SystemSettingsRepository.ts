import { sql, poolPromise } from '../core/database';
import { ISystemSettingsRepository } from "../interfaces/ISystemSettingsRepository";

export interface SystemSetting {
    id: number;
    setting_key: string;
    setting_value: string;
}

export class SystemSettingsRepository implements ISystemSettingsRepository {
    async getAllSettings(): Promise<Record<string, string>> {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT setting_key, setting_value FROM system_settings');
        
        const settings: Record<string, string> = {};
        result.recordset.forEach((row: any) => {
            settings[row.setting_key] = row.setting_value;
        });
        return settings;
    }

    async getSetting(key: string): Promise<string | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('key', sql.NVarChar, key)
            .query('SELECT setting_value FROM system_settings WHERE setting_key = @key');
            
        if (result.recordset.length > 0) {
            return result.recordset[0].setting_value;
        }
        return null;
    }

    async updateSetting(key: string, value: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('key', sql.NVarChar, key)
            .input('value', sql.NVarChar, value)
            .query(`
                IF EXISTS (SELECT 1 FROM system_settings WHERE setting_key = @key)
                    UPDATE system_settings SET setting_value = @value WHERE setting_key = @key
                ELSE
                    INSERT INTO system_settings (setting_key, setting_value) VALUES (@key, @value)
            `);
    }
}
