import mongoose, { Schema } from "mongoose"

const media_schema = new Schema({
    file_name: {
        type: String,
        required: true
    },
    file_path: {
        type: String,
        required: true
    },
    is_deleted: {
        type: Boolean,
        default: false
    },
    business_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "tbl_restaurant"
    }
},{timestamps:true})

export default mongoose.model("tbl_media",media_schema)