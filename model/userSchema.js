import mongoose, { Schema } from "mongoose";

const user_schema = new Schema({
    first_name: {
        type: String,
        required: true,
        trim: true
    },
    last_name: {
        type: String,
        trim: true,
    },
    email: {
        type: String,
        unique: true,
        required: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    role_id: {
        type: Schema.Types.ObjectId,
        ref: "tbl_roles",
    },
    role: {
        type: Object,
    },
    file: {
        type: String,
    },
    is_deleted: {
        type: Boolean,
        default: false,
    },
    is_verified: {
        type: Boolean,
        default: false,
    },
    otp_code : {
        type : Number
    },
    expires_at: {
        type: Date,
    },
    auth_enabled:{
        type:Boolean,
        default:false
    },
    secret_key : {
        type:String,
        default:""
    }
})

export default mongoose.model("tbl_user", user_schema)