import mongoose, { Document, Schema } from 'mongoose';

export interface IInstagramUser extends Document {
    username: string
}

const userSchema: Schema = new Schema<IInstagramUser>({
    username: { type: String, required: true }
});

const InstagramFollowedUser = mongoose.model<IInstagramUser>('instagramusers', userSchema);

export default InstagramFollowedUser;