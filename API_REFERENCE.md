# ระบบ POS - เอกสารอ้างอิง API

URL ฐาน: `http://localhost:5000/api`

endpoint ทั้งหมด (ยกเว้นเข้าสู่ระบบ/ลงทะเบียน) ต้องการการตรวจสอบสิทธิ์ JWT:
```
Authorization: Bearer <token>
```

---

## 🔐 API Endpoints ตรวจสอบสิทธิ์

### ลงทะเบียนผู้ใช้
```
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "username": "johndoe",
  "password": "securepass123",
  "role": "staff"  // "admin" หรือ "staff"
}

Response (201):
{
  "success": true,
  "message": "ลงทะเบียนผู้ใช้สำเร็จ",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "username": "johndoe",
    "role": "staff"
  }
}
```

### เข้าสู่ระบบผู้ใช้
```
POST /auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "123456"
}

Response (200):
{
  "success": true,
  "message": "เข้าสู่ระบบสำเร็จ",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "username": "admin",
    "role": "admin"
  }
}
```

### รับข้อมูลผู้ใช้ปัจจุบัน
```
GET /auth/me
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "username": "admin",
    "role": "admin",
    "isActive": true,
    "createdAt": "2024-02-14T10:00:00.000Z"
  }
}
```

---

## 📦 API Endpoints สินค้า

### สร้างสินค้า (เฉพาะผู้ดูแลระบบ)
```
POST /products
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_name": "Dell Laptop",
  "barcode": "DELL12345",
  "category_id": "507f1f77bcf86cd799439011",
  "cost_price": 30000,
  "selling_price": 45000,
  "stock_quantity": 10,
  "unit": "ชิ้น"
}

Response (201):
{
  "success": true,
  "message": "สร้างสินค้าสำเร็จ",
  "data": { ... product object ... }
}
```

### รับสินค้าทั้งหมด
```
GET /products
GET /products?category_id=<id>
GET /products?search=laptop
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "count": 9,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "product_name": "Dell Laptop",
      "barcode": "DELL12345",
      "category_id": { "_id": "...", "category_name": "อิเล็กทรอนิกส์" },
      "cost_price": 30000,
      "selling_price": 45000,
      "stock_quantity": 10,
      "unit": "ชิ้น",
      "createdAt": "2024-02-14T10:00:00.000Z"
    }
  ]
}
```

### รับสินค้าตาม ID
```
GET /products/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": { ... product object ... }
}
```

### รับสินค้าตามบาร์โค้ด
```
GET /products/barcode/:barcode
Authorization: Bearer <token>

ตัวอย่าง:
GET /products/barcode/DELL12345

Response (200):
{
  "success": true,
  "data": { ... product object ... }
}
```

### อัปเดตสินค้า (เฉพาะผู้ดูแลระบบ)
```
PUT /products/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_name": "Dell Laptop G15",
  "selling_price": 48000,
  "unit": "ชิ้น"
}

Response (200):
{
  "success": true,
  "message": "อัปเดตสินค้าสำเร็จ",
  "data": { ... updated product ... }
}
```

### ลบสินค้า (เฉพาะผู้ดูแลระบบ)
```
DELETE /products/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "ลบสินค้าสำเร็จ"
}
```

---

## 🏷️ API Endpoints หมวดหมู่

### สร้างหมวดหมู่ (เฉพาะผู้ดูแลระบบ)
```
POST /categories
Authorization: Bearer <token>

{
  "category_name": "อิเล็กทรอนิกส์",
  "description": "อุปกรณ์อิเล็กทรอนิกส์"
}
```

### รับหมวดหมู่ทั้งหมด
```
GET /categories
Authorization: Bearer <token>
```

### อัปเดตหมวดหมู่ (เฉพาะผู้ดูแลระบบ)
```
PUT /categories/:id
Authorization: Bearer <token>

{
  "category_name": "อิเล็กทรอนิกส์ดิจิทัล",
  "description": "คำอธิบายที่อัปเดต"
}
```

