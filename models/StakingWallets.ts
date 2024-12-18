import mongoose, { Document, Schema } from "mongoose";

export interface IStakingWallets extends Document {
  staking_publicKey: string;
  staking_secretKey: string;
  available: boolean;
  createdAt: Date;
}

const stakingWalletSchema: Schema = new Schema<IStakingWallets>({
  staking_publicKey: { type: String },
  staking_secretKey: { type: String },
  available: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const StakingWalletModel = mongoose.model<IStakingWallets>(
  "staking_wallets",
  stakingWalletSchema
);

export default StakingWalletModel;

export const getRandomStakingWallet =
  async (): Promise<IStakingWallets | null> => {
    try {
      const result = await StakingWalletModel.aggregate([
        { $sample: { size: 1 } },
      ]);
      return result.length > 0 ? result[0] : null; // Return the first result or null if not found
    } catch (error) {
      console.error("Error fetching random staking wallet:", error);
      return null; // Handle error appropriately
    }
  };
