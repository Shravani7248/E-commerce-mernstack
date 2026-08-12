import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import User from "./models/userModel.js";
import Category from "./models/categoryModel.js";
import Product from "./models/productModel.js";

const ensureSampleImages = () => {
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const requiredImages = ["phone.png", "laptop.png", "headphones.png", "watch.png"];
  const rootThumbPath = path.join(process.cwd(), "thumb.png");

  const fallbackPngBuffer = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  );

  let sourceBuffer = fallbackPngBuffer;
  if (fs.existsSync(rootThumbPath)) {
    try {
      sourceBuffer = fs.readFileSync(rootThumbPath);
    } catch (err) {
      console.error("Could not read thumb.png, using fallback PNG buffer.");
    }
  }

  for (const imgName of requiredImages) {
    const imgPath = path.join(uploadsDir, imgName);
    if (!fs.existsSync(imgPath)) {
      fs.writeFileSync(imgPath, sourceBuffer);
      console.log(`Created sample image: ${imgName} in uploads/`);
    }
  }
};

export const seedDatabase = async () => {
  try {
    ensureSampleImages();

    console.log("Seeding initial products, categories, and users...");

    // Clear existing data to ensure clean sample dataset
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});

    // 1. Seed Users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("123456", salt);

    const adminUser = await User.create({
      username: "admin",
      email: "admin@example.com",
      password: hashedPassword,
      isAdmin: true,
    });

    const regularUser = await User.create({
      username: "john",
      email: "john@example.com",
      password: hashedPassword,
      isAdmin: false,
    });

    console.log("Default Admin & User created successfully.");

    // 2. Seed Categories
    const electronics = await Category.create({ name: "Electronics" });
    const laptops = await Category.create({ name: "Laptops" });
    const audio = await Category.create({ name: "Audio" });
    const wearables = await Category.create({ name: "Wearables" });

    // 3. Seed Products
    const sampleProducts = [
      {
        name: "Flagship Pro Smartphone 5G",
        brand: "TechCorp",
        quantity: 15,
        category: electronics._id,
        description: "Next-gen flagship smartphone with 120Hz AMOLED display, triple camera system, and ultra-fast charging.",
        rating: 4.8,
        numReviews: 12,
        price: 999,
        countInStock: 15,
        image: "/uploads/phone.png",
      },
      {
        name: "UltraSlim Pro Laptop 15\"",
        brand: "ComputeX",
        quantity: 10,
        category: laptops._id,
        description: "Ultra lightweight high performance laptop featuring 32GB RAM, 1TB SSD, and 16-hour battery life.",
        rating: 4.9,
        numReviews: 18,
        price: 1499,
        countInStock: 10,
        image: "/uploads/laptop.png",
      },
      {
        name: "ActiveNoise Wireless Headphones",
        brand: "SoundWave",
        quantity: 25,
        category: audio._id,
        description: "Immersive active noise-canceling headphones with spatial audio and 40-hour battery life.",
        rating: 4.7,
        numReviews: 24,
        price: 299,
        countInStock: 25,
        image: "/uploads/headphones.png",
      },
      {
        name: "SmartWatch Ultra Fitness",
        brand: "WearTech",
        quantity: 20,
        category: wearables._id,
        description: "High-precision fitness smartwatch with AMOLED display, ECG monitoring, sleep tracking, and built-in GPS.",
        rating: 4.6,
        numReviews: 15,
        price: 349,
        countInStock: 20,
        image: "/uploads/watch.png",
      },
    ];

    await Product.insertMany(sampleProducts);
    console.log("Sample products seeded successfully! 🎉");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};
