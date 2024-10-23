import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors'
import connectDB from './config/db'
import rootRouter from './routes';
import socketServer from './socket';

dotenv.config();

const app = express();
app.use(cors())

// Middleware
app.use(express.json());
app.use(rootRouter);

// Start server
const startServer = async () => {
    // Connect to MongoDB
    await connectDB();
    
    const PORT = process.env.PORT || 5000;
    
    const server = await app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });

    socketServer(server);
};

startServer();