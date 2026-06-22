import { AllocationRepository } from "../repositories/AllocationRepository";
import { Allocation } from "../models/Allocation";

export interface IAllocationService {
    getAllAllocations(): Promise<Allocation[]>;
    getAllocationById(id: number): Promise<Allocation | null>;
    getAllocationsByProfile(profileId: number): Promise<Allocation[]>;
    getAllocationsByProject(projectId: number): Promise<Allocation[]>;
    createAllocation(allocation: Partial<Allocation>): Promise<number>;
    deleteAllocation(id: number): Promise<void>;
    endAllocation(id: number): Promise<void>;
}
