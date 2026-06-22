import { EmployeeController } from '../controllers/EmployeeController';
import { TimesheetController } from '../controllers/TimesheetController';
import { ProjectController } from '../controllers/ProjectController';
import { AllocationController } from '../controllers/AllocationController';
import { EmailController } from '../controllers/EmailController';
import { AuthController } from '../controllers/AuthController';
import { UserController } from '../controllers/UserController';
import { SystemConfigController } from '../controllers/SystemConfigController';
import { AIController } from '../controllers/AIController';

import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { SkillRepository } from '../repositories/SkillRepository';
import { TimesheetRepository } from '../repositories/TimesheetRepository';
import { ProjectRepository } from '../repositories/ProjectRepository';
import { AllocationRepository } from '../repositories/AllocationRepository';
import { SystemSettingsRepository } from '../repositories/SystemSettingsRepository';
import { RoleRepository } from '../repositories/RoleRepository';

import { UserRepository } from '../repositories/UserRepository';

import { EmployeeService } from '../services/EmployeeService';
import { TimesheetService } from '../services/TimesheetService';
import { ProjectService } from '../services/ProjectService';
import { AllocationService } from '../services/AllocationService';
import { EmailService } from '../services/EmailService';
import { AuthService } from '../services/AuthService';
import { UserService } from '../services/UserService';
import { SystemSettingsService } from '../services/SystemSettingsService';
export const employeeRepository = new EmployeeRepository();
export const skillRepository = new SkillRepository();
export const timesheetRepository = new TimesheetRepository();
export const projectRepository = new ProjectRepository();
export const allocationRepository = new AllocationRepository();
export const systemSettingsRepository = new SystemSettingsRepository();
export const roleRepository = new RoleRepository();
export const userRepository = new UserRepository();
export const emailService = new EmailService();

export const systemSettingsService = new SystemSettingsService(
    systemSettingsRepository
);

export const authService = new AuthService(
    userRepository,
    roleRepository
);

export const userService = new UserService(
    userRepository,
    employeeRepository,
    allocationRepository
);

export const employeeService = new EmployeeService(
    employeeRepository,
    skillRepository,
    timesheetRepository
);

export const timesheetService = new TimesheetService(
    timesheetRepository,
    allocationRepository,
    systemSettingsRepository,
    employeeRepository
);

export const projectService = new ProjectService(
    projectRepository
);

export const allocationService = new AllocationService(
    allocationRepository
);

export const aiController = new AIController(employeeService, allocationService, timesheetRepository);
export const allocationController = new AllocationController(allocationService, employeeService, projectService);
export const authController = new AuthController(authService);
export const emailController = new EmailController(emailService, employeeService);
export const employeeController = new EmployeeController(employeeService);
export const projectController = new ProjectController(projectService);
export const systemConfigController = new SystemConfigController(systemSettingsService);
export const timesheetController = new TimesheetController(timesheetService);
export const userController = new UserController(userService);
