import mongoose, { Schema } from "mongoose"

const business_schema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    picture: {
        type: Object,
    },
    address: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
    },
    phone: {
        type: String,
        trim: true
    },
    status: {
        type: Boolean,
        default: true
    },
    description: {
        type: String
    }
}, {
    timestamps: true
})

export default mongoose.model("tbl_business", business_schema)