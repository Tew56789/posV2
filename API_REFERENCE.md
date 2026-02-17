# เอกสารอ้างอิง API (ฉบับย่อ)

Base URL: `http://localhost:5000/api`

## การยืนยันตัวตน
ส่ง Header:
`Authorization: Bearer <token>`

## กลุ่ม API หลัก
- `POST /auth/login` เข้าสู่ระบบ
- `GET /products` ดูสินค้า
- `POST /sales` บันทึกการขาย
- `POST /purchases` บันทึกรับสินค้าเข้า
- `GET /reports/*` ดูรายงาน
- `POST /inventory/adjustments` ปรับสต็อก
- `POST /inventory/transfers` โอนสต็อก

## รูปแบบ Error มาตรฐาน
```json
{
  "success": false,
  "code": "ERROR_CODE",
  "message": "รายละเอียดข้อผิดพลาด",
  "requestId": "uuid"
}
```

หมายเหตุ: รายละเอียด endpoint เพิ่มเติมให้ดูจากไฟล์ route/controller ใน `backend/src`