### ลบหมวดหมู่ (เฉพาะผู้ดูแลระบบ)
```
DELETE /categories/:id
Authorization: Bearer <token>
```

---

## 🏭 API Endpoints ผู้จัดจำหน่าย

### สร้างผู้จัดจำหน่าย (เฉพาะผู้ดูแลระบบ)
```
POST /suppliers
Authorization: Bearer <token>

{
  "supplier_name": "Tech Supplies Co.",
  "phone": "+66812345678",
  "address": "123 Tech Street, Bangkok"
}
```

### รับผู้จัดจำหน่ายทั้งหมด
```
GET /suppliers
Authorization: Bearer <token>
```

### อัปเดตผู้จัดจำหน่าย (เฉพาะผู้ดูแลระบบ)
```
PUT /suppliers/:id
Authorization: Bearer <token>
```

### ลบผู้จัดจำหน่าย (เฉพาะผู้ดูแลระบบ)
```
DELETE /suppliers/:id
Authorization: Bearer <token>
```

---

## 📥 API Endpoints ซื้อ (รับสินค้า)

### สร้างการซื้อ (เฉพาะผู้ดูแลระบบ)
```
POST /purchases
Authorization: Bearer <token>

{
  "supplier_id": "507f1f77bcf86cd799439011",
  "items": [
    {
      "product_id": "507f1f77bcf86cd799439012",
      "quantity": 10,
      "cost_price": 30000
    },
    {
      "product_id": "507f1f77bcf86cd799439013",
      "quantity": 5,
      "cost_price": 1500
    }
  ]
}

Response (201):
{
  "success": true,
  "message": "สร้างการซื้อสำเร็จ",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "supplier_id": { ... supplier ... },
    "total_cost": 307500,
    "created_by": "507f1f77bcf86cd799439011",
    "purchase_status": "completed",
    "items": [
      {
        "product_id": { ... product ... },
        "quantity": 10,
        "cost_price": 30000
      }
    ],
    "createdAt": "2024-02-14T10:00:00.000Z"
  }
}
```

### รับการซื้อทั้งหมด
```
GET /purchases
Authorization: Bearer <token>
```

### รับรายละเอียดการซื้อ
```
GET /purchases/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "purchase": { ... purchase object ... },
    "items": [ ... purchase items ... ]
  }
}
```

---

## 💰 API Endpoints ขาย

### สร้างการขาย (ธุรกรรมที่สมบูรณ์)
```
POST /sales
Authorization: Bearer <token>

{
  "items": [
    {
      "product_id": "507f1f77bcf86cd799439012",
      "quantity": 2,
      "price": 45000
    }
  ],
  "payment_method": "cash"  // cash, card, bank_transfer, cheque
}

Response (201):
{
  "success": true,
  "message": "ทำการขายสำเร็จ",
  "data": {
    "_id": "507f1f77bcf86cd799439015",
    "total_amount": 90000,
    "payment_method": "cash",
    "created_by": "507f1f77bcf86cd799439011",
    "sale_status": "completed",
    "items": [
      {
        "product_id": { ... },
        "quantity": 2,
        "price": 45000
      }
    ],
    "createdAt": "2024-02-14T10:00:00.000Z"
  }
}
```

### รับการขายทั้งหมด
```
GET /sales
GET /sales?startDate=2024-02-01&endDate=2024-02-28
Authorization: Bearer <token>
```

### รับรายละเอียดการขาย
```
GET /sales/:id
Authorization: Bearer <token>
```

---

## 📊 API Endpoints รายงาน

### รายงานยอดขายรายวัน
```
GET /reports/daily-sales
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "date": "2024-02-14",
    "totalSales": 5,
    "totalAmount": 450000,
    "totalItems": 12,
    "sales": [ ... sales array ... ]
  }
}
```

### รายงานยอดขายรายเดือน
```
GET /reports/monthly-sales?month=2&year=2024
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "month": 2,
    "year": 2024,
    "totalSales": 45,
    "totalAmount": 4500000,
    "totalItems": 250
  }
}
```

