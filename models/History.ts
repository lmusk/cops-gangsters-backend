import mongoose, { Document, Schema } from 'mongoose';

export interface IHistory extends Document {
    wallet_address: string;
    choice: boolean;
    betting_amount: number
    createdAt: Date
}

const historySchema: Schema = new Schema({
    wallet_address: { type: String, required: true, unique: true, },
    choice: { type: Boolean, required: true },
    betting_amount: { type: Number },
    createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.model<IHistory>('history', historySchema);

export default UserModel;