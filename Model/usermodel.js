const mongoose = require("mongoose")
const userSchema = new mongoose.Schema({
    email: { type: String, required: true },
    password: { type: String, required: true },
    username: { type: String, required: true },
    firstname: { type: String },
    lastname: { type: String },
    contact: { type: String },
    address: { type: String },
    city: { type: String },
    state: { type: String },
    profilePic: { type: String },
    
    savedProperties: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Property' // must match your property model name
        }
    ]
    

});
const user = mongoose.model('user', userSchema);
module.exports = user;