
const express = require("express");
const Product = require("../models/productModels");
const upload = require("../fileupload/uploadMiddle");

const router = express.Router();

// ======================================
// ADD PRODUCT WITH CLOUDINARY
// ======================================

router.post(
  "/add_product",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "gallery", maxCount: 5 },
  ]),
  async (req, res) => {
    try {
      console.log("Product Details:", req.body);
      console.log("Uploaded Files:", req.files);

      const { product_name, price, description } = req.body;

      // Validate product details
      if (
        !product_name ||
        price === undefined ||
        price === "" ||
        !description
      ) {
        return res.status(400).json({
          message: "Please fill all product details",
        });
      }

      // Validate main image
      if (!req.files?.image?.[0]) {
        return res.status(400).json({
          message: "Product image is required",
        });
      }

      // Get main image Cloudinary URL
      const image = req.files.image[0].path;

      // Get gallery Cloudinary URLs
      const gallery = req.files.gallery
        ? req.files.gallery.map((file) => file.path)
        : [];

      // Create new product
      const product = new Product({
        name: product_name,
        price: Number(price),
        description: description,
        image: image,
        gallery: gallery,
      });

      // Save product in MongoDB
      await product.save();

      return res.status(201).json({
        message: "Product added successfully",
        product: product,
      });

    } catch (er) {
      console.log("Product Upload Error:", er);

      return res.status(500).json({
        message: "Product upload failed",
        error: er.message,
      });
    }
  }
);


// ======================================
// GET ALL PRODUCTS
// ======================================

router.get("/all_products", async (req, res) => {
  try {
    const products = await Product.find();

    return res.status(200).json(products);

  } catch (er) {
    console.log("Get Products Error:", er);

    return res.status(500).json({
      message: "Unable to fetch products",
      error: er.message,
    });
  }
});


// ======================================
// GET PRODUCT BY NAME AND PRICE
// ======================================

router.post("/get/products/:product_name", async (req, res) => {
  try {
    const { product_name } = req.params;
    const { price } = req.body;

    const product = await Product.findOne({
      name: product_name,
      price: price,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json(product);

  } catch (er) {
    console.log("Find Product Error:", er);

    return res.status(500).json({
      message: "Unable to find product",
      error: er.message,
    });
  }
});


// ======================================
// DELETE PRODUCT
// ======================================

router.post("/delete", async (req, res) => {
  try {
    const { prod_id } = req.body;

    if (!prod_id) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    const deletedProduct = await Product.findByIdAndDelete(prod_id);

    if (!deletedProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json({
      message: "Product deleted successfully",
    });

  } catch (er) {
    console.log("Delete Product Error:", er);

    return res.status(500).json({
      message: "Unable to delete product",
      error: er.message,
    });
  }
});


// ======================================
// GET PRODUCT BY ID
// ======================================

router.get("/getproduct/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    return res.status(200).json(product);

  } catch (er) {
    console.log("Get Product By ID Error:", er);

    return res.status(500).json({
      message: "Unable to fetch product",
      error: er.message,
    });
  }
});


// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;
