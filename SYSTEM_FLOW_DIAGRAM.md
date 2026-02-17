# POS System - Full System Flow Diagram

## 🔄 POS System Architecture & Flow Diagrams

---

## 1️⃣ Overall System Architecture

```mermaid
graph TB
    Client["💻 Client Browser<br/>React Application"]
    Frontend["🎨 Frontend Layer<br/>6 Pages + i18n"]
    API["🔌 API Gateway<br/>Express.js"]
    Auth["🔐 Authentication<br/>JWT Token"]
    DB["🗄️ Database<br/>MongoDB"]
    Cache["⚡ Cache Layer<br/>In-Memory"]
    
    Client -->|HTTP/HTTPS| Frontend
    Frontend -->|API Calls| API
    API -->|Verify Token| Auth
    Auth -->|Valid Token| API
    API -->|CRUD| DB
    DB -->|Query Result| API
    API -->|Response| Frontend
    Frontend -->|Display| Client
    
    style Client fill:#4CAF50
    style Frontend fill:#2196F3
    style API fill:#FF9800
    style Auth fill:#f44336
    style DB fill:#9C27B0
    style Cache fill:#FFC107
```

---

## 2️⃣ Authentication & Login Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser as "🌐 Browser"
    participant Frontend as "React App"
    participant API as "Express API"
    participant DB as "MongoDB"
    
    User->>Browser: เปิดแอปพลิเคชัน
    Browser->>Frontend: โหลดแอป
    Frontend->>Frontend: ตรวจสอบ LocalStorage<br/>สำหรับ JWT Token
    
    alt หากไม่มี Token
        User->>Frontend: กรอก Username & Password
        Frontend->>API: POST /auth/login<br/>{username, password}
        API->>DB: ค้นหา User
        
        alt User พบและ Password ถูก
            DB-->>API: User Document
            API->>API: สร้าง JWT Token
            API-->>Frontend: {token, user}
            Frontend->>Frontend: บันทึก Token ใน LocalStorage
            Frontend->>Browser: Redirect ไป Dashboard
        else Password ผิด
            API-->>Frontend: ❌ Authentication Failed
            Frontend-->>User: ❌ แสดงข้อความผิดพลาด
        end
    else มี Token ใน LocalStorage
        Frontend->>API: Verify Token
        API-->>Frontend: ✅ Token Valid
        Frontend->>Browser: Auto-redirect ไป Dashboard
    end
```

---

## 3️⃣ Sales Process Flow

```mermaid
graph TD
    A["📍 Start: ผู้ใช้เปิด Sales Page"] -->|1. Load Page| B["🔄 Fetch Products from DB"]
    B -->|2. Display List| C["🛒 Sales Interface"]
    
    C -->|3a. Scan/Search| D{"4. หา Product?"}
    
    D -->|YES| E["✅ Display Product Detail<br/>- Product Name<br/>- Barcode<br/>- Price<br/>- Stock"]
    D -->|NO| F["❌ Product Not Found"]
    F -->|Search Again| C
    
    E -->|5. Click Add to Cart| G["🛒 Add Item to Cart<br/>- quantity: 1<br/>- price: selling_price"]
    
    G -->|6. Edit Quantity?| H{"7. Confirm?"}
    H -->|NO| I["❌ Remove from Cart"]
    I -->|Continue Shopping| C
    H -->|YES| J["✅ Item Added to Cart"]
    
    J -->|8. Add More Items?| K{"9. Finished?"}
    K -->|NO| C
    K -->|YES| L["💳 Payment Step"]
    
    L -->|10. Select Payment| M["💰 Payment Method<br/>- Cash<br/>- Card<br/>- Mobile"]
    
    M -->|11. Process Payment| N{"12. Payment<br/>Approved?"}
    N -->|NO| O["❌ Payment Failed<br/>Return to Payment"]
    O -->|Retry| M
    
    N -->|YES| P["✅ Create Sale Record"]
    P -->|13. Save to DB| Q["📝 SALES Table<br/>- total_amount<br/>- payment_method<br/>- created_by<br/>- timestamp"]
    
    Q -->|14. Create Line Items| R["📋 SALE_ITEMS Table<br/>for each item:<br/>- product_id<br/>- quantity<br/>- price"]
    
    R -->|15. Update Stock| S["📦 Update PRODUCTS<br/>stock_quantity -= qty"]
    
    S -->|16. Success| T["🎉 Print Receipt<br/>& Display Confirmation"]
    
    T -->|17. Complete| U["End: Transaction Complete"]
    
    style A fill:#4CAF50
    style T fill:#4CAF50
    style U fill:#4CAF50
    style B fill:#2196F3
    style C fill:#2196F3
    style L fill:#FF9800
    style M fill:#FF9800
    style N fill:#FF9800
