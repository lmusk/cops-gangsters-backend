import express from "express";
import authRouter from "./authRouter";
import bettingRouter from "./bettingRouter";
import stakingRouter from "./stakingRouter";

const router: any = express();

router.use("/api/auth", authRouter);
router.use("/api/betting", bettingRouter);
router.use("/api/staking", stakingRouter);

export default router;
