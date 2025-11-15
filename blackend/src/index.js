// backend/src/index.js
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const app = express();

app.use(cors()); // อนุญาตให้ frontend (คนละ port) เรียกหาได้
app.use(express.json()); // ให้ server อ่าน JSON ที่ส่งมาได้

// --- API Routes ---

// 1. API ดึงสินค้าทั้งหมด
app.get("/api/products", async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

// 2. API ดึงสินค้าชิ้นเดียว (ตาม ID)
app.get("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  const product = await prisma.product.findUnique({
    where: { id: parseInt(id) },
  });
  res.json(product);
});

// 3. API สมัครสมาชิก
app.post("/api/register", async (req, res) => {
  // (ในชีวิตจริง: ต้อง hash password ด้วย bcrypt ก่อน)
  const { email, password, name } = req.body;
  try {
    const user = await prisma.user.create({
      data: { email, password, name },
    });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: "Email already exists" });
  }
});

// 4. API Login
// (ในชีวิตจริง: ต้องเช็ค password และส่ง JWT Token กลับไป)
app.post("/api/login", async (req, res) => {
    // ... (Logic การ Login)
});


// 5. API สร้างการชำระเงิน (จะเชื่อมกับ Omise ในขั้นตอนที่ 6)
app.post("/api/checkout", async (req, res) => {
    // ... (Logic การสร้าง Order และ Charge เงิน)
});


// --- จบ API Routes ---

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

// backend/src/index.js
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = require("./authMiddleware"); // <-- 1. Import ด่านตรวจ

const prisma = new PrismaClient();
const app = express();
// ... (app.use ต่างๆ) ...

// --- API Routes (สาธารณะ) ---
app.get("/api/products", /*...*/ );
app.get("/api/products/:id", /*...*/ );
app.post("/api/register", /*...*/ );
app.post("/api/login", /*...*/ );


// --- API Routes (ที่ต้องป้องกัน) ---

/**
 * API: 5. สร้างการชำระเงิน (Checkout)
 * (นี่คือ Route ที่เราจะป้องกัน)
 */
app.post("/api/checkout", authMiddleware, async (req, res) => {
  //                  ⬆️
  //                  ⬆️
  // 2. เสียบ Middleware ไว้ตรงนี้!

  // ถ้าโค้ดวิ่งมาถึงตรงนี้ได้ แปลว่า Token ถูกต้อง
  // และเราสามารถดึง ID ของ User ได้จาก `req.user` ที่ Middleware แปะมาให้
  
  const { userId } = req.user; // <-- 3. ได้ ID ของคนที่สั่งซื้อแล้ว!
  const { omiseToken, cartItems } = req.body;

  try {
    // (Logic การคำนวณราคา ... )
    let totalAmount = 1000; // สมมติราคารวม

    // 4. สร้าง Order โดยอ้างอิง userId
    const order = await prisma.order.create({
      data: {
        userId: userId, // <-- ใช้ ID จาก Token
        total: totalAmount,
        status: "PENDING",
        // ... (Logic สร้าง OrderItems จาก cartItems) ...
      },
    });
    
    // (Logic การยิงไป Omise ...)
    // ...
    
    res.json({ success: true, message: "Checkout successful!", orderId: order.id });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong during checkout." });
  }
});


// --- จบ API Routes ---

const PORT = process.env.PORT || 3001;
// ... (app.listen) ...