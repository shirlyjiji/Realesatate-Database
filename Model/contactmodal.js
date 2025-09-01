const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    seen: { type: Boolean, default: false }, // 👈 add this
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Messages", contactSchema);
