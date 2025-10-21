import mongoose, { Schema } from "mongoose";

const redemmedSchema = new Schema({
    loyalty_card_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tbl_loyalty_card"
    },
    business_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tbl_business"
    },
    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tbl_customer"
    },
    redemmed_points: {
        type: Number
    },
    redemmed_cost: {
        type: Number
    }
})

export default mongoose.model("tbl_redemmed_schema",redemmedSchema)