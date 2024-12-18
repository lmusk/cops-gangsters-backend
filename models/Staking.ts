import mongoose, { Document, Schema } from "mongoose";

export interface IStaking extends Document {
  wallet_address: string;
  stakeAmount: number;
  createdAt: Date;
}

const stakingSchema: Schema = new Schema<IStaking>({
  wallet_address: { type: String, required: true },
  stakeAmount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const StakingModel = mongoose.model<IStaking>("staking", stakingSchema);

export default StakingModel;
