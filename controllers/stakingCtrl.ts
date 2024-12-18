import { Request, Response } from "express";
import Staking from "../models/Staking";
import { createSolanaWallet } from "../blockchain/createWallet";
import { getRandomStakingWallet } from "../models/StakingWallets";
import StakingHistoryModel from "../models/StakingHistory";

export const getPledgeAddress = async (req: Request, res: Response) => {
  try {
    const stakingAddress = await getRandomStakingWallet();
    const { walletAddress } = req.body;
    if (!walletAddress || walletAddress === "")
      res.status(402).json({ message: "Invalid wallet address!" });
    else {
      const stakeUser = await Staking.findOne({
        wallet_address: walletAddress,
      });
      if (stakingAddress && stakingAddress.staking_publicKey)
        res.status(200).json({
          address: stakingAddress.staking_publicKey,
          stakingAmount: stakeUser ? stakeUser.stakeAmount : 0,
        });
      else {
        res.status(400).json({
          message: "Invalied Staking Wallet Address!",
        });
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
