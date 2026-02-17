# POS System - ER Diagram (Entity Relationship Diagram)

## 📊 ER Diagram - ตัวแบบความสัมพันธ์ข้อมูล

```mermaid
erDiagram
    USERS ||--o{ SALES : creates
    USERS ||--o{ PURCHASES : creates
    USERS ||--o{ PRODUCTS : manages
    
    CATEGORIES ||--o{ PRODUCTS : contains
    SUPPLIERS ||--o{ PURCHASES : supplies
    
    PRODUCTS ||--o{ SALE_ITEMS : "sold in"
    PRODUCTS ||--o{ PURCHASE_ITEMS : "bought in"
    
    SALES ||--o{ SALE_ITEMS : contains
    PURCHASES ||--o{ PURCHASE_ITEMS : contains
    
    PRODUCTS }o--|| CATEGORIES : "belongs to"
    PURCHASE_ITEMS }o--|| PRODUCTS : references
    SALE_ITEMS }o--|| PRODUCTS : references

```

---

## 🗄️ โครงสร้างตารางรายละเอียด

### 1. USERS (ผู้ใช้)
```
┌─────────────────────────────────┐
│ USERS                           │
├─────────────────────────────────┤
│ _id (ObjectId, Primary Key)     │
│ name (String)                   │
│ username (String, Unique)       │
│ password (String, Hashed)       │
│ role (String: admin/staff)      │
│ isActive (Boolean)              │
│ createdAt (DateTime)            │
│ updatedAt (DateTime)            │
└─────────────────────────────────┘
```

**ความสัมพันธ์:**
- USERS → SALES (1:Many) - ผู้ใช้หนึ่งคนขายได้หลายรายการ
- USERS → PURCHASES (1:Many) - ผู้ใช้หนึ่งคนรับเข้าสินค้าได้หลายครั้ง

---

### 2. CATEGORIES (หมวดหมู่)
```
┌─────────────────────────────────┐
│ CATEGORIES                      │
├─────────────────────────────────┤
│ _id (ObjectId, Primary Key)     │
│ category_name (String)          │
│ description (String)            │
│ createdAt (DateTime)            │
│ updatedAt (DateTime)            │
└─────────────────────────────────┘
```

**ความสัมพันธ์:**
- CATEGORIES → PRODUCTS (1:Many) - หมวดหมู่หนึ่งประกอบด้วยสินค้าหลายชิ้น

---

### 3. PRODUCTS (สินค้า)
```
┌─────────────────────────────────────────┐
│ PRODUCTS                                │
├─────────────────────────────────────────┤
│ _id (ObjectId, Primary Key)             │
│ product_name (String)                   │
│ barcode (String, Unique)                │
│ category_id (ObjectId, FK→CATEGORIES)   │
│ cost_price (Number)                     │
│ selling_price (Number)                  │
│ stock_quantity (Number)                 │
│ unit (String: pcs/kg/litre)             │
│ createdAt (DateTime)                    │
│ updatedAt (DateTime)                    │
└─────────────────────────────────────────┘
```

**ความสัมพันธ์:**
- PRODUCTS → CATEGORIES (Many:1) - สินค้าหลายชิ้นอยู่ในหมวดหมู่เดียว
- PRODUCTS → SALE_ITEMS (1:Many) - สินค้าหนึ่งชิ้นขายได้หลายครั้ง
- PRODUCTS → PURCHASE_ITEMS (1:Many) - สินค้าหนึ่งชิ้นรับเข้าได้หลายครั้ง

---

### 4. SUPPLIERS (ผู้จัดจำหน่าย)
```
┌─────────────────────────────────┐
│ SUPPLIERS                       │
├─────────────────────────────────┤
│ _id (ObjectId, Primary Key)     │
│ supplier_name (String)          │
│ phone (String)                  │
│ address (String)                │
│ createdAt (DateTime)            │
│ updatedAt (DateTime)            │
└─────────────────────────────────┘
```

**ความสัมพันธ์:**
- SUPPLIERS → PURCHASES (1:Many) - ผู้จัดจำหน่ายหนึ่งรายส่งสินค้าได้หลายครั้ง

---

### 5. PURCHASES (ใบรับสินค้า)
```
┌─────────────────────────────────────┐
│ PURCHASES                           │
├─────────────────────────────────────┤
│ _id (ObjectId, Primary Key)         │
│ supplier_id (ObjectId, FK→SUPPLIERS)│
│ total_cost (Number)                 │
│ purchase_date (DateTime)            │
│ created_by (ObjectId, FK→USERS)     │
│ purchase_status (String)            │
│ createdAt (DateTime)                │
│ updatedAt (DateTime)                │
└─────────────────────────────────────┘
```

**ความสัมพันธ์:**
- PURCHASES → SUPPLIERS (Many:1) - ใบรับสินค้าหลายใบจากผู้จัดจำหน่ายเดียว
- PURCHASES → USERS (Many:1) - ใบรับสินค้าหลายใบสร้างโดยผู้ใช้คนเดียว
- PURCHASES → PURCHASE_ITEMS (1:Many) - ใบรับสินค้าหนึ่งใบประกอบด้วยรายการหลายชิ้น

---

