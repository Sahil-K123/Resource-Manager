import { Request, Response } from 'express';
import { AllocationService } from '../services/AllocationService';

const allocationService = new AllocationService();

export const getAllAllocations = async (req: Request, res: Response) => {
    try {
        const allocations = await allocationService.getAllAllocations();
        res.json(allocations);
    } catch (error: any) {
        console.error('Get All Allocations Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getAllocationsByEmployee = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.employeeId as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid employee ID' });

        const allocations = await allocationService.getAllocationsByEmployee(id);
        res.json(allocations);
    } catch (error: any) {
        console.error('Get Allocations By Employee Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getAllocationsByProject = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.projectId as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

        const allocations = await allocationService.getAllocationsByProject(id);
        res.json(allocations);
    } catch (error: any) {
        console.error('Get Allocations By Project Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const createAllocation = async (req: Request, res: Response) => {
    try {
        const id = await allocationService.createAllocation(req.body);
        res.status(201).json({ message: 'Allocation created successfully', id });
    } catch (error: any) {
        if (error.message.includes('capacity exceeded') || error.message.includes('cannot be after')) {
            res.status(400).json({ message: error.message });
        } else {
            console.error('Create Allocation Error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
};

export const deleteAllocation = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });

        await allocationService.deleteAllocation(id);
        res.json({ message: 'Allocation removed successfully' });
    } catch (error: any) {
        console.error('Delete Allocation Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
