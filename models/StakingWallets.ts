import mongoose, { Document, Schema } from "mongoose";

export interface IStakingWallets extends Document {
  staking_publicKey: string;
  staking_secretKey: string;
  wallet_publicKey: string;
  beforeSignature: string;
  createdAt: Date;
}

const stakingWalletSchema: Schema = new Schema<IStakingWallets>({
  staking_publicKey: { type: String },
  staking_secretKey: { type: String },
  beforeSignature: { type: String },
  wallet_publicKey: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const StakingWalletModel = mongoose.model<IStakingWallets>(
  "staking_wallets",
  stakingWalletSchema
);

export default StakingWalletModel;

export const getRandomStakingWallet =
  async (walletPublicKey: string): Promise<IStakingWallets | null> => {
    try {
      const result = await StakingWalletModel.aggregate([
        { $match: { wallet_publicKey: walletPublicKey } },
        { $sample: { size: 1 } },
      ]);
      return result.length > 0 ? result[0] : null; // Return the first result or null if not found
    } catch (error) {
      console.error("Error fetching random staking wallet:", error);
      return null; // Handle error appropriately
    }
  };
