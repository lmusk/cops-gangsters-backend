import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
    username: string
    walletaddress: string
}

const userSchema: Schema = new Schema<IUser>({
    username: { type: String, required: true },
    walletaddress: { type: String },
});

const TelegramUserModel = mongoose.model<IUser>('telegramuser', userSchema);

export default TelegramUserModel;