const bcrypt = require('bcrypt');
const express = require('express');
const addproperty = require('../Model/propertymodel');
const savedproperty = require('../Model/savedmodel');
const router = express.Router();
const nodemailer = require("nodemailer");
const User = require("../Model/usermodel");

// helper to decode base64 token cookie
function getUserFromCookie(req) {
    const token = req.cookies?.token;
    if (!token) return null;
    try {
        const decoded = Buffer.from(token, 'base64').toString('utf-8');
        return JSON.parse(decoded); // should contain user data (like _id, email, etc.)
    } catch (err) {
        console.error("Invalid token", err);
        return null;
    }
}

router.get('/newproperty', async (req, res) => {
    const getproperty = await addproperty.find();
    // console.log(getproperty);
    res.status(200).json(getproperty);

});



router.post("/addproperty", async (req, res) => {
    try {
        const user = getUserFromCookie(req);

        if (!user?._id) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        const newProperty = new addproperty({
            ...req.body,
            propertyimage: req.body.propertyimage, // base64 array
            owner: user._id
        });

        const savedProperty = await newProperty.save();

        res.status(201).json(savedProperty);
    } catch (err) {
        res.status(500).json({ message: "Error saving property" });
    }
});

// POST /api/properties/:id/contact
// router.post("/:id/contact", async (req, res) => {
//     try {
//         const { name, email, phone } = req.body; // user's entered contact details
//         const property = await addproperty.findById(req.params.id).populate("owner");

//         if (!property) {
//             console.log("❌ Property not found");
//             return res.status(404).json({ message: "Property not found" });
//         }
//         if (!property.owner) {
//             console.log("❌ Owner missing in property:", property._id);
//             return res.status(400).json({ message: "Owner not found for this property" });
//         }

//         console.log("✅ Owner found:", property.owner);

//         // setup nodemailer
//         const transporter = nodemailer.createTransport({
//             service: "gmail",
//             auth: {
//                 user: "jerosha78@gmail.com",
//                 pass: "qbxu kcla onod lldq",
//             },
//         });

//         // send email to the user with property owner's contact details
//         await transporter.sendMail({
//             from: process.env.EMAIL_USER,
//             to: email, // interested user's email
//             subject: `Owner details for ${property.propertyname}`,
//             text: `
// Hi ${name},

// Thanks for your interest in ${property.propertyname} (${property.location}).

// Here are the owner's details:
// - Name: ${property.owner.firstname || ""} ${property.owner.lastname || ""}
// - Email: ${property.owner.email}
// - Contact: ${property.owner.contact || property.contactno}

// Regards,
// Auraluxe Team `,
//         });

//         res.json({ message: "Owner details sent to your email" });

//     } catch (err) {
//         console.error(err);
//         console.error("Nodemailer error:", err); // 👈 check this in terminal
//         res.status(500).json({ message: "Failed to send contact details" });
//     }
// });

