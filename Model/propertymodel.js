const mongoose = require("mongoose");
const propertySchema = new mongoose.Schema({
    propertyname: { type: String },
    location: { type: String },
    state: { type: String },
    propertytype: { type: String },
    propertyprice: { type: Number },
    youhereto: { type: String, enum: ['Sell', 'Rent'] },
    propertyfacilities: [{ type: String }],  // 👈 Array now
    furnishingstatus: { type: String },
    bhktype: { type: String },
    bedroom: { type: String },
    floors: { type: String },
    bathroom: { type: String },
    ceiling: { type: String },
    propertystatus: { type: String },
    propertyimage: [{ type: String }],
    contactno: { type: String },
    propertydescription: { type: String },


    owner: { type: mongoose.Schema.Types.ObjectId, ref: "user" }

}, { timestamps: true } );


const addproperty = mongoose.model('properties', propertySchema);
module.exports = addproperty;