```

---

## 4️⃣ Inventory Stock-In Process Flow

```mermaid
graph TD
    A["📍 Start: ผู้ใช้เปิด Stock-In Page"] -->|1. Load Page| B["🔄 Load Suppliers<br/>from Database"]
    
    B -->|2. Select Supplier| C["✅ Supplier Selected"]
    
    C -->|3. Search Product| D["🔍 Search Products"]
    
    D -->|4. Select Product| E["📦 Product Selected<br/>- Name<br/>- Barcode<br/>- Current Stock<br/>- Cost Price"]
    
    E -->|5. Set Quantity| F["🔢 Enter Receiving Qty"]
    
    F -->|6. Confirm Qty| G["✅ Add to Stock-In List"]
    
    G -->|7. Item Added| H{"8. Add More<br/>Items?"}
    H -->|YES| D
    H -->|NO| I["📝 Review Purchase"]
    
    I -->|9. Review Details| J["📊 Purchase Summary<br/>- Supplier<br/>- Total Items<br/>- Total Cost<br/>- Timestamp"]
    
    J -->|10. Confirm Purchase| K{"11. Approve?"}
    K -->|NO Edit| E
    K -->|YES Submit| L["✅ Create Purchase Record"]
    
    L -->|12. Save to DB| M["💾 PURCHASES Table<br/>- supplier_id<br/>- total_cost<br/>- created_by<br/>- purchase_date"]
    
    M -->|13. Create Items| N["📋 PURCHASE_ITEMS Table<br/>for each item:<br/>- product_id<br/>- quantity<br/>- cost_price"]
    
    N -->|14. Update Stock| O["📦 Update PRODUCTS<br/>stock_quantity += qty"]
    
    O -->|15A. New Product?| P{"16. New or<br/>Existing?"}
    P -->|NEW| Q["➕ Create Product<br/>- product_name<br/>- barcode<br/>- category<br/>- cost/selling price"]
    
    P -->|EXISTING| R["🎉 Stock Updated"]
    Q -->|Add to DB| R
    
    R -->|17. Complete| S["✅ Confirm Display<br/>Updated Stock"]
    
    S -->|18. End| T["End: Stock-In Complete"]
    
    style A fill:#4CAF50
    style S fill:#4CAF50
    style T fill:#4CAF50
    style B fill:#2196F3
    style D fill:#2196F3
    style M fill:#9C27B0
    style Q fill:#FF5722