router.get('/search', async (req, res) => {
    try {
        const { keyword, youhereto } = req.query;
        const query = {};

        if (keyword) {
            const regex = new RegExp(keyword, 'i');
            query.$or = [
                { location: regex },
                { propertyname: regex },
                { propertytype: regex },
                { bhktype: regex }
            ];
        }

        // enforce Rent only
        if (youhereto) {
            query.youhereto = youhereto;
        }

        const propertyfind = await addproperty.find(query);
        res.json(propertyfind);
    } catch (err) {
        console.log(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});




router.get('/newproperty/:id', async (req, res) => {
    try {
        const property = await addproperty.findById(req.params.id);
        if (!property) return res.status(404).json({ message: "Property not found" });
        res.json(property);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// my listing

// fetch only logged-in user’s properties
router.get('/my-listings', async (req, res) => {
    try {
        const user = getUserFromCookie(req);
        if (!user?._id) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        const myProperties = await addproperty.find({ owner: user._id });
        res.json(myProperties);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch listings" });
    }
});

router.put('/:id', async (req, res) => {
    const updateproperty = await addproperty.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updateproperty);
});




router.delete('/:id', async (req, res) => {
    await addproperty.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
});


// Get all rent properties
router.get('/rent', async (req, res) => {
    try {
        const rentProperties = await addproperty.find({ youhereto: 'Rent' });
        res.json(rentProperties);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/sell', async (req, res) => {
    try {
        const sellProperties = await addproperty.find({ youhereto: 'Sell' });
        res.json(sellProperties);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});


// GET /api/properties/stats/:userId
router.get("/stats/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const properties = await Property.find({ userId });

        const total = properties.length;
        const sell = properties.filter(p => p.youhereto === "Sell").length;
        const rent = properties.filter(p => p.youhereto === "Rent").length;
        const sold = properties.filter(p => p.propertystatus === "Sold").length;

        // Example revenue (sum of sold prices)
        const revenue = properties
            .filter(p => p.propertystatus === "Sold")
            .reduce((sum, p) => sum + Number(p.propertyprice || 0), 0);

        res.json({ total, sell, rent, sold, revenue });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET /api/properties/filter
// GET /api/properties/filter
router.get("/filter", async (req, res) => {
    try {
        const { location, bhk, type, furnishing, minPrice, maxPrice, sort } = req.query;

        let filter = {};

        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }
        if (bhk) {
            filter.bhktype = bhk;
        }
        if (type) {
            filter.propertytype = type;
        }
        if (furnishing) {
            filter.furnishingstatus = furnishing;
        }
        if (minPrice || maxPrice) {
            filter.propertyprice = {};
            if (minPrice) filter.propertyprice.$gte = parseInt(minPrice);
            if (maxPrice) filter.propertyprice.$lte = parseInt(maxPrice);
        }

        // ✅ Sorting
        let sortOption = {};
        if (sort === "latest") {
            sortOption = { createdAt: -1 }; // newest first
        } else if (sort === "oldest") {
            sortOption = { createdAt: 1 };
        } else if (sort === "price_asc") {
            sortOption = { propertyprice: 1 };
        } else if (sort === "price_desc") {
            sortOption = { propertyprice: -1 };
        }

        const properties = await addproperty.find(filter).sort(sortOption);
        res.json(properties);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

router.get("/filterrent", async (req, res) => {
    try {
        const { location, bhk, type, furnishing, minPrice, maxPrice, sort, youhereto } = req.query;

        let filter = {};

        if (youhereto) {
            filter.youhereto = youhereto; // 👈 enforce Rent or Sell
        }

        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }
        if (bhk) {
            filter.bhktype = bhk;
        }
        if (type) {
            filter.propertytype = type;
        }
        if (furnishing) {
            filter.furnishingstatus = furnishing;
        }
        if (minPrice || maxPrice) {
            filter.propertyprice = {};
            if (minPrice) filter.propertyprice.$gte = parseInt(minPrice);
            if (maxPrice) filter.propertyprice.$lte = parseInt(maxPrice);
        }

        // ✅ Sorting
        let sortOption = {};
        if (sort === "latest") {
            sortOption = { createdAt: -1 };
        } else if (sort === "oldest") {
            sortOption = { createdAt: 1 };
        } else if (sort === "price_asc") {
            sortOption = { propertyprice: 1 };
        } else if (sort === "price_desc") {
            sortOption = { propertyprice: -1 };
        }

        const properties = await addproperty.find(filter).sort(sortOption);
        res.json(properties);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});


router.get("/filtersell", async (req, res) => {
    try {
        const { location, bhk, type, furnishing, minPrice, maxPrice, sort } = req.query;

        let filter = {};

        // ✅ Always enforce "Sell"
        filter.youhereto = "Sell";

        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }
        if (bhk) {
            filter.bhktype = bhk;
        }
        if (type) {
            filter.propertytype = type;
        }
        if (furnishing) {
            filter.furnishingstatus = furnishing;
        }
        if (minPrice || maxPrice) {
            filter.propertyprice = {};
            if (minPrice) filter.propertyprice.$gte = parseInt(minPrice);
            if (maxPrice) filter.propertyprice.$lte = parseInt(maxPrice);
        }

        // ✅ Sorting
        let sortOption = {};
        if (sort === "latest") {
            sortOption = { createdAt: -1 };
        } else if (sort === "oldest") {
            sortOption = { createdAt: 1 };
        } else if (sort === "price_asc") {
            sortOption = { propertyprice: 1 };
        } else if (sort === "price_desc") {
            sortOption = { propertyprice: -1 };
        }

        const properties = await addproperty.find(filter).sort(sortOption);
        res.json(properties);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;






