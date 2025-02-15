import mongoose, { Document, Schema } from "mongoose";

export interface IStakingAmount extends Document {
    defaultStakingAmount: number;
    stakeAmount: number;
}

const stakingAmountSchema: Schema = new Schema<IStakingAmount>({
    defaultStakingAmount: { type: Number, required: true, default: 0 },
    stakeAmount: { type: Number, default: 0 },
});

const StakingAmountModel = mongoose.model<IStakingAmount>("stakingAmount", stakingAmountSchema);

export default StakingAmountModel;
