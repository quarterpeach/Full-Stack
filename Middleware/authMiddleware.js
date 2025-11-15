// backend/src/authMiddleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = (req, res, next) => {
  // 1. ดึง Token ออกมาจาก Header
  const authHeader = req.headers['authorization'];
  // Header จะมาในรูปแบบ "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1]; // เอาเฉพาะส่วน <token>

  // 2. ถ้าไม่มี Token ส่งมา
  if (token == null) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  // 3. ตรวจสอบความถูกต้องของ Token
  try {
    // jwt.verify จะถอดรหัส Token โดยใช้ Secret Key ของเรา
    const decodedPayload = jwt.verify(token, process.env.JWT_SECRET);

    // 4. ถ้า Token ถูกต้อง -> เก็บข้อมูล User ไว้ใน req
    // (จำได้ไหมครับว่าตอน Login เราใส่ { userId: user.id } ไว้ใน Token)
    req.user = decodedPayload;

    // 5. ปล่อยให้ Request วิ่งต่อไปยัง Route หลัก
    next(); 

  } catch (error) {
    // ถ้า Token ไม่ถูกต้อง (เช่น หมดอายุ, ปลอม)
    return res.status(403).json({ error: "Invalid token." });
  }
};

module.exports = authMiddleware; // ส่งออกไปให้ไฟล์อื่นใช้