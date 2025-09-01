const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const ContactRequest = require("../Model/contactrequest");
const Property = require("../Model/propertymodel");

// Save contact request to DB
router.post("/:propertyId", async (req, res) => {
    try {
        const { userId, name, email, phone } = req.body;
        const { propertyId } = req.params;

        // Find property
        const property = await Property.findById(propertyId);
        if (!property) return res.status(404).json({ message: "Property not found" });

        // Save request with entered details
        const newRequest = new ContactRequest({
            userId,
            propertyId,
            propertyName: property.propertyname,
            senderName: name,
            senderEmail: email,
            senderPhone: phone,
        });

        await newRequest.save();
        res.json({ message: "✅ Contact details saved to your dashboard!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all requests for a specific user (user dashboard)
router.get("/my-requests/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: "Invalid userId" });
        }

        const requests = await ContactRequest.find({ userId: new mongoose.Types.ObjectId(userId) })
            .populate("propertyId");

        res.json(requests);
    } catch (err) {
        console.error("Error fetching my-requests:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all requests (Admin)
router.get("/all-requests", async (req, res) => {
    try {
        const requests = await ContactRequest.find()
            .populate("propertyId")   // populate property details
            .populate("userId", "username email"); // only fetch username + email from User

        res.json(requests);
    } catch (err) {
        console.error("Error fetching all-requests:", err);
        res.status(500).json({ message: "Server error" });
    }
});

router.put("/mark-viewed/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid request ID" });
        }

        const request = await ContactRequest.findByIdAndUpdate(
            id,
            { status: "Viewed" },
            { new: true }
        );

        if (!request) {
            return res.status(404).json({ message: "Contact request not found" });
        }

        res.json(request); // send updated object back
    } catch (err) {
        console.error("Error updating status:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// ... other routes remain same
module.exports = router;
