import mongoose, { Document, Schema } from 'mongoose';

export interface ITiktokUser extends Document {
    username: string
}

const userSchema: Schema = new Schema<ITiktokUser>({
    username: { type: String, required: true }
});

const TiktokFollowedUser = mongoose.model<ITiktokUser>('tiktokusers', userSchema);

export default TiktokFollowedUser;