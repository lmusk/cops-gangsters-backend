import mongoose, { Document, Schema } from 'mongoose';

export interface ITiktokUser extends Document {
    username: string
    followed: boolean
}

const userSchema: Schema = new Schema<ITiktokUser>({
    username: { type: String, required: true },
    followed: { type: Boolean, default: false }
});

const TiktokFollowedUser = mongoose.model<ITiktokUser>('tiktokusers', userSchema);

export default TiktokFollowedUser;