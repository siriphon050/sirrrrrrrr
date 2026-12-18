// ============================================================
// ตั้งค่าการเชื่อมต่อ Supabase
// Project Settings > API  -> คัดลอก "Project URL" และ "anon public" key
// ห้ามใส่ service_role key ในไฟล์นี้เด็ดขาด
// ============================================================
const SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co";
const SUPABASE_ANON_KEY = "YOUR-ANON-PUBLIC-KEY";

const SUPABASE_READY =
  !SUPABASE_URL.includes("YOUR-PROJECT-REF") &&
  !SUPABASE_ANON_KEY.includes("YOUR-ANON");

const sb = SUPABASE_READY
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const TABLE = "customer_requirements";

// ป้ายชื่อภาษาไทยที่ใช้ร่วมกันทั้งสองหน้า
const STATUS_LABEL = {
  pending: "รอตรวจสอบ",
  reviewing: "กำลังประเมินราคา",
  quoted: "เสนอราคาแล้ว",
  completed: "เสร็จสิ้น",
};
const STATUS_ORDER = ["pending", "reviewing", "quoted", "completed"];

const URGENCY_LABEL = {
  normal: "ปกติ",
  urgent: "ด่วน",
  asap: "ด่วนมาก",
};

const SERVICE_TYPES = [
  "เว็บไซต์องค์กร",
  "ระบบจองคิว/ขายของ",
  "แดชบอร์ดจัดการข้อมูล",
  "อื่นๆ",
];

const BUDGET_RANGES = [
  "ต่ำกว่า 10,000 บาท",
  "10,000 – 30,000 บาท",
  "30,000 – 100,000 บาท",
  "มากกว่า 100,000 บาท",
  "ยังไม่แน่ใจ",
];

const CONTACT_CHANNELS = ["โทรศัพท์", "Line ID", "อีเมล"];
