const express = require("express");
const SavedProperty = require("../Model/savedmodel");
const Property = require('../Model/propertymodel');
const router = express.Router();

// Save property
router.post("/save", async (req, res) => {
    try {
        const { userId, propertyId } = req.body;

        // Check if already saved
        const exists = await SavedProperty.findOne({ userId, propertyId });
        if (exists) {
            return res.status(400).json({ message: "Property already saved" });
        }

        const saved = new SavedProperty({ userId, propertyId });
        await saved.save();

        res.json({ message: "Property saved successfully", saved });
    } catch (error) {
        res.status(500).json({ message: "Error saving property", error });
    }
});

// Remove saved property
router.post("/unsave", async (req, res) => {
    try {
        const { userId, propertyId } = req.body;
        await SavedProperty.findOneAndDelete({ userId, propertyId });
        res.json({ message: "Property removed from saved list" });
    } catch (error) {
        res.status(500).json({ message: "Error removing saved property", error });
    }
});

// Get all saved properties for a user
router.get("/:userId", async (req, res) => {
    try {
        const savedproperty = await SavedProperty.find({ userId: req.params.userId });
        // res.json(saved);
        //  console.log(saved);

        const propertyId = savedproperty.map(item => item.propertyId);

        // 3. Fetch user details whose _id is in interestFromIds
        const property = await Property.find({ _id: { $in: propertyId } });
        return res.json({ property });


    } catch (error) {

        console.log(error)
        res.status(500).json({ message: "Error fetching saved properties", error });
    }
});

module.exports = router;
