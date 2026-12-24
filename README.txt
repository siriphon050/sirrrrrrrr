# Student Space — UI/UX Prototype

เว็บไซต์ต้นแบบระบบประวัติส่วนตัวและจัดเก็บเอกสารนักศึกษา มี 3 หน้าจอหลัก: Login, Profile และ Files

## วิธีเปิดใช้งาน
1. แตกไฟล์ ZIP
2. เปิดโฟลเดอร์ด้วย Visual Studio Code
3. เปิด index.html ด้วย Live Server หรือเว็บเบราว์เซอร์

## หน้าแอดมิน (admin.html) เชื่อม Supabase แล้ว
1. Supabase > Authentication > Users > Add user (ใส่อีเมล รหัสผ่าน และเลือก Auto Confirm)
2. SQL Editor รันคำสั่งนี้ (เปลี่ยนอีเมล):
   insert into public.user_roles (user_id, role) select id, 'admin' from auth.users where email = 'admin@example.com';
3. เปิด admin.html แล้วเข้าสู่ระบบ

หมายเหตุ: ฐานข้อมูลสร้างไว้แล้ว ไม่ต้องรัน SQL เดิมซ้ำ หน้า index.html ยังเป็นหน้าตัวอย่าง

## ข้อจำกัดและความปลอดภัย
นี่เป็น Front-end prototype เท่านั้น การตรวจบัญชี Admin ทำใน JavaScript ฝั่ง browser จึงไม่ปลอดภัยและสามารถตรวจดู/แก้ไขได้จาก source code ห้ามนำบัญชีนี้ไปใช้จริง ห้ามใช้เก็บข้อมูลส่วนบุคคลจริง และห้าม deploy เป็นระบบ production จนกว่าจะย้ายการกำหนดสิทธิ์ไปควบคุมฝั่ง server/Supabase ด้วย Auth, RLS และ Storage Policies ที่ทดสอบแล้ว

การเพิ่ม/แก้ไข/ลบในต้นแบบยังไม่บันทึกถาวร เมื่อ refresh หน้าเว็บข้อมูลตัวอย่างจะกลับมาเหมือนเดิม

ดูคู่มือ คู่มือเชื่อมต่อ_Supabase.docx และ SQL supabase_schema.sql