```

---

## 5️⃣ Product Management Process Flow

```mermaid
graph TD
    A["📍 Start: ผู้ใช้เปิด Products Page"] -->|1. Load Page| B["🔄 Fetch All Products"]
    
    B -->|2. Display List| C["📊 Product List View<br/>- Product Name<br/>- Barcode<br/>- Category<br/>- Price<br/>- Stock"]
    
    C -->|3a. Create| D{"4. Action Type?"}
    C -->|3b. Edit| D
    C -->|3c. Delete| D
    
    D -->|Create New| E["➕ Open Product Form"]
    D -->|Edit Product| F["✏️ Load Product Data"]
    D -->|Delete Product| G["🗑️ Confirm Delete"]
    
    E -->|5. Fill Form| H["📝 Product Form<br/>- Name<br/>- Barcode<br/>- Category<br/>- Cost Price<br/>- Selling Price<br/>- Unit"]
    
    F -->|5. Edit Form| H
    
    H -->|6. Validate| I{"7. Data Valid?"}
    I -->|NO| J["❌ Show Error"]
    J -->|Fix| H
    
    I -->|YES| K{"8. Save or<br/>Cancel?"}
    K -->|CANCEL| C
    
    K -->|SAVE| L["💾 Create/Update in DB"]
    L -->|POST/PUT| M["PRODUCTS Table<br/>- product_name<br/>- barcode<br/>- category_id<br/>- prices<br/>- stock"]
    
    G -->|9. One-Time Delete| N{"10. Confirm<br/>Delete?"}
    N -->|NO| C
    N -->|YES| O["🗑️ DELETE from DB"]
    O -->|Remove Record| M
    
    M -->|11. Success| P["✅ Show Success<br/>Notification"]
    P -->|12. Refresh List| Q["🔄 Reload Products"]
    
    Q -->|Back to| C
    
    C -->|13. Exit| R["End: Product Management"]
    
    style A fill:#4CAF50
    style P fill:#4CAF50
    style R fill:#4CAF50
    style C fill:#2196F3
    style E fill:#FF9800
    style F fill:#FF9800
    style G fill:#FF9800
```

---

## 6️⃣ Reports & Analytics Flow

```mermaid
graph TD
    A["📍 Start: ผู้ใช้เปิด Reports Page"] -->|1. Load| B["🔄 Fetch Sales Data"]
    
    B -->|2. Query Database| C["💾 SALES & SALE_ITEMS Tables"]
    
    C -->|3. Aggregate Data| D["📊 Data Processing<br/>- Group by Date<br/>- Sum by Product<br/>- Count Transactions"]
    
    D -->|4. Monthly Report| E["📈 Monthly Stats<br/>- Total Sales<br/>- Total Transactions<br/>- Revenue Chart"]
    
    D -->|5. Product Report| F["📊 Top Products<br/>- Best Sellers<br/>- Revenue by Product<br/>- Stock Levels"]
    
    D -->|6. Categories Report| G["🏪 Category Analysis<br/>- Sales by Category<br/>- Category Revenue<br/>- Category Trend"]
    
    E -->|7. Display| H["📺 Report Dashboard"]
    F -->|7. Display| H
    G -->|7. Display| H
    
    H -->|8. User Actions| I{"9. Action?"}
    
    I -->|View Detail| J["🔍 Show Detailed Data"]
    I -->|Filter| K["🔎 Filter by Date Range"]
    I -->|Export| L["💾 Export to Excel/PDF"]
    
    J -->|Show| H
    K -->|Re-Query| C
    L -->|Generate File| M["📄 Download Report"]
    
    M -->|10. Complete| N["✅ File Ready"]
    N -->|Download| O["💻 User's Device"]
    
    O -->|11. End| P["End: Report Generated"]
    
    style A fill:#4CAF50
    style H fill:#2196F3
    style L fill:#FF9800
    style N fill:#4CAF50
    style P fill:#4CAF50
```

---

## 7️⃣ API Request/Response Flow

```mermaid
sequenceDiagram
    participant Client as "🌐 React Client"
    participant API as "🔌 Express API"
    participant Auth as "🔐 JWT Auth"
    participant Ctrl as "🎮 Controller"
    participant DB as "🗄️ MongoDB"
    
    Client->>Client: 1. Prepare Request<br/>{method, url, body}
    Client->>Client: 2. Add JWT Token<br/>from LocalStorage
    
    Client->>API: 3. Send HTTP Request
    API->>Auth: 4. Verify JWT Token
    
    alt Token Valid
        Auth-->>API: ✅ Token Verified
        API->>Ctrl: 5. Call Controller
        
        Ctrl->>DB: 6. Execute Query<br/>CRUD Operation
        DB-->>Ctrl: 7. Return Data
        
        Ctrl->>Ctrl: 8. Process Data<br/>Format Response
        Ctrl-->>API: 9. Return Result
        
        API-->>Client: 10. Status 200 OK<br/>{data, message}
    else Token Invalid/Expired
        Auth-->>API: ❌ Token Invalid
        API-->>Client: 11. Status 401 Unauthorized<br/>{error}
        Client->>Client: 12. Redirect to Login
    end
    
    Client->>Client: 13. Update State<br/>with Response
    Client->>Client: 14. Re-render UI
