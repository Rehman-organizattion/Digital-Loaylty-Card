import mongoose, { Schema } from "mongoose";

const loyaltyProgramSchema = new Schema({
    business_id: {
        type: Schema.Types.ObjectId,
        ref: "tbl_business"
    },
    program_type: {
        type: String,
        default: "discount"
    },

    status:{
        type:Boolean,
        default:true
    },
    by_default_discount_precent:{
        type:Number
    }
    
});

export default mongoose.model("tbl_loyalty_program", loyaltyProgramSchema)