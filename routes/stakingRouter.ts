import express, { Request, Response } from "express";
import { getPledgeAddress, getHistory } from "../controllers/stakingCtrl";

const router = express.Router();

router.post("/get-pledge-address", getPledgeAddress);
router.post("/get-history", getHistory);

export default router;
