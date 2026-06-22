import { AllocationRepository } from '../repositories/AllocationRepository';
import { Allocation } from '../models/Allocation';
import { IAllocationService } from "../interfaces/IAllocationService";
import { IAllocationRepository } from "../interfaces/IAllocationRepository";

export class AllocationService implements IAllocationService {
    private allocationRepository: IAllocationRepository;

    constructor(allocationRepository: IAllocationRepository) {
        this.allocationRepository = allocationRepository;
    }

    async getAllAllocations(): Promise<Allocation[]> {
        return await this.allocationRepository.findAll();
    }

    async getAllocationById(id: number): Promise<Allocation | null> {
        return await this.allocationRepository.findById(id);
    }

    async getAllocationsByProfile(profileId: number): Promise<Allocation[]> {
        return await this.allocationRepository.findByProfileId(profileId);
    }

    async getAllocationsByProject(projectId: number): Promise<Allocation[]> {
        return await this.allocationRepository.findByProjectId(projectId);
    }

    async createAllocation(allocation: Partial<Allocation>): Promise<number> {
        if (!allocation.profile_id || !allocation.project_id || !allocation.utilisation_percentage || !allocation.from_date || !allocation.to_date) {
            throw new Error('Missing required allocation fields');
        }

        const from = new Date(allocation.from_date);
        const to = new Date(allocation.to_date);

        if (from > to) {
            throw new Error('From date cannot be after to date');
        }
        const overlapping = await this.allocationRepository.getOverlappingAllocations(allocation.profile_id, from, to);
        
        let maxDailyOverlap = 0;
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

    async endAllocation(id: number): Promise<void> {
        await this.allocationRepository.endAllocation(id);
    }
}
