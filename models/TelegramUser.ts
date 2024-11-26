import mongoose, { Document, Schema } from 'mongoose';

export interface ITelegram extends Document {
    username: string
    walletaddress: string
    followed: boolean
}

const userSchema: Schema = new Schema<ITelegram>({
    username: { type: String, required: true },
    walletaddress: { type: String },
    followed: { type: Boolean }
});

const TelegramUserModel = mongoose.model<ITelegram>('telegramuser', userSchema);

export default TelegramUserModel;