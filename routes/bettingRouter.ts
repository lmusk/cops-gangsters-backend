import express, { Request, Response } from 'express';
import { getLeaderBoard, getTimeData, getBalances } from "../controllers/bettingCtrl";

const router = express.Router();

router.post('/get_betting_time', getTimeData);
router.get('/get_betting_time', getTimeData);
router.get('/get_leaderboard', getLeaderBoard);
router.post('/get-balance', getBalances);

export default router;

