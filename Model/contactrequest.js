const mongoose = require("mongoose");

const contactRequestSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true }, // sender's id
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "properties", required: true },
    propertyName: { type: String, required: true },
    senderName: { type: String, required: true },
    senderEmail: { type: String, required: true },
    senderPhone: { type: String, required: true },
    status: { type: String, enum: ["Pending", "Viewed"], default: "Pending" },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ContactRequest", contactRequestSchema);
