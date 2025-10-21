import mongoose, { Schema } from "mongoose";

const app_config_schema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    value: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    sender_email: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("tbl_config", app_config_schema);