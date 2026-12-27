const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: String,
    price: Number,
    description: String,
    image: String,
    imagePublicId: String,
    gallery: [String],
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;

