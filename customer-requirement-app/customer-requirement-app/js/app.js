// ============================================================
// หน้าลูกค้า: ตรวจสอบข้อมูล แล้วบันทึกลง Supabase (Create)
// ============================================================
const form = document.getElementById("requirement-form");
const statusBox = document.getElementById("form-status");
const submitBtn = document.getElementById("submit-btn");

function fillSelect(id, items) {
  const el = document.getElementById(id);
  items.forEach((text) => {
    const o = document.createElement("option");
    o.value = text;
    o.textContent = text;
    el.appendChild(o);
  });
}
fillSelect("service_type", SERVICE_TYPES);
fillSelect("budget_range", BUDGET_RANGES);
fillSelect("contact_channel", CONTACT_CHANNELS);

function setStatus(kind, message) {
  statusBox.className = "form-status " + kind;
  statusBox.textContent = message;
  statusBox.hidden = !message;
}

function setFieldError(name, message) {
  const field = form.elements[name];
  const slot = document.getElementById("err-" + name);
  if (slot) slot.textContent = message || "";
  if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validate(data) {
  const errors = {};
  const phone = data.phone.replace(/[\s-]/g, "");

  if (!data.customer_name) errors.customer_name = "กรุณากรอกชื่อ-นามสกุล หรือชื่อบริษัท";
  if (!phone) errors.phone = "กรุณากรอกเบอร์โทรศัพท์";
  else if (!/^0\d{8,9}$/.test(phone))
    errors.phone = "เบอร์โทรต้องขึ้นต้นด้วย 0 และมี 9–10 หลัก เช่น 0812345678";

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email))
    errors.email = "รูปแบบอีเมลไม่ถูกต้อง เช่น name@example.com";
  if (data.contact_channel === "อีเมล" && !data.email)
    errors.email = "คุณเลือกให้ติดต่อกลับทางอีเมล กรุณากรอกอีเมล";

  if (!data.service_type) errors.service_type = "กรุณาเลือกประเภทงาน";
  if (!data.requirements_detail)
    errors.requirements_detail = "กรุณาบอกรายละเอียดความต้องการอย่างน้อยสั้นๆ";
  else if (data.requirements_detail.length > 4000)
    errors.requirements_detail = "รายละเอียดยาวเกิน 4,000 ตัวอักษร";

  return { errors, phone };
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fd = new FormData(form);
  // ช่องดักบอท: คนจริงมองไม่เห็นและจะไม่กรอก
  if (fd.get("website")) {
    form.reset();
    setStatus("success", "ส่งความต้องการเรียบร้อยแล้ว");
    return;
  }

  const val = (k) => (fd.get(k) || "").toString().trim();
  const data = {
    customer_name: val("customer_name"),
    company_name: val("company_name"),
    phone: val("phone"),
    email: val("email"),
    contact_channel: val("contact_channel"),
    service_type: val("service_type"),
    budget_range: val("budget_range"),
    urgency: val("urgency") || "normal",
    requirements_detail: val("requirements_detail"),
  };

  const { errors, phone } = validate(data);
  ["customer_name", "phone", "email", "service_type", "requirements_detail"].forEach(
    (n) => setFieldError(n, errors[n])
  );
  const firstBad = Object.keys(errors)[0];
  if (firstBad) {
    setStatus("error", "ยังส่งไม่ได้ กรุณาแก้ช่องที่มีข้อความสีแดง");
    form.elements[firstBad].focus();
    return;
  }

  if (!SUPABASE_READY) {
    setStatus(
      "error",
      "ยังไม่ได้ตั้งค่า Supabase: เปิดไฟล์ js/supabase-client.js แล้วใส่ Project URL และ anon key"
    );
    return;
  }

  submitBtn.disabled = true;
  setStatus("loading", "กำลังบันทึกข้อมูล…");

  const row = {
    customer_name: data.customer_name,
    company_name: data.company_name || null,
    phone,
    email: data.email || null,
    contact_channel: data.contact_channel || null,
    service_type: data.service_type,
    budget_range: data.budget_range || null,
    urgency: data.urgency,
    requirements_detail: data.requirements_detail,
    status: "pending",
  };

  // ไม่เรียก .select() ต่อท้าย เพราะ anon ไม่มีสิทธิ์อ่านตาม RLS
  const { error } = await sb.from(TABLE).insert(row);

  submitBtn.disabled = false;
  if (error) {
    console.error(error);
    setStatus("error", "บันทึกไม่สำเร็จ: " + error.message + " ลองใหม่อีกครั้ง หรือติดต่อทีมงานโดยตรง");
    return;
  }

  form.reset();
  setStatus("success", "ได้รับความต้องการของคุณแล้ว ทีมงานจะติดต่อกลับตามช่องทางที่ระบุ");
});

form.addEventListener("input", (e) => {
  if (e.target.name) setFieldError(e.target.name, "");
});
