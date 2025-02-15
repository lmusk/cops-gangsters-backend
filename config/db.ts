import mongoose from "mongoose";
import { betting_interval, delay_interval, maxPledgeAmount } from "./config";
import ConfigMdl from "../models/Config";
import StakingAmountModel from "../models/StakingAmount";

const connectDB = async () => {
  try {
    console.log("Connecting to ", process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI!, {});
    console.log("MongoDB Connected...");

    const existConfigData = await ConfigMdl.findOne({});
    if (!existConfigData || existConfigData === null) {
      await ConfigMdl.create({
        betting_interval: betting_interval,
        delay_interval: delay_interval,
        max_pledge_amount: maxPledgeAmount
      });
    }

    const stakingData = await StakingAmountModel.findOne({});
    if (!stakingData || stakingData === null) {
      await StakingAmountModel.create({
        defaultStakingAmount: maxPledgeAmount,
        stakeAmount: 0
      })
    }
  } catch (err: any) {
    console.error(err?.message);
    // process.exit(1);
  }
};

export default connectDB;
