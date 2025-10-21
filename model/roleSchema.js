import mongoose from "mongoose";

const role_schema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    key: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    is_active: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })

export default mongoose.model("tbl_roles",role_schema)