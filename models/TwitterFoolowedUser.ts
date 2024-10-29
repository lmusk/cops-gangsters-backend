import mongoose, { Document, Schema } from 'mongoose';

export interface ITwitterUser extends Document {
    username: string
}

const userSchema: Schema = new Schema<ITwitterUser>({
    username: { type: String, required: true }
});

const TwitterFollowedUser = mongoose.model<ITwitterUser>('twitterusers', userSchema);

export default TwitterFollowedUser;