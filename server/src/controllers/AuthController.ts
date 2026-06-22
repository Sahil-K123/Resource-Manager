import { Request, Response } from 'express';
import { IAuthService } from "../interfaces/IAuthService";

export class AuthController {
    constructor(private readonly authService: IAuthService) {
    }

    login = async (req: Request, res: Response) => {
            try {
                const { username, password } = req.body;
                if (!username || !password) {
                    return res.status(400).json({ message: 'Username and password are required' });
                }

                const result = await this.authService.login(username, password);
                if (!result) {
                    return res.status(401).json({ message: 'Invalid credentials or inactive user' });
                }

                return res.status(200).json(result);
            } catch (error) {
                console.error(error);
                return res.status(500).json({ message: 'Internal server error' });
            }
        };
    changePassword = async (req: Request, res: Response) => {
            try {
                const userId = (req as any).user.id;
                const { newPassword } = req.body;

                if (!newPassword) {
                    return res.status(400).json({ message: 'New password is required' });
                }

                const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
                if (!passwordRegex.test(newPassword)) {
                    return res.status(400).json({ message: 'Password must be at least 8 characters long, contain at least one uppercase letter and one number' });
                }

                await this.authService.changePassword(userId, newPassword);
                return res.status(200).json({ message: 'Password updated successfully' });
            } catch (error) {
                console.error(error);
                return res.status(500).json({ message: 'Internal server error' });
            }
        };
}
