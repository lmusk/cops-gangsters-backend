import mongoose, { Document, Schema } from 'mongoose';

export interface IInstagramUser extends Document {
    username: string
    followed: boolean
}

const userSchema: Schema = new Schema<IInstagramUser>({
    username: { type: String, required: true },
    followed: { type: Boolean, default: false }
});

const InstagramFollowedUser = mongoose.model<IInstagramUser>('instagramusers', userSchema);

export default InstagramFollowedUser;