### สรุปกำไร
```
GET /reports/profit-summary
GET /reports/profit-summary?startDate=2024-02-01&endDate=2024-02-28
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "period": {
      "from": "ทั้งหมด",
      "to": "ทั้งหมด"
    },
    "totalRevenue": 4500000,
    "totalCost": 2500000,
    "profit": 2000000,
    "profitMargin": "44.44%",
    "totalTransactions": 45
  }
}
```

### รายงานคลังสินค้า
```
GET /reports/inventory
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "totalProducts": 9,
    "totalValue": 750000,
    "lowStockProducts": [
      {
        "id": "507f1f77bcf86cd799439012",
        "name": "Dell Laptop",
        "barcode": "DELL12345",
        "stock": 2
      }
    ]
  }
}
```

---

## 🔍 การตอบสนองการอธิบาย

### 400 - ข้อมูลไม่ถูกต้อง
```json
{
  "success": false,
  "message": "โปรดระบุฟิลด์ที่จำเป็นทั้งหมด"
}
```

### 401 - ไม่ได้รับการตรวจสอบสิทธิ์
```json
{
  "success": false,
  "message": "ไม่ได้รับอนุญาตให้เข้าถึง route นี้"
}
```

### 403 - ห้ามเข้า
```json
{
  "success": false,
  "message": "บทบาทผู้ใช้ไม่ได้รับอนุญาตให้เข้าถึง route นี้"
}
```

### 404 - ไม่พบ
```json
{
  "success": false,
  "message": "ไม่พบสินค้า"
}
```

### 500 - ข้อผิดพลาดเซิร์ฟเวอร์
```json
{
  "success": false,
  "message": "ข้อผิดพลาดเซิร์ฟเวอร์"
}
```

---

## 📝 พารามิเตอร์ query ทั่วไป

### ค้นหาสินค้า
```
GET /products?search=laptop
GET /products?search=DELL123
```

### ฟิลเตอร์ตามหมวดหมู่
```
GET /products?category_id=507f1f77bcf86cd799439011
```

### ฟิลเตอร์การขายตามช่วงวันที่
```
GET /sales?startDate=2024-02-01&endDate=2024-02-28
```

### รายงานรายเดือน
```
GET /reports/monthly-sales?month=2&year=2024
```

---

## 🔐 ตัวอย่างส่วนหัว Authorization

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjUwN2YxZjc3YmNmODZjZDc5OTQzOTAxMSIsImlhdCI6MTcwNzkyNDgwMCwiZXhwIjoxNzA4NTI5NjAwfQ.1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o
```

---

## 🧪 ทะสอบการใช้ curl

### เข้าสู่ระบบ
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'
```

### รับสินค้า
```bash
curl -X GET http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### สร้างการขาย
```bash
curl -X POST http://localhost:5000/api/sales \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"product_id":"...", "quantity":2, "price":45000}],
    "payment_method": "cash"
  }'
```

---

## 📚 ตัวอย่าง Request/Response

### ตัวอย่างขั้นตอนการทำงานที่สมบูรณ์

1. **เข้าสู่ระบบเพื่อให้ได้โทเค็น:**
```bash
POST /auth/login
→ รับ: token
```

2. **รับสินค้าทั้งหมด:**
```bash
GET /products
Authorization: Bearer <token>
→ รับ: รายชื่อสินค้าพร้อม IDs
```

3. **สร้างการขาย:**
```bash
POST /sales
Authorization: Bearer <token>
Body: items พร้อม product IDs และ quantities
→ สินค้าคงคลังลดลงโดยอัตโนมัติ
```

4. **ดูรายงาน:**
```bash
GET /reports/daily-sales
Authorization: Bearer <token>
→ ดูยอดขายรวมวันนี้
```

---

**อัปเดตครั้งล่าสุด:** 14 กุมภาพันธ์ 2026
**เวอร์ชัน API:** 1.0
**สถานะ:** ใช้งาน