### 6. PURCHASE_ITEMS (รายการรับสินค้า)
```
┌──────────────────────────────────────┐
│ PURCHASE_ITEMS                       │
├──────────────────────────────────────┤
│ _id (ObjectId, Primary Key)          │
│ purchase_id (ObjectId, FK→PURCHASES) │
│ product_id (ObjectId, FK→PRODUCTS)   │
│ quantity (Number)                    │
│ cost_price (Number)                  │
│ createdAt (DateTime)                 │
│ updatedAt (DateTime)                 │
└──────────────────────────────────────┘
```

**ความสัมพันธ์:**
- PURCHASE_ITEMS → PURCHASES (Many:1) - รายการรับสินค้าหลายชิ้นในใบรับเดียว
- PURCHASE_ITEMS → PRODUCTS (Many:1) - รายการรับสินค้าหลายชิ้นของสินค้าเดียว

---

### 7. SALES (ใบขาย)
```
┌──────────────────────────────────────┐
│ SALES                                │
├──────────────────────────────────────┤
│ _id (ObjectId, Primary Key)          │
│ total_amount (Number)                │
│ payment_method (String: cash/card)   │
│ created_by (ObjectId, FK→USERS)      │
│ sale_status (String)                 │
│ createdAt (DateTime)                 │
│ updatedAt (DateTime)                 │
└──────────────────────────────────────┘
```

**ความสัมพันธ์:**
- SALES → USERS (Many:1) - ใบขายหลายใบสร้างโดยผู้ใช้คนเดียว
- SALES → SALE_ITEMS (1:Many) - ใบขายหนึ่งใบประกอบด้วยรายการหลายชิ้น

---

### 8. SALE_ITEMS (รายการขาย)
```
┌────────────────────────────────────┐
│ SALE_ITEMS                         │
├────────────────────────────────────┤
│ _id (ObjectId, Primary Key)        │
│ sale_id (ObjectId, FK→SALES)       │
│ product_id (ObjectId, FK→PRODUCTS) │
│ quantity (Number)                  │
│ price (Number)                     │
│ createdAt (DateTime)               │
│ updatedAt (DateTime)               │
└────────────────────────────────────┘
```

**ความสัมพันธ์:**
- SALE_ITEMS → SALES (Many:1) - รายการขายหลายชิ้นในใบขายเดียว
- SALE_ITEMS → PRODUCTS (Many:1) - รายการขายหลายชิ้นของสินค้าเดียว

---

## 🔗 ความสัมพันธ์โดยรวม

### ความสัมพันธ์แบบ One-to-Many (1:Many)
```
USERS (1) ──→ (Many) SALES
USERS (1) ──→ (Many) PURCHASES
CATEGORIES (1) ──→ (Many) PRODUCTS
SUPPLIERS (1) ──→ (Many) PURCHASES
SALES (1) ──→ (Many) SALE_ITEMS
PURCHASES (1) ──→ (Many) PURCHASE_ITEMS
PRODUCTS (1) ──→ (Many) SALE_ITEMS
PRODUCTS (1) ──→ (Many) PURCHASE_ITEMS
```

### ความสัมพันธ์แบบ Many-to-Many (ผ่าน Junction Table)
```
PRODUCTS ←(SALE_ITEMS)→ SALES
PRODUCTS ←(PURCHASE_ITEMS)→ PURCHASES
```

---

## 📈 ลำดับการไหลเวียนข้อมูล

### กระบวนการขาย (Sales Process)
```
1. User logs in → USERS table
2. User searches Product → PRODUCTS table
3. Add to Cart + Select Payment
4. Create Sale → SALES table
5. Create Sale Items → SALE_ITEMS table (for each item)
6. Update Stock → PRODUCTS table (stock_quantity --)
7. Sale Complete
```

### กระบวนการรับสินค้า (Purchase Process)
```
1. User selects Supplier → SUPPLIERS table
2. User selects Products → PRODUCTS table
3. Set Quantity + Cost Price
4. Create Purchase → PURCHASES table
5. Create Purchase Items → PURCHASE_ITEMS table (for each item)
6. Update Stock → PRODUCTS table (stock_quantity ++)
7. Purchase Complete
```

---

## 🔍 Indexing Strategy

```javascript
// ตัวอักษรต่อไปนี้ต้องมี Index เพื่อค้นหาเร็ว

USERS:
- username (Unique Index)
- role (Regular Index)

PRODUCTS:
- barcode (Unique Index)
- category_id (Foreign Key Index)

SALES:
- created_by (Foreign Key Index)
- createdAt (Date Index for Reports)

PURCHASES:
- supplier_id (Foreign Key Index)
- created_by (Foreign Key Index)
- createdAt (Date Index)

SALE_ITEMS:
- sale_id (Foreign Key Index)
- product_id (Foreign Key Index)

PURCHASE_ITEMS:
- purchase_id (Foreign Key Index)
- product_id (Foreign Key Index)
```

---

## 📐 Data Flow Summary

**Total Tables:** 8  
**Total Relationships:** 12  
**Primary Keys:** 8 (ObjectId)  
**Foreign Keys:** 13  
**Unique Keys:** 2 (username, barcode)  

---

**สร้างและอัปเดต:** 14 กุมภาพันธ์ 2026  
**ER Diagram Version:** 1.0  
**Database Compatibility:** MongoDB (Mongoose)
