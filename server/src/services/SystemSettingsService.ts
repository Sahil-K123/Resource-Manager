import { SystemSettingsRepository } from '../repositories/SystemSettingsRepository';
import { restartCronJobs } from '../jobs/cronJobs';
import { ISystemSettingsService } from "../interfaces/ISystemSettingsService";
import { ISystemSettingsRepository } from "../interfaces/ISystemSettingsRepository";

export class SystemSettingsService implements ISystemSettingsService {
    private repository: ISystemSettingsRepository;

    constructor(repository: ISystemSettingsRepository) {
        this.repository = repository;
    }

    async getAllSettings() {
        return await this.repository.getAllSettings();
    }

    async updateSetting(key: string, value: string) {
        await this.repository.updateSetting(key, value);
        if (key === 'SCHEDULER_INTERVAL_HOURS') {
            restartCronJobs();
        }
    }
}
