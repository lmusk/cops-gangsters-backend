import mongoose, { Document, Schema } from "mongoose";

export interface IStakingHistory extends Document {
  wallet_address: string;
  stakeAmount: number;
  createdAt: Date;
}

const stakingHistorySchema: Schema = new Schema<IStakingHistory>({
  wallet_address: { type: String, required: true },
  stakeAmount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const StakingHistoryModel = mongoose.model<IStakingHistory>("staking-history", stakingHistorySchema);

export default StakingHistoryModel;
