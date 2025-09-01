require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const cookieParser = require('cookie-parser');

const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/Realestate", {})

    // mongoose.connect("mongodb+srv://jerosha78:KZreboizlw89Nuqz@cluster0.nxthbh6.mongodb.net/test",{})


    .then(() => console.log('success'))
    .catch(err => console.error('Error'));




// Increase limit to allow larger file uploads (like base64 images)


// Middleware
app.use(cors({
    origin: true,   // reflect request origin automatically
    credentials: true
}));

app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ limit: "30mb", extended: true }));
app.use(cookieParser());


const userroute = require('./Router/user');
app.use("/api/user", userroute);

const properties = require('./Router/addproperty');
app.use("/api/properties", properties);


const savedPropertyRoutes = require("./Router/savedproperty");
app.use("/api/saved", savedPropertyRoutes);

const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const messageroutes = require("./Router/contactroutes");
app.use("/api/messages", messageroutes);

const contactRouter = require("./Router/contactRequest");
app.use("/api/contactrequest", contactRouter);

const dashboardRouter = require("./Router/admindashboard");
app.use("/api/dashboard", dashboardRouter);


app.use("/api/comments", require("./Router/commentroute"));


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});