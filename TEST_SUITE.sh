#!/usr/bin/env bash
# สคริปต์ทดสอบระบบ POS (Linux/macOS)

set -e

echo "========================================"
echo "  ระบบ POS - ชุดทดสอบอัตโนมัติ"
echo "========================================"

echo "[ทดสอบ 1] ตรวจสอบ Backend Health..."
if curl -s http://localhost:5000/api/health > /dev/null; then
  echo "ผ่าน: Backend พร้อมใช้งาน"
else
  echo "ไม่ผ่าน: Backend ไม่ตอบสนอง"
  echo "กรุณาเปิด backend ก่อนด้วย: cd backend && npm run dev"
  exit 1
fi

echo "[ทดสอบ 2] รัน backend test..."
(cd backend && npm test)

echo "ทดสอบเสร็จสิ้น"
