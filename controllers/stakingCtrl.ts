import { Request, Response } from "express";
import Staking from "../models/Staking";
import { createSolanaWallet } from "../blockchain/createWallet";
import { getRandomStakingWallet } from "../models/StakingWallets";
import StakingHistoryModel from "../models/StakingHistory";
import { generateStakingWallet } from "../utils";
import StakingAmountModel from "../models/StakingAmount";

export const getPledgeAddress = async (req: Request, res: Response) => {
  try {
    const { walletAddress } = req.body;
    const stakingAddress = await getRandomStakingWallet(walletAddress);
    if (!walletAddress || walletAddress === "")
      res.status(402).json({ message: "Invalid wallet address!" });
    else {
      const stakingAmounts = await StakingAmountModel.findOne({});
      if (stakingAddress && stakingAddress.staking_publicKey)
        res.status(200).json({
          address: stakingAddress.staking_publicKey,
          stakingAmount: stakingAmounts?.stakeAmount,
        });
      else {
        const generate = await generateStakingWallet(walletAddress);
        if (generate) {
          const { stakingAddress } = generate;
          res.status(200).json({
            address: stakingAddress,
            stakingAmount: stakingAmounts?.stakeAmount,
          });
        } else {
          res.status(400).json({
            message: "Invalied Staking Wallet Address!",
          });
        }
      }
    }
  } catch (err: any) {
    console.error(err?.message);
    res.status(500).json("Interval Server Error");
  }
};

export const getHistory = async (req: Request, res: Response) => {
  try {
    const stakeHistory = await StakingHistoryModel.find({})
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({ histories: stakeHistory });
  } catch (error) {
    res.status(400).json({ message: "Error for getting history!" });
  }
};
