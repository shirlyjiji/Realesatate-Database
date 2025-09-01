const express = require("express");
const router = express.Router();
const Messages = require("../Model/contactmodal");

// ✅ Save a new contact message
router.post("/contact", async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ msg: "All fields are required" });
        }

        const newMessage = new Messages({ name, email, message });
        await newMessage.save();

        res.json({ msg: "Message sent successfully!", data: newMessage });
    } catch (err) {
        res.status(500).json({ msg: "Server error", error: err.message });
    }
});

// ✅ Get all messages
router.get("/", async (req, res) => {
    try {
        const messages = await Messages.find().sort({ createdAt: -1 });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ msg: "Server error", error: err.message });
    }
});

// ✅ Get only unread messages count
router.get("/count", async (req, res) => {
    try {
        const count = await Messages.countDocuments({ seen: false });
        res.json({ count });
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch count" });
    }
});

// ✅ Mark all as seen when user opens sidebar
router.put("/mark-seen", async (req, res) => {
    try {
        await Messages.updateMany({ seen: false }, { $set: { seen: true } });
        res.json({ msg: "All messages marked as seen" });
    } catch (error) {
        res.status(500).json({ error: "Failed to mark as seen" });
    }
});

module.exports = router;