```

---

## 8️⃣ User Session Management

```mermaid
stateDiagram-v2
    [*] --> LoggedOut: ผู้ใช้เปิดแอป
    
    LoggedOut --> LoggingIn: ผู้ใช้กรอก Credentials
    LoggingIn --> AuthCheck{JWT Token<br/>ใน LocalStorage?}
    
    AuthCheck -->|ไม่มี| LoginForm["แสดง Login Form"]
    LoginForm --> SubmitLogin["ส่ง Credentials ไป Server"]
    
    AuthCheck -->|มี| VerifyToken["ตรวจสอบ Token"]
    VerifyToken --> TokenValid{Token Valid?}
    
    TokenValid -->|ไม่| LoggedOut
    TokenValid -->|ใช่| Connected
    
    SubmitLogin --> VerifyCredentials{Credentials<br/>ถูก?}
    VerifyCredentials -->|ไม่| LoginFail["❌ แสดงข้อผิดพลาด"]
    LoginFail --> LoggingIn
    
    VerifyCredentials -->|ใช่| Connected["✅ Connected<br/>JWT ใน LocalStorage"]
    
    Connected --> Dashboard["📍 Dashboard"]
    Dashboard --> NavPage["ผู้ใช้นำทาง"]
    NavPage --> Dashboard
    NavPage --> Sales
    NavPage --> StockIn
    NavPage --> Products
    NavPage --> Reports
    
    Sales --> Dashboard
    StockIn --> Dashboard
    Products --> Dashboard
    Reports --> Dashboard
    
    Dashboard --> Logout["ผู้ใช้ Click Logout"]
    Logout --> ClearToken["ลบ Token จาก LocalStorage"]
    ClearToken --> LoggedOut
```

---

## 9️⃣ Multi-Language Flow

```mermaid
graph TD
    A["🌍 User Visits App"] -->|1. Load App| B["📍 i18n Initializing"]
    
    B -->|2. Check LocalStorage| C{"3. Language<br/>Stored?"}
    
    C -->|YES| D["🗂️ Load Saved Language<br/>from LocalStorage"]
    C -->|NO| E["🌐 Detect Browser Lang<br/>Default: EN"]
    
    D -->|4a. Language: EN| F["📖 Load en.json"]
    D -->|4b. Language: TH| G["📖 Load th.json"]
    E -->|4c. Default| F
    
    F -->|5. Parse JSON| H["🔑 Translation Keys<br/>- navigation<br/>- common<br/>- login<br/>- dashboard<br/>- etc"]
    
    G -->|5. Parse JSON| H
    
    H -->|6. Inject into Context| I["🎯 i18next Context<br/>useTranslation Hook"]
    
    I -->|7. Component Usage| J["📝 Components use t()<br/>Example:<br/>{t('navigation.dashboard')}"]
    
    J -->|8. Render Text| K["✅ Display in Selected Language"]
    
    K -->|9. User Click LanguageSwitcher| L["🔘 Toggle Language<br/>EN ↔ TH"]
    
    L -->|10. Change Lang| M["💾 Save to LocalStorage"]
    M -->|11. Update Context| I
    I -->|12. Re-render| K
    
    style A fill:#4CAF50
    style B fill:#2196F3
    style K fill:#4CAF50
    style L fill:#FF9800
```

---

## 🔟 Complete Data Flow - Transaction Example

```mermaid
graph LR
    A["👤 Owner<br/>John Smith"] -->|Login| B["🔑 Auth Check"]
    B -->|Token Valid| C["📊 Dashboard"]
    C -->|Click Sales| D["🛒 Sales Page"]
    
    D -->|Scan Item| E["📦 Apple - 50 THB"]
    E -->|Add Qty: 3| F["🛒 Cart: 150 THB"]
    
    F -->|Scan Item| G["📦 Banana - 30 THB"]
    G -->|Add Qty: 2| H["🛒 Cart: 210 THB"]
    
    H -->|Checkout| I["💳 Payment"]
    I -->|Cash 250 THB| J["✅ Payment Success"]
    
    J -->|Save Transaction| K["💾 SALES Record<br/>_id: 12345<br/>amount: 210"]
    K -->|Save Items| L["📋 SALE_ITEMS<br/>Item1: Apple×3<br/>Item2: Banana×2"]
    
    L -->|Update Stock| M["📦 PRODUCTS<br/>Apple: 97<br/>Banana: 98"]
    
    M -->|Print| N["🧾 Receipt"]
    N -->|Complete| O["✨ Transaction Done"]
    
    style A fill:#FFE082
    style O fill:#4CAF50
```

---

## 📱 Mobile-Responsive Flow

```mermaid
graph TD
    A["📱 Mobile Device"] -->|Full Screen| B["One-Page View"]
    A -->|Tablet| C["Side-by-Side View"]
    A -->|Desktop| D["Multi-Panel View"]
    
    B -->|Touch| E["Product Search"]
    B -->|Swipe| F["Navigate Pages"]
    B -->|Tap| G["Add to Cart"]
    
    C -->|Left Panel| H["Product List"]
    C -->|Right Panel| I["Cart Preview"]
    
    D -->|Left| H
    D -->|Middle| J["Detail View"]
    D -->|Right| I
    
    style A fill:#2196F3
    style B fill:#FFC107
    style C fill:#FF9800
    style D fill:#4CAF50
```

---

## ⚙️ Error Handling Flow

```mermaid
graph TD
    A["❌ Error Occurred"] -->|1. Catch Error| B{"2. Error Type?"}
    
    B -->|Network| C["🌐 Network Error"]
    B -->|Auth| D["🔐 Auth Error"]
    B -->|Data| E["📊 Data Error"]
    B -->|Server| F["🖥️ Server Error"]
    
    C -->|3. Show| G["❌ Network Disconnected<br/>Retry Button"]
    D -->|3. Show| H["❌ Session Expired<br/>Redirect to Login"]
    E -->|3. Show| I["❌ Invalid Data<br/>Fix Form"]
    F -->|3. Show| J["❌ Server Error<br/>Try Again Later"]
    
    G -->|4. User Action| K["🔄 Retry"]
    H -->|4. Redirect| L["🔐 Login Page"]
    I -->|4. Correct| M["✏️ Edit Form"]
    J -->|4. Retry| K
    
    K -->|Success| N["✅ Continue"]
    L -->|Login| N
    M -->|Submit| N
    
    style A fill:#f44336
    style N fill:#4CAF50
```

---

## 📊 Summary Matrix

| Flow | Duration | Users | Tables | API Calls |
|------|----------|-------|--------|-----------|
| **Login** | 1-2 sec | 1 | 1 (Users) | 1 |
| **Sales Transaction** | 2-5 min | 1 | 4 (Sales, Items, Products, Users) | 5-8 |
| **Stock-In** | 3-10 min | 1 | 5 (Purchases, Items, Products, Suppliers, Users) | 6-10 |
| **Product Management** | 1-3 min | 1 | 2 (Products, Categories) | 2-4 |
| **Reports** | 1-2 sec load | Many | 2 (Sales, Items) | 1-2 |
| **Language Switch** | <1 sec | Many | 0 (LocalStorage) | 0 |

---

**สร้างและอัปเดต:** 14 กุมภาพันธ์ 2026  
**System Flow Diagram Version:** 1.0  
**Last Updated:** Process Flows Complete  
**Language:** Thai (ไทย) & English (อังกฤษ)
