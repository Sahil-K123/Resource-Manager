import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

import authRoutes from './routes/authRoutes';

app.use(cors());
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'PRM API is running' });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
