import { Request, Response } from 'express';
import { ISystemSettingsService } from "../interfaces/ISystemSettingsService";

export class SystemConfigController {
    constructor(private readonly systemSettingsService: ISystemSettingsService) {
    }

    getSystemConfig = async (req: Request, res: Response) => {
            try {
                const settings = await this.systemSettingsService.getAllSettings();
                res.json(settings);
            } catch (error: any) {
                console.error('Get System Config Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    updateSystemConfig = async (req: Request, res: Response) => {
            try {
                const updates = req.body;
                for (const [key, value] of Object.entries(updates)) {
                    await this.systemSettingsService.updateSetting(key, String(value));
                }
                res.json({ message: 'System configuration updated successfully' });
            } catch (error: any) {
                console.error('Update System Config Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
}
