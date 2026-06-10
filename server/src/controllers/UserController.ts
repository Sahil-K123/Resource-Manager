import { Request, Response } from 'express';
import { UserService } from '../services/UserService';

const userService = new UserService();

export const createUser = async (req: Request, res: Response) => {
    try {
        const result = await userService.createUser(req.body);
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

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await userService.getAllUsers();
        res.json(users);
    } catch (error: any) {
        console.error('Get All Users Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const deactivateUser = async (req: Request, res: Response) => {
    try {
        const userId = parseInt(req.params.id as string);
        if (isNaN(userId)) return res.status(400).json({ message: 'Invalid user ID' });

        await userService.deactivateUser(userId);
        res.json({ message: 'User deactivated successfully' });
    } catch (error: any) {
        console.error('Deactivate User Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
