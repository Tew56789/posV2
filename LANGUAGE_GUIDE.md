# Multi-Language Support Guide

## 🌐 ภาพรวม

ระบบ POS รองรับหลายภาษาด้วย i18n (Internationalization) ตอนนี้ระบบสนับสนุน **English (EN)** และ **Thai (ไทย)**

---

## 📁 โครงสร้างไฟล์

```
frontend/src/
├── i18n.js                    # การตั้งค่า i18n
├── locales/
│   ├── en.json               # ข้อความภาษาอังกฤษ
│   └── th.json               # ข้อความภาษาไทย
└── components/
    └── LanguageSwitcher.jsx  # ปุ่มเปลี่ยนภาษา
```

---

## 🔧 วิธีใช้ในส่วนประกอบ

### ใช้ Translations ใน JSX

```jsx
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t('navigation.sales')}</h1>
      <button>{t('common.save')}</button>
    </div>
  );
};
```

### เพิ่มปุ่มเปลี่ยนภาษา

```jsx
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function MyPage() {
  return (
    <div>
      <LanguageSwitcher />
      {/* เนื้อหาของคุณ */}
    </div>
  );
}
```

---

## 📝 โครงสร้างคีย์ Translations

```json
{
  "navigation": {
    "sales": "Sales / การขาย",
    "stockIn": "Stock In / รับสินค้า",
    "products": "Products / สินค้า",
    "reports": "Reports / รายงาน",
    "logout": "Logout / ออกจากระบบ"
  },
  "common": {
    "welcome": "Welcome / ยินดีต้อนรับ",
    "language": "Language / ภาษา",
    "loading": "Loading... / กำลังโหลด...",
    "error": "Error / เกิดข้อผิดพลาด",
    "success": "Success / สำเร็จ",
    "save": "Save / บันทึก",
    "delete": "Delete / ลบ",
    "edit": "Edit / แก้ไข",
    "add": "Add / เพิ่ม",
    "search": "Search / ค้นหา"
  }
}
```

---

## 🆕 วิธีเพิ่มภาษาใหม่

### ขั้นตอน 1: สร้างไฟล์ภาษา

สร้างไฟล์ `frontend/src/locales/[lang-code].json`:

```json
{
  "navigation": { ... },
  "common": { ... },
  "login": { ... }
}
```

ตัวอย่าง: `frontend/src/locales/de.json` สำหรับภาษาเยอรมัน

### ขั้นตอน 2: อัปเดตการตั้งค่า i18n

แก้ไข `frontend/src/i18n.js`:

```javascript
import en from './locales/en.json';
import th from './locales/th.json';
import de from './locales/de.json';  // เพิ่มบรรทัดนี้

const resources = {
  en: { translation: en },
  th: { translation: th },
  de: { translation: de },  // เพิ่มบรรทัดนี้
};
```

### ขั้นตอน 3: อัปเดตปุ่มเปลี่ยนภาษา (ไม่บังคับ)

แก้ไข `frontend/src/components/LanguageSwitcher.jsx` เพื่อเพิ่มปุ่มภาษาใหม่:

```jsx
<button onClick={() => changeLanguage('de')}>DE</button>
```

---

## 💾 การเก็บรักษาภาษา

ภาษาที่เลือกจะถูกบันทึกไว้ใน `localStorage` โดยอัตโนมัติ เมื่อผู้ใช้กลับมาเยี่ยมชม เขาจะได้ภาษาที่เลือกไว้ก่อนหน้านี้ (auto-restore)

```javascript
// จะเกิดขึ้นโดยอัตโนมัติ:
i18n.on('languageChanged', (lng) => {
  localStorage.setItem('language', lng);
});

// เมื่อแอปเริ่มต้น:
lng: localStorage.getItem('language') || 'en'
```

---

## 📖 วิธีเพิ่มการแปลให้กับคีย์ที่มีอยู่

### คีย์ที่รองรับในปัจจุบัน:

- **navigation** - ป้ายกำกับเมนู (Navigation labels)
- **common** - องค์ประกอบ UI ทั่วไป (Common UI elements)
- **login** - ข้อความหน้า Login
- **dashboard** - ป้ายกำกับ Dashboard
- **sales** - ข้อความหน้า Sales
- **stockIn** - ข้อความหน้า Stock In
- **products** - ข้อความหน้า Products
- **reports** - ข้อความหน้า Reports

### วิธีเพิ่มคีย์ใหม่:

1. เพิ่มไปยัง `en.json` และ `th.json`:

```json
{
  "myNewSection": {
    "myKey": "English text / ข้อความภาษาไทย"
  }
}
```

2. ใช้ในส่วนประกอบ:

```jsx
const { t } = useTranslation();
t('myNewSection.myKey')
```

---

## 🎯 แนวทางปฏิบัติที่ดี

✅ **ควรทำ:**
- จัดระเบียบคีย์อย่างเป็นระบบตามส่วน
- ใช้ชื่อคีย์ที่มีความหมาย
- ให้มีการแปลทั้งหมดสำหรับแต่ละภาษา
- ใช้ String constants สำหรับคีย์ที่ซ้ำกัน

❌ **ไม่ควรทำ:**
- ใช้ข้อความแบบ hard-coded ในส่วนประกอบ
- ใช้โครงสร้างคีย์ที่ต่างกันสำหรับภาษาอื่น
- ลืมแปลสำหรับภาษาที่รองรับทั้งหมด
- ใช้ชื่อคีย์ที่ไม่ชัดเจน

---

## 🧪 การทดสอบ

เพื่อทดสอบปุ่มเปลี่ยนภาษา:

1. เปิดหน้า Dashboard หรือหน้าอื่นๆ
2. ดูปุ่ม "EN" และ "ไทย" ที่มุมบนขวา
3. คลิกปุ่ม "ไทย" - หน้าจะแสดงภาษาไทย
4. คลิกปุ่ม "EN" - หน้าจะแสดงภาษาอังกฤษ
5. Refresh หน้า - ภาษาที่เลือกจะยังคงอยู่

---

## 📦 Dependencies

- `i18next` - กรอบ Internationalization
- `react-i18next` - binding ของ React สำหรับ i18next

---

## 🚀 การปรับปรุงในอนาคต

- 🔄 เพิ่มภาษาอื่นๆ (Japanese, Chinese, Spanish, etc.)
- 📱 ใช้ RTL (Right-to-Left) language support
- 💾 เพิ่มการแปลเพิ่มเติมในส่วน Error messages
- 🌍 Dynamic language loading from API
- 📊 Multi-language in Documents & Reports

---

**เวอร์ชัน:** 1.0.0  
**อัปเดตครั้งสุดท้าย:** 14 กุมภาพันธ์ 2026  
**สถานะ:** ✅ Active & Maintained
