import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string
  email: string
  wallet_address: string
  phone_num: number
  createdAt: Date
}

const userSchema: Schema = new Schema({
  email: { type: String },
  phone_num: { type: String, },
  username: { type: String, required: true },
  wallet_address: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.model<IUser>('user', userSchema);

export default UserModel;