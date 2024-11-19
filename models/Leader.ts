import mongoose, { Document, Schema } from 'mongoose';

export interface ILeader extends Document {
    wallet_address: string
    user_name: string
    bet_amount: number
    won_amount: number
    avatar_url: string
    createdAt: Date
}

const leaderSchema: Schema = new Schema<ILeader>({
    wallet_address: { type: String, required: true },
    user_name: { type: String },
    bet_amount: { type: Number },
    won_amount: { type: Number },
    avatar_url: { type: String },
    createdAt: { type: Date, default: Date.now }
});

const LeaderModel = mongoose.model<ILeader>('leader', leaderSchema);

export default LeaderModel;