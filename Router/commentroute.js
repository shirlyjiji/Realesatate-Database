// routes/commentRoutes.js
const express = require("express");
const router = express.Router();
const Comment = require("../Model/commentmodal");

// ➡️ Post a comment
router.post("/:propertyId", async (req, res) => {
    try {
        const { name, comment } = req.body;
        const newComment = new Comment({
            propertyId: req.params.propertyId,
            name,
            comment,
        });
        await newComment.save();
        res.status(201).json(newComment);
    } catch (err) {
        res.status(500).json({ message: "Error saving comment", error: err });
    }
});

// ➡️ Get ALL comments (for Admin)
router.get("/", async (req, res) => {
    try {
        const comments = await Comment.find()
            .populate("propertyId", "propertyname") // fetch property name
            .sort({ createdAt: -1 });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: "Error fetching all comments", error: err });
    }
});

// ➡️ Get comments for a property
router.get("/:propertyId", async (req, res) => {
    try {
        const comments = await Comment.find({ propertyId: req.params.propertyId })
            .sort({ createdAt: -1 });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: "Error fetching comments", error: err });
    }
});

// ➡️ Delete a comment (Admin)
router.delete("/:id", async (req, res) => {
    try {
        const deleted = await Comment.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Comment not found" });
        res.json({ message: "Comment deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Error deleting comment", error: err });
    }
});

module.exports = router;
