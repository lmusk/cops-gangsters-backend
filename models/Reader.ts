import mongoose, { Document, Schema } from 'mongoose';

export interface IReader extends Document {
    wallet_address: string
    user_name: string
    bet_amount: number
    createdAt: Date
}

const readerSchema: Schema = new Schema({
    wallet_address: { type: String, required: true },
    user_name: { type: String },
    bet_amount: { type: Number },
    createdAt: { type: Date, default: Date.now }
});

const ReaderModel = mongoose.model<IReader>('reader', readerSchema);

export default ReaderModel;