import { AllocationRepository } from '../repositories/AllocationRepository';
import { Allocation } from '../models/Allocation';

export class AllocationService {
    private allocationRepository: AllocationRepository;

    constructor() {
        this.allocationRepository = new AllocationRepository();
    }

    async getAllAllocations(): Promise<Allocation[]> {
        return await this.allocationRepository.findAll();
    }

    async getAllocationsByEmployee(employeeId: number): Promise<Allocation[]> {
        return await this.allocationRepository.findByEmployeeId(employeeId);
    }

    async getAllocationsByProject(projectId: number): Promise<Allocation[]> {
        return await this.allocationRepository.findByProjectId(projectId);
    }

    async createAllocation(allocation: Partial<Allocation>): Promise<number> {
        if (!allocation.employee_id || !allocation.project_id || !allocation.utilisation_percentage || !allocation.from_date || !allocation.to_date) {
            throw new Error('Missing required allocation fields');
        }

        const from = new Date(allocation.from_date);
        const to = new Date(allocation.to_date);

        if (from > to) {
            throw new Error('From date cannot be after to date');
        }

        // Validate 100% capacity rule
        const overlapping = await this.allocationRepository.getOverlappingAllocations(allocation.employee_id, from, to);
        
        let maxDailyOverlap = 0;

        // Since an employee can have multiple overlapping allocations that start and end at different times,
        // we need to check the peak capacity sum during the requested date range.
        // A simple brute force by iterating days is robust for short durations, but we can do a simple sum for now 
        // assuming standard block allocations.
        
        // Simpler, stricter validation: sum of ALL overlapping allocation percentages + new percentage cannot exceed 100%
        let totalOverlapping = 0;
        for (const alloc of overlapping) {
            totalOverlapping += alloc.utilisation_percentage;
        }

        if (totalOverlapping + allocation.utilisation_percentage > 100) {
            throw new Error(`Cannot allocate: Employee capacity exceeded. They are already allocated at ${totalOverlapping}% during this period.`);
        }

        return await this.allocationRepository.create(allocation);
    }

    async deleteAllocation(id: number): Promise<void> {
        await this.allocationRepository.delete(id);
    }
}
