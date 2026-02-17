# คู่มือติดตั้งระบบ POS

## เตรียมเครื่อง
- ติดตั้ง Node.js และ npm
- ติดตั้ง MongoDB หรือใช้ MongoDB Atlas

## ตั้งค่า Backend
1. ไปที่โฟลเดอร์ `backend`
2. คัดลอก `.env.example` เป็น `.env`
3. ตั้งค่าตัวแปรสำคัญ เช่น `MONGODB_URI`, `JWT_SECRET`
4. ติดตั้งแพ็กเกจและรันเซิร์ฟเวอร์

```bash
cd backend
npm install
npm run dev
```

## ตั้งค่า Frontend
```bash
cd frontend
npm install
npm start
```

## ตรวจสอบระบบ
- Backend health: `GET /api/health`
- รันเทสต์ backend: `cd backend && npm test`
- รันเทสต์ frontend: `cd frontend && npm test -- --watchAll=false`
