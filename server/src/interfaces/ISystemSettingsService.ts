import { SystemSettingsRepository } from "../repositories/SystemSettingsRepository";
import { restartCronJobs } from "../jobs/cronJobs";

export interface ISystemSettingsService {
    getAllSettings(): any;
    updateSetting(key: string, value: string): any;
}
