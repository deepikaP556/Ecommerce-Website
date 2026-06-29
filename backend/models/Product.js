const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  category: String,
  rating: { type: Number, default: 4 }
});

module.exports = mongoose.model("Product", ProductSchema);