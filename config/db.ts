import mongoose from "mongoose";
import { betting_interval, delay_interval,maxPledgeAmount } from "./config";
import ConfigMdl from "../models/Config";

const connectDB = async () => {
  try {
    console.log("Connecting to ", process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI!, {});
    console.log("MongoDB Connected...");

    const existConfigData = await ConfigMdl.findOne({});
    console.log("existConfigData:", existConfigData);
    if (!existConfigData || existConfigData === null) {
      console.log("Creating Config");
      await ConfigMdl.create({
        betting_interval: betting_interval,
        delay_interval: delay_interval,
        max_pledge_amount:maxPledgeAmount
      });

      const configData = await ConfigMdl.findOne({});
      console.log("Config Data:", configData);
    }
  } catch (err: any) {
    console.error(err?.message);
    // process.exit(1);
  }
};

export default connectDB;
