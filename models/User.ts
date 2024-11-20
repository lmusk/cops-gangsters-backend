import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string
  email: string
  wallet_address: string
  secret_address: string
  phone_num: string
  avatar_url: string
  tiktok: string
  bettedNumber: number
  twitter: string
  instagram: string
  telegram: string
  createdAt: Date
}

const userSchema: Schema = new Schema<IUser>({
  email: { type: String },
  phone_num: { type: String, },
  username: { type: String, required: true },
  wallet_address: { type: String, required: true },
  secret_address: { type: String },
  avatar_url: { type: String },
  bettedNumber: { type: Number, default: 0 },
  tiktok: { type: String },
  instagram: { type: String },
  twitter: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.model<IUser>('user', userSchema);

export default UserModel;