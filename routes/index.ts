import express from 'express';
import authRouter from './authRouter';

const router: any = express();

router.use('/api/auth', authRouter);

export default router;