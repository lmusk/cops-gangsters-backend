import mongoose, { Document, Schema } from 'mongoose';

export interface IHistory extends Document {
    bet_round: mongoose.Schema.Types.ObjectId
    user_name: string
    wallet_address: string
    choice: boolean
    bet_amount: number
    createdAt: Date
}

const historySchema: Schema = new Schema({
    bet_round: { type: mongoose.Schema.Types.ObjectId },
    wallet_address: { type: String, required: true },
    user_name: { type: String },
    choice: { type: Boolean },
    bet_amount: { type: Number },
    createdAt: { type: Date, default: Date.now }
});

const HistoryModel = mongoose.model<IHistory>('history', historySchema);

export default HistoryModel;