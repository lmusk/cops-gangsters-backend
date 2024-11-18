import mongoose, { Document, Schema } from 'mongoose';

export interface ITwitterUser extends Document {
    username: string
    followed: boolean
}

const userSchema: Schema = new Schema<ITwitterUser>({
    username: { type: String, required: true },
    followed: { type: Boolean, default: false }
});

const TwitterFollowedUser = mongoose.model<ITwitterUser>('twitterusers', userSchema);

export default TwitterFollowedUser;