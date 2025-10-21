import mongoose, { Schema } from "mongoose";

const loyalty_card_schema = new mongoose.Schema({
    business_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tbl_business",
        required: true
    },
    customer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tbl_customer"
    },
    loyalty_program_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tbl_loyalty_program"
    },
    status: {
        type: Boolean,
        default: true
    },
    picture:{
        type:Object,
    }

}, { timestamps: true })
export default mongoose.model("tbl_loyalty_card", loyalty_card_schema)