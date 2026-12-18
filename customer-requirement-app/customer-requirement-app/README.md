# NangRong Digital Studio – ระบบเก็บข้อมูลความต้องการลูกค้า

เว็บรับความต้องการลูกค้า (HTML + CSS + JavaScript ล้วน) เก็บข้อมูลใน Supabase และเผยแพร่ด้วย GitHub Pages

## โครงสร้างโฟลเดอร์

```
index.html            หน้าแบบฟอร์มลูกค้า
admin.html            หน้าเจ้าหน้าที่ (ล็อกอิน, ดู/แก้/ลบ, ค้นหา/กรอง)
css/style.css
js/supabase-client.js ตั้งค่า Supabase + ค่าคงที่ที่ใช้ร่วมกัน
js/app.js             ตรรกะหน้าฟอร์ม (Create)
js/admin.js           ตรรกะหน้า Admin (Read / Update / Delete)
sql/schema.sql        สร้างตาราง + RLS
```

## ตั้งค่า Supabase

1. สร้างโปรเจกต์ที่ https://supabase.com
2. ไปที่ **SQL Editor** คัดลอกเนื้อหา `sql/schema.sql` ทั้งไฟล์ไปรัน
3. ไปที่ **Authentication > Users > Add user** สร้างบัญชีเจ้าหน้าที่ (อีเมล + รหัสผ่าน) และติ๊ก *Auto Confirm User*
   (แนะนำให้ปิดการสมัครเองที่ Authentication > Sign In / Providers > ปิด *Allow new users to sign up*)
4. ไปที่ **Project Settings > API** คัดลอก **Project URL** และ **anon public key**
5. เปิด `js/supabase-client.js` แล้ววางค่าลงใน `SUPABASE_URL` และ `SUPABASE_ANON_KEY`

## ทดสอบบน VS Code

1. ติดตั้งส่วนขยาย **Live Server**
2. คลิกขวาที่ `index.html` > *Open with Live Server*
3. กรอกฟอร์ม แล้วเปิด `admin.html` ล็อกอินด้วยบัญชีเจ้าหน้าที่ เพื่อดู เปลี่ยนสถานะ เพิ่มโน้ต และลบรายการ

## เผยแพร่บน GitHub Pages

1. สร้าง Repository ใหม่บน GitHub แล้วอัปโหลดทุกไฟล์ในโฟลเดอร์นี้ (ให้ `index.html` อยู่ที่ราก)
2. **Settings > Pages > Build and deployment** เลือก *Deploy from a branch* > branch `main` โฟลเดอร์ `/ (root)` > Save
3. รอสักครู่ จะได้ลิงก์ `https://<ชื่อผู้ใช้>.github.io/<ชื่อ-repo>/`
4. ไปที่ Supabase **Authentication > URL Configuration** ใส่ลิงก์ข้างบนใน *Site URL*

หมายเหตุ: ทุก path ในโปรเจกต์เป็น relative (`css/...`, `js/...`) จึงทำงานได้ทั้งใน Live Server และใน sub-path ของ GitHub Pages
Supabase เปิด CORS ให้เรียกจากเบราว์เซอร์อยู่แล้ว ไม่ต้องตั้งค่าเพิ่ม

## ความปลอดภัยเบื้องต้น

- ใช้เฉพาะ **anon public key** ในโค้ดฝั่งหน้าเว็บ ห้ามใส่ `service_role` key
- anon key มองเห็นได้ในโค้ด ความปลอดภัยจึงมาจาก RLS:
  - `anon` (ลูกค้า): **เพิ่มข้อมูลได้อย่างเดียว** และต้องเป็นสถานะ `pending`
  - `authenticated` (เจ้าหน้าที่ที่ล็อกอิน): อ่าน แก้ไข ลบ
- ข้อมูลลูกค้าไม่สามารถอ่านได้จากภายนอกโดยไม่ล็อกอิน
- หน้า Admin แสดงข้อความด้วยการ escape HTML เพื่อกัน XSS จากข้อมูลที่ลูกค้ากรอก

## ฟีเจอร์ที่ทำแล้ว

- [x] ฟอร์มลูกค้า พร้อม validation (ช่องบังคับ, เบอร์โทรไทย, อีเมล) และสถานะกำลังบันทึก / สำเร็จ / ผิดพลาด
- [x] Create / Read (ใหม่ไปเก่า) / Update (สถานะ + โน้ตภายใน) / Delete (มี confirm)
- [x] สรุปจำนวนตามสถานะ, ค้นหา, กรองตามสถานะและประเภทงาน
- [x] โจทย์เสริม: ปุ่ม **คัดลอกสรุปคำขอ**
- [x] หน้า Admin อัปเดตอัตโนมัติด้วย Supabase Realtime
- [ ] โจทย์เสริมที่ยังไม่ได้ทำ: แจ้งเตือนอีเมล/Webhook และอัปโหลดไฟล์แนบ (Supabase Storage)
