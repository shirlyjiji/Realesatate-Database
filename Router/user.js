
const user = require("../Model/usermodel");
const bcrypt = require('bcrypt');
const express = require('express');
const router = express.Router();


router.get('/', async (req, res) => {
    const users = await user.find();
    res.json(users);

});


router.post('/', async (req, res) => {
    console.log(req.body);

    req.body.password = await bcrypt.hash(req.body.password, 10);

    const { email, password, username } = req.body;
    try {

        console.log(req.body.password);

        if (!email || !password || !username) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const existingUser = await user.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'User already exists' });
        }
        const newUser = new user({ email, password, username });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully' });


    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });

    }
});

router.put('/:id', async (req, res) => {
    try {
        const updatedUser = await user.findByIdAndUpdate(req.params.id, {
            $set: req.body  // includes profilePic as base64 string
        }, { new: true });

        res.json(updatedUser);
    } catch (err) {
        console.error("Update error:", err);
        res.status(500).json({ message: "Server Error" });
    }
});

router.delete('/:id', async (req, res) => {
    await user.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
});


router.get('/search', async (req, res) => {
    try {
        const {
            keyword,

            email,
            username

        } = req.query;
        const userquery = {};

        if (keyword) {
            const regex = new RegExp(keyword, 'i');
            userquery.$or = [
                { email: regex },
                { username: regex },
            ];
        }

        const userfind = await user.find(userquery);
        res.json(userfind);
        console.log(userfind);
    } catch (err) {
        console.log(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});


// ✅ Get single user by ID

router.get('/:id', async (req, res) => {
    try {
        const userdata = await user.findById(req.params.id);
        if (!userdata) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(userdata);
    } catch (err) {
        console.error("Get user error:", err);
        res.status(500).json({ error: 'Server error' });
    }
});


// router.post('/login', async (req, res) => {
//     // console.log(req.body)
//     const { email, password } = req.body;

//     try {

//         const login = await user.findOne({ email });
//         console.log(login);
//         if (login == null) {
//             return res.status(401).json({ message: "User not found" });
//         } else {
//             const match = await bcrypt.compare(password, login.password);
//             if (!match) {
//                 return res.status(401).json({ message: "Incorrect password" });
//             }
//             res.status(200).json({ message: 'Login successful', login: { 
//                 username: login.username, email: login.email, _id: login._id, profilePic: login.profilePic || "" } });
//         }

//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: 'Server error' });
//     }

// });


router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const login = await user.findOne({ email });
        if (!login) {
            return res.status(401).json({ message: "User not found" });
        }

        const match = await bcrypt.compare(password, login.password);
        if (!match) {
            return res.status(401).json({ message: "Incorrect password" });
        }

        // ✅ Send profilePic along with other data
        res.status(200).json({
            message: 'Login successful',
            login: {
                _id: login._id,
                username: login.username,
                email: login.email
                // profilePic: login.profilePic || ""   // ✅ include profile
            }
        });
console.log(login)
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});



module.exports = router;

