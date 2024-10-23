import express from 'express';
import authRouter from './authRouter';
import bettingRouter from './bettingRouter';

const router: any = express();

router.use('/api/auth', authRouter);
router.use('/api/betting', bettingRouter);

export default router;