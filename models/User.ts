import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  wallet_address: string;
  phone_num: number,
  createdAt: Date
}

const userSchema: Schema = new Schema({
  username: { type: String, required: true, },
  email: { type: String, required: true, unique: true, },
  wallet_address: { type: String, required: true, unique: true, },
  phone_num: { type: String, },
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.model<IUser>('user', userSchema);

export default UserModel;