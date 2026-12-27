
const express = require("express");
const Product = require("../models/productModels");
const upload = require("../fileupload/uploadMiddle");

const router = express.Router();


// =====================================
// ADD PRODUCT WITH CLOUDINARY UPLOAD
// =====================================

router.post(
    "/add_product",
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "gallery", maxCount: 5 }
    ]),
    async (req, res) => {
        try {
            console.log("Product Details:", req.body);
            console.log("Uploaded Files:", req.files);

            const { product_name, price, description } = req.body;

            // Check product details
            if (
                !product_name ||
                price === undefined ||
                price === "" ||
                !description
            ) {
                return res.status(400).json({
                    message: "Please fill all product details"
                });
            }

            // Check main image
            if (!req.files || !req.files.image || !req.files.image[0]) {
                return res.status(400).json({
                    message: "Product image is required"
                });
            }

            // Get Cloudinary image URL
            const image = req.files.image[0].path;

            // Get gallery image URLs
            const gallery = req.files.gallery
                ? req.files.gallery.map((file) => file.path)
                : [];

            // Create product
            const product = new Product({
                name: product_name,
                price: Number(price),
                description: description,
                image: image,
                gallery: gallery
            });

            // Save product in MongoDB
            await product.save();

            console.log("Product saved successfully");

            return res.status(201).json({
                message: "Product added successfully",
                product: product
            });

        } catch (er) {
            console.error("PRODUCT UPLOAD ERROR:", er.message);
            console.error("ERROR STACK:", er.stack);

            return res.status(500).json({
                message: er.message || "Product upload failed"
            });
        }
    }
);


// =====================================
// GET ALL PRODUCTS
// =====================================

router.get("/all_products", async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json(products);

    } catch (er) {
        console.error("GET PRODUCTS ERROR:", er.message);

        res.status(500).json({
            message: er.message
        });
    }
});


// =====================================
// GET PRODUCT BY NAME AND PRICE
// =====================================

router.post("/get/products/:product_name", async (req, res) => {
    try {
        const product_name = req.params.product_name;
        const price = req.body.price;

        const product = await Product.findOne({
            name: product_name,
            price: price
        });

        res.status(200).json(product);

    } catch (er) {
        console.error("GET PRODUCT BY NAME ERROR:", er.message);

        res.status(500).json({
            message: er.message
        });
    }
});


// =====================================
// DELETE PRODUCT
// =====================================

router.post("/delete", async (req, res) => {
    try {
        const prod_id = req.body.prod_id;

        const deletedProduct = await Product.findByIdAndDelete(prod_id);

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (er) {
        console.error("DELETE PRODUCT ERROR:", er.message);

        res.status(500).json({
            message: er.message
        });
    }
});


// =====================================
// GET PRODUCT BY ID
// =====================================

router.get("/getproduct/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(product);

    } catch (er) {
        console.error("GET PRODUCT BY ID ERROR:", er.message);

        res.status(500).json({
            message: er.message
        });
    }
});


module.exports = router;
