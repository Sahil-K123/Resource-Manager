import { Request, Response } from 'express';
import { IUserService } from "../interfaces/IUserService";

export class UserController {
    constructor(private readonly userService: IUserService) {
    }

    createUser = async (req: Request, res: Response) => {
            try {
                const { full_name, email, username, password, role } = req.body;
                if (!full_name || !email || !username || !password || !role) {
                    return res.status(400).json({ message: 'All fields are required' });
                }

                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    return res.status(400).json({ message: 'Invalid email format' });
                }

                if (username.includes(' ') || username.length < 3) {
                    return res.status(400).json({ message: 'Username must be at least 3 characters and contain no spaces' });
                }

                const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
                if (!passwordRegex.test(password)) {
                    return res.status(400).json({ message: 'Temporary password must be at least 8 characters long, contain at least one uppercase letter and one number' });
                }

                const validRoles = ['Admin', 'Manager', 'Employee', 'Resource'];
                if (!validRoles.includes(role)) {
                    return res.status(400).json({ message: 'Invalid role' });
                }

                const result = await this.userService.createUser(req.body);
                res.status(201).json(result);
            } catch (error: any) {
                if (error.message.includes('already exists')) {
                    res.status(409).json({ message: error.message });
                } else {
                    console.error('Create User Error:', error);
                    res.status(500).json({ message: 'Internal server error' });
                }
            }
        };
    getAllUsers = async (req: Request, res: Response) => {
            try {
                const users = await this.userService.getAllUsers();
                res.json(users);
            } catch (error: any) {
                console.error('Get All Users Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    deactivateUser = async (req: Request, res: Response) => {
            try {
                const identifier = req.params.id as string;
                await this.userService.deactivateUser(identifier);
                res.json({ message: 'User deactivated successfully' });
            } catch (error: any) {
                console.error('Deactivate User Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    reactivateUser = async (req: Request, res: Response) => {
            try {
                const userId = parseInt(req.params.id as string);
                if (isNaN(userId)) return res.status(400).json({ message: 'Invalid user ID' });

                await this.userService.reactivateUser(userId);
                res.json({ message: 'User reactivated successfully' });
            } catch (error: any) {
                console.error('Reactivate User Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    resetPassword = async (req: Request, res: Response) => {
            try {
                const identifier = req.params.identifier;
                const { tempPassword } = req.body;

                if (!tempPassword) {
                    return res.status(400).json({ message: 'Temporary password is required' });
                }

                const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
                if (!passwordRegex.test(tempPassword)) {
                    return res.status(400).json({ message: 'Temporary password must be at least 8 characters long, contain at least one uppercase letter and one number' });
                }

                await this.userService.resetPassword(identifier as string, tempPassword);
                res.json({ message: 'Password reset successfully' });
            } catch (error: any) {
                console.error('Reset Password Error:', error);
                if (error.message === 'User not found') {
                    return res.status(404).json({ message: error.message });
                }
                res.status(500).json({ message: 'Internal server error' });
            }
        };
}
