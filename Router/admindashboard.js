const express = require("express");
const router = express.Router();
const Property = require("../Model/propertymodel"); // adjust path if needed
const Revenue = require("../Model/admindashboard");    // if you store revenue

// GET Dashboard stats
router.get("/", async (req, res) => {
    try {
        // 1️⃣ Count properties
        const forSale = await Property.countDocuments({ youhereto: "Sell" });
        const forRent = await Property.countDocuments({ youhereto: "Rent" });
        const sold = await Property.countDocuments({ status: "Sold" });

        const totalProperties = forSale + forRent + sold;

        // 2️⃣ Revenue grouped by property type
        const revenueForSale = await Revenue.aggregate([
            { $match: { type: "Sale" } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);

        const revenueForRent = await Revenue.aggregate([
            { $match: { type: "Rent" } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);

        const revenueSold = await Revenue.aggregate([
            { $match: { type: "Sold" } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);

        const totalRevenue =
            (revenueForSale[0]?.total || 0) +
            (revenueForRent[0]?.total || 0) +
            (revenueSold[0]?.total || 0);

        // 3️⃣ Revenue trend (last 21 days, same as you have)
        const revenues = await Revenue.find().sort({ date: 1 }).limit(21);
        const revenueData = revenues.length
            ? revenues.map((r) => r.amount)
            : Array(21).fill(0);

        // 4️⃣ Send response
        res.json({
            stats: { forSale, forRent, sold, totalProperties },
            revenue: revenueData,
            totalRevenue,
            revenueBreakdown: {
                forSale: revenueForSale[0]?.total || 0,
                forRent: revenueForRent[0]?.total || 0,
                sold: revenueSold[0]?.total || 0,
            },
        });
    } catch (err) {
        console.error("Dashboard API error:", err);
        res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
});


module.exports = router;
