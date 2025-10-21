import mongoose, { Schema } from "mongoose";

const customer_schema = new Schema({
    first_name: {
        type: String,
        required: true
    },
    last_name: {
        type: String
    },
    phone: {
        type: String,
        required: true,
        unique: true       // unique per system
    },
    email:{
        type:String
    },
    business_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'tbl_business',
        required: true
    },
    status: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })

export default mongoose.model("tbl_customer", customer_schema)