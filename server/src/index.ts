import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

dotenv.config({ path: './env/.env' });

const app = express();
const port = process.env.PORT || 3000;

import { authenticateJWT, authorizeRole } from './middlewares/authMiddleware';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import employeeRoutes from './routes/employeeRoutes';
import projectRoutes from './routes/projectRoutes';
import allocationRoutes from './routes/allocationRoutes';
import timesheetRoutes from './routes/timesheetRoutes';
import aiRoutes from './routes/aiRoutes';
import { startCronJobs } from './jobs/cronJobs';
import systemConfigRoutes from './routes/systemConfigRoutes';
import emailRoutes from './routes/emailRoutes';

app.use(cors());
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/timesheets', timesheetRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/system/config', systemConfigRoutes);
app.use('/api/notifications', emailRoutes);
startCronJobs();
import { roleRepository } from './repositories/RoleRepository';
roleRepository.loadPermissionCache()
    .then(() => console.log('Permission cache loaded.'))
    .catch(err => console.error('Failed to load permission cache:', err));
app.get('/api/protected', authenticateJWT, authorizeRole(['Admin', 'Manager']), (req, res) => {
    res.json({ status: 'OK', message: 'PRM API is running' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'PRM API is running' });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
