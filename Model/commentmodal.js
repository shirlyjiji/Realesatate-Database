// models/Comment.js
const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "properties", required: true },
    name: { type: String, required: true },
    comment: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Comment", CommentSchema);
