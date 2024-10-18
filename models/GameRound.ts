import mongoose, { Document, Schema } from 'mongoose';

export interface IGameRound extends Document {
    startRate: number;
    endRate: number;
    winner: string;
    createdAt: Date;
}

const gameRoundSchema: Schema = new Schema({
    winner: { type: String, enum: ["cops", "gangster"] },
    createdAt: { type: Date, default: Date.now }
});

const GameRound = mongoose.model<IGameRound>('game_round', gameRoundSchema);

export default GameRound;