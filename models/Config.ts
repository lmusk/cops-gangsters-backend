import mongoose, { Document, Schema } from "mongoose";

export interface IConfig extends Document {
  betting_interval: number;
  delay_interval: number;
  max_pledge_amount:number;
}

const configSchema: Schema = new Schema<IConfig>({
  betting_interval: { type: Number, required: true },
  delay_interval: { type: Number, required: true },
  max_pledge_amount: { type: Number, required: true },
});

const ConfigModel = mongoose.model<IConfig>("config", configSchema);

export default ConfigModel;
