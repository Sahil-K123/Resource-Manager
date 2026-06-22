import { poolPromise } from "../core/database";
import { Allocation } from "../models/Allocation";

export interface IAllocationRepository {
    findAll(): Promise<Allocation[]>;
    findById(id: number): Promise<Allocation | null>;
    findByProfileId(profileId: number): Promise<Allocation[]>;
    findByProjectId(projectId: number): Promise<Allocation[]>;
    create(allocation: Partial<Allocation>): Promise<number>;
    delete(id: number): Promise<void>;
    getOverlappingAllocations(profileId: number, fromDate: Date | string, toDate: Date | string): Promise<Allocation[]>;
    endActiveAllocations(profileId: number): Promise<void>;
    endAllocation(id: number): Promise<void>;
}
