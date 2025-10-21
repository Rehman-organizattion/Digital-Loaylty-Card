import mongoose, { Schema } from "mongoose";

const transaction_schema = new Schema({
    card_id: {
        type: Schema.Types.ObjectId,
        ref: "tbl_loyalty_card"
    },
    business_id: {
        type: Schema.Types.ObjectId,
        ref: "tbl_business"
    },
    customer_id: {
        type: Schema.Types.ObjectId,
        ref: "tbl_customer"
    },
    type: {
        type: String,
        enum: ["earn", "redeem", "discount"],
        required: true
    },
    amount_spent: {
        type: Number
    },
    points_earned: {
        type: Number
    },
    points_redeemed: {
        type: Number
    },
    discount_percent: {
        type: Number
    },
    discount_value: {
        type: Number
    },
    final_amount_paid: {
        type: Number
    },
    description: {
        type: String
    },
    status:{
        type:Boolean,
        default:true
    }
})

export default mongoose.model("tbl_transaction", transaction_schema)