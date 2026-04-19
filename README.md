# Simple CRUD API

API สำหรับจัดการข้อมูล Items ด้วย Node.js + Express + SQLite

## เริ่มต้นใช้งาน

```bash
npm install       # ติดตั้ง dependencies
npm run dev       # รันแบบ development (auto-restart)
npm start         # รันแบบ production
```

Server จะรันที่ **http://localhost:3000**

---

## API Endpoints

| Method   | Endpoint          | คำอธิบาย              |
| -------- | ----------------- | --------------------- |
| `GET`    | `/api/items`      | ดึงข้อมูลทั้งหมด     |
| `GET`    | `/api/items/:id`  | ดึงข้อมูลตาม ID      |
| `POST`   | `/api/items`      | สร้างข้อมูลใหม่      |
| `PUT`    | `/api/items/:id`  | แก้ไขข้อมูลตาม ID    |
| `DELETE` | `/api/items/:id`  | ลบข้อมูลตาม ID       |

---

## Step-by-Step วิธีใช้งาน

### ขั้นตอนที่ 1 — GET ดึงข้อมูลทั้งหมด

ดึง Items ทุกรายการในฐานข้อมูล (ถ้ายังไม่มีข้อมูลจะได้ `[]`)

```bash
curl http://localhost:3000/api/items
```

**Response:**

```json
[]
```

---

### ขั้นตอนที่ 2 — POST สร้างข้อมูลใหม่

ส่ง JSON body เพื่อสร้าง Item ใหม่ ต้องมี `name` และ `price` เป็นอย่างน้อย

```bash
curl -X POST http://localhost:3000/api/items ^
  -H "Content-Type: application/json" ^
  -d "{\"name\": \"Widget\", \"description\": \"A test widget\", \"price\": 9.99}"
```

**Request Body:**

| Field         | Type   | จำเป็น | หมายเหตุ            |
| ------------- | ------ | ------ | -------------------- |
| `name`        | string | ✅     | ห้ามว่าง             |
| `description` | string | ❌     | ไม่บังคับ            |
| `price`       | number | ✅     | ต้อง >= 0            |

**Response (201 Created):**

```json
{
  "id": 1,
  "name": "Widget",
  "description": "A test widget",
  "price": 9.99,
  "created_at": "2026-04-19 12:00:00",
  "updated_at": "2026-04-19 12:00:00"
}
```

**ถ้าข้อมูลไม่ถูกต้อง (400 Bad Request):**

```bash
curl -X POST http://localhost:3000/api/items ^
  -H "Content-Type: application/json" ^
  -d "{\"price\": 5.00}"
```

```json
{
  "errors": [
    { "msg": "Name is required", "path": "name", "location": "body" }
  ]
}
```

---

### ขั้นตอนที่ 3 — POST สร้างข้อมูลเพิ่ม

สร้าง Item ที่สอง เพื่อให้มีข้อมูลหลายรายการ

```bash
curl -X POST http://localhost:3000/api/items ^
  -H "Content-Type: application/json" ^
  -d "{\"name\": \"Gadget\", \"description\": \"A cool gadget\", \"price\": 24.50}"
```

**Response (201 Created):**

```json
{
  "id": 2,
  "name": "Gadget",
  "description": "A cool gadget",
  "price": 24.5,
  "created_at": "2026-04-19 12:01:00",
  "updated_at": "2026-04-19 12:01:00"
}
```

---

### ขั้นตอนที่ 4 — GET ดึงข้อมูลทั้งหมดอีกครั้ง

ตอนนี้จะเห็น Items 2 รายการ

```bash
curl http://localhost:3000/api/items
```

**Response (200 OK):**

```json
[
  {
    "id": 2,
    "name": "Gadget",
    "description": "A cool gadget",
    "price": 24.5,
    "created_at": "2026-04-19 12:01:00",
    "updated_at": "2026-04-19 12:01:00"
  },
  {
    "id": 1,
    "name": "Widget",
    "description": "A test widget",
    "price": 9.99,
    "created_at": "2026-04-19 12:00:00",
    "updated_at": "2026-04-19 12:00:00"
  }
]
```

> **หมายเหตุ:** เรียงจากใหม่ไปเก่า (ORDER BY created_at DESC)

---

### ขั้นตอนที่ 5 — GET ดึงข้อมูลตาม ID

ดึง Item เดียวโดยระบุ ID ใน URL

```bash
curl http://localhost:3000/api/items/1
```

**Response (200 OK):**

```json
{
  "id": 1,
  "name": "Widget",
  "description": "A test widget",
  "price": 9.99,
  "created_at": "2026-04-19 12:00:00",
  "updated_at": "2026-04-19 12:00:00"
}
```

**ถ้าไม่พบ ID (404 Not Found):**

```bash
curl http://localhost:3000/api/items/999
```

```json
{
  "error": "Item not found"
}
```

---

### ขั้นตอนที่ 6 — PUT แก้ไขข้อมูล

อัปเดต Item ID 1 โดยส่ง body ครบทุก field

```bash
curl -X PUT http://localhost:3000/api/items/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"name\": \"Super Widget\", \"description\": \"An upgraded widget\", \"price\": 19.99}"
```

**Response (200 OK):**

```json
{
  "id": 1,
  "name": "Super Widget",
  "description": "An upgraded widget",
  "price": 19.99,
  "created_at": "2026-04-19 12:00:00",
  "updated_at": "2026-04-19 12:05:00"
}
```

> **สังเกต:** `updated_at` เปลี่ยน แต่ `created_at` ยังเดิม

---

### ขั้นตอนที่ 7 — DELETE ลบข้อมูล

ลบ Item ID 2 ออกจากฐานข้อมูล

```bash
curl -X DELETE http://localhost:3000/api/items/2
```

**Response (200 OK):**

```json
{
  "message": "Item deleted successfully"
}
```

**ถ้าไม่พบ ID (404 Not Found):**

```bash
curl -X DELETE http://localhost:3000/api/items/999
```

```json
{
  "error": "Item not found"
}
```

---

### ขั้นตอนที่ 8 — GET ตรวจสอบผลลัพธ์สุดท้าย

ดึงข้อมูลทั้งหมดเพื่อยืนยันว่าเหลือ 1 รายการ

```bash
curl http://localhost:3000/api/items
```

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "name": "Super Widget",
    "description": "An upgraded widget",
    "price": 19.99,
    "created_at": "2026-04-19 12:00:00",
    "updated_at": "2026-04-19 12:05:00"
  }
]
```

---

## สรุป HTTP Status Codes

| Code  | ความหมาย                           | ใช้เมื่อไหร่                    |
| ----- | ---------------------------------- | ------------------------------- |
| `200` | OK                                 | GET / PUT / DELETE สำเร็จ       |
| `201` | Created                            | POST สร้างข้อมูลสำเร็จ         |
| `400` | Bad Request                        | ข้อมูลไม่ผ่าน validation       |
| `404` | Not Found                          | ไม่พบ ID หรือ endpoint ที่ขอ   |
| `500` | Internal Server Error              | เกิด error ภายใน server        |

## โครงสร้างโปรเจค

```
simpleCRUD/
├── server.js               # Entry point — เริ่มต้น server
├── app.js                  # ตั้งค่า Express middleware + routes
├── config/
│   └── database.js         # เชื่อมต่อ SQLite + สร้างตาราง
├── models/
│   └── itemModel.js        # SQL queries (getAll, getById, create, update, remove)
├── controllers/
│   └── apiController.js    # จัดการ request/response
├── middleware/
│   └── validation.js       # ตรวจสอบข้อมูล input
├── routes/
│   └── api.js              # กำหนด API endpoints
├── views/                  # EJS templates (จะเพิ่มภายหลัง)
├── public/css/             # Static files
└── data/
    └── database.sqlite     # ไฟล์ฐานข้อมูล (auto-created)
```
