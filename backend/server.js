import express from "express";
import mongoose from "mongoose";
import cors from "cors";

const app = express();
const port = 3000;

// Enable CORS so the React app running on port 5173 can access the backend
app.use(cors());
app.use(express.json());

// Connect to MongoDB
const mongoURI = "mongodb://127.0.0.1:27017/ecommerce";
mongoose.connect(mongoURI)
  .then(() => {
    console.log("Connected to MongoDB successfully!");
    seedDatabase();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// Define Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true },
  category: { type: String, default: "General" },
  color: { type: String, default: "#cccccc" }
});

const Product = mongoose.model("Product", productSchema);

// Seed database with sample products if empty
async function seedDatabase() {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      console.log("Seeding sample products to database...");
      const sampleProducts = [
        {
          name: "Premium Headphone",
          description: "High-quality wireless headphones with active noise cancellation and deep bass.",
          price: 999,
          category: "Electronics",
          color: "#95E1D3"
        },
        {
          name: "Casual Cotton Shirt",
          description: "Comfortable and breathable casual t-shirt made of 100% organic cotton.",
          price: 499,
          category: "Apparel",
          color: "#F38181"
        },
        {
          name: "Organic Basmati Rice Bag",
          description: "5kg premium quality long-grain fragrant basmati rice perfect for daily use.",
          price: 799,
          category: "Groceries",
          color: "#FFE66D"
        },
        {
          name: "Smart Watch Series 5",
          description: "Fitness tracker watch with heart rate monitor, sleep analysis, and GPS tracking.",
          price: 1999,
          category: "Electronics",
          color: "#A8DADC"
        },
        {
          name: "Ergonomic Office Chair",
          description: "Adjustable height office chair with lumbar support and breathable mesh back.",
          price: 3499,
          category: "Furniture",
          color: "#457B9D"
        }
      ];
      await Product.insertMany(sampleProducts);
      console.log("Database seeded successfully!");
    } else {
      console.log(`Database already has ${count} products. Skipping seeding.`);
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

// Endpoints
// GET /products - Returns all products
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /products/:id - Returns a single product by MongoDB ID
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    res.status(500).json({ error: "Invalid product ID format or Server Error" });
  }
});

// POST /products - Allows adding a new product
app.post("/products", async (req, res) => {
  try {
    const { name, description, price, category, color } = req.body;
    if (!name || !price) {
      return res.status(400).json({ error: "Name and Price are required fields" });
    }
    const newProduct = new Product({ name, description, price, category, color });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Start Express Server
app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
});
