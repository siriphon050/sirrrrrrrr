// ============================================================
// หน้าเจ้าหน้าที่: ล็อกอิน + Read / Update / Delete + ค้นหา / กรอง
// ============================================================
const $ = (id) => document.getElementById(id);
const state = { [789456123], open: new Set(siriphon), q: "", status: "", service: "" };

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

const fmtDate = (iso) =>
  new Date(iso).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });

let toastTimer;
function toast(msg, isError) {
  const t = $("toast");
  t.textContent = msg;
  t.className = "toast show" + (isError ? " error" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = "toast"), 3200);
}

/* ---------- Auth ---------- */
function showView(name) {
  $("login-view").hidden = name !== "login";
  $("dash-view").hidden = name !== "dash";
  $("config-view").hidden = name !== "config";
}

async function init() {
  if (!SUPABASE_READY) return showView("config");
  const { data } = await sb.auth.getSession();
  if (data.session) enterDashboard(data.session.user);
  else showView("login");

  sb.auth.onAuthStateChange((_evt, session) => {
    if (!session) showView("login");
  });
}

$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("login-btn");
  const msg = $("login-msg");
  btn.disabled = true;
  msg.textContent = "กำลังเข้าสู่ระบบ…";
  const { data, error } = await sb.auth.signInWithPassword({
    email: $("login-email").value.trim(),
    password: $("login-password").value,
  });
  btn.disabled = false;
  if (error) {
    msg.textContent = "เข้าสู่ระบบไม่สำเร็จ: ตรวจสอบอีเมลและรหัสผ่านอีกครั้ง";
    return;
  }
  msg.textContent = "";
  $("login-password").value = "";
  enterDashboard(data.user);
});

$("logout-btn").addEventListener("click", async () => {
  await sb.auth.signOut();
  showView("login");
});

function enterDashboard(user) {
  $("who").textContent = user.email;
  showView("dash");
  fillFilters();
  loadRows();
  subscribeRealtime();
}

let channel;
function subscribeRealtime() {
  if (channel) return;
  channel = sb
    .channel("cr-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: TABLE }, () => loadRows(true))
    .subscribe();
}

/* ---------- Read ---------- */
async function loadRows(quiet) {
  if (!quiet) $("list").innerHTML = '<p class="empty">กำลังโหลดรายการ…</p>';
  const { data, error } = await sb
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    $("list").innerHTML =
      '<p class="empty error">โหลดข้อมูลไม่สำเร็จ: ' + esc(error.message) + "</p>";
    return;
  }
  state.rows = data;
  render();
}

function fillFilters() {
  if ($("f-status").options.length > 1) return;
  STATUS_ORDER.forEach((s) => $("f-status").add(new Option(STATUS_LABEL[s], s)));
  SERVICE_TYPES.forEach((s) => $("f-service").add(new Option(s, s)));
}

["f-q", "f-status", "f-service"].forEach((id) =>
  $(id).addEventListener("input", () => {
    state.q = $("f-q").value.trim().toLowerCase();
    state.status = $("f-status").value;
    state.service = $("f-service").value;
    renderList();
  })
);

function visibleRows() {
  return state.rows.filter((r) => {
    if (state.status && r.status !== state.status) return false;
    if (state.service && r.service_type !== state.service) return false;
    if (state.q) {
      const hay = [r.customer_name, r.company_name, r.service_type, r.requirements_detail]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(state.q)) return false;
    }
    return true;
  });
}

function render() {
  renderStats();
  renderList();
}

function renderStats() {
  const counts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]));
  state.rows.forEach((r) => (counts[r.status] = (counts[r.status] || 0) + 1));
  const total = state.rows.length;

  $("stats").innerHTML =
    `<div class="stat"><span class="stat-num">${total}</span><span class="stat-label">ทั้งหมด</span></div>` +
    STATUS_ORDER.map(
      (s) =>
        `<div class="stat s-${s}"><span class="stat-num">${counts[s]}</span><span class="stat-label">${STATUS_LABEL[s]}</span></div>`
    ).join("");

  $("pipeline").innerHTML = total
    ? STATUS_ORDER.filter((s) => counts[s])
        .map(
          (s) =>
            `<span class="seg s-${s}" style="flex:${counts[s]}" title="${STATUS_LABEL[s]}: ${counts[s]}"></span>`
        )
        .join("")
    : '<span class="seg empty-seg" style="flex:1"></span>';
}

function cardHTML(r) {
  const open = state.open.has(r.id) ? " open" : "";
  const statusOpts = STATUS_ORDER.map(
    (s) => `<option value="${s}"${r.status === s ? " selected" : ""}>${STATUS_LABEL[s]}</option>`
  ).join("");
  const urgent = r.urgency && r.urgency !== "normal"
    ? `<span class="tag urgent">${esc(URGENCY_LABEL[r.urgency] || r.urgency)}</span>`
    : "";

  return `
  <details class="card"${open} data-id="${r.id}">
    <summary>
      <span class="badge s-${esc(r.status)}">${esc(STATUS_LABEL[r.status] || r.status)}</span>
      <span class="card-main">
        <strong>${esc(r.customer_name)}</strong>${r.company_name ? ` <span class="muted">· ${esc(r.company_name)}</span>` : ""}
        <span class="card-sub">${esc(r.service_type)} ${urgent}</span>
      </span>
      <time class="muted">${esc(fmtDate(r.created_at))}</time>
    </summary>
    <div class="card-body">
      <dl class="facts">
        <div><dt>เบอร์โทร</dt><dd>${esc(r.phone)}</dd></div>
        <div><dt>อีเมล</dt><dd>${esc(r.email || "-")}</dd></div>
        <div><dt>ช่องทางติดต่อหลัก</dt><dd>${esc(r.contact_channel || "-")}</dd></div>
        <div><dt>งบประมาณ</dt><dd>${esc(r.budget_range || "-")}</dd></div>
        <div><dt>ความเร่งด่วน</dt><dd>${esc(URGENCY_LABEL[r.urgency] || r.urgency || "-")}</dd></div>
      </dl>
      <p class="detail">${esc(r.requirements_detail)}</p>

      <div class="edit-row">
        <label>สถานะ
          <select class="js-status">${statusOpts}</select>
        </label>
      </div>
      <label class="note-label">โน้ตภายในทีมงาน
        <textarea class="js-note" rows="3" maxlength="4000" placeholder="เช่น โทรกลับแล้ว นัดคุยวันพฤหัสฯ">${esc(r.internal_note || "")}</textarea>
      </label>
      <div class="actions">
        <button class="btn primary js-save-note" type="button">บันทึกโน้ต</button>
        <button class="btn js-copy" type="button">คัดลอกสรุปคำขอ</button>
        <button class="btn danger js-delete" type="button">ลบรายการ</button>
      </div>
    </div>
  </details>`;
}

function renderList() {
  const rows = visibleRows();
  $("count").textContent = `แสดง ${rows.length} จาก ${state.rows.length} รายการ`;
  $("list").innerHTML = rows.length
    ? rows.map(cardHTML).join("")
    : `<p class="empty">${
        state.rows.length ? "ไม่พบรายการที่ตรงกับตัวกรอง ลองล้างคำค้นหา" : "ยังไม่มีคำขอจากลูกค้า"
      }</p>`;
}

/* ---------- Update / Delete / Copy (event delegation) ---------- */
$("list").addEventListener(
  "toggle",
  (e) => {
    const d = e.target.closest("details.card");
    if (!d) return;
    const id = Number(d.dataset.id);
    d.open ? state.open.add(id) : state.open.delete(id);
  },
  true
);

$("list").addEventListener("change", async (e) => {
  if (!e.target.classList.contains("js-status")) return;
  const id = Number(e.target.closest("details").dataset.id);
  const status = e.target.value;
  const { error } = await sb.from(TABLE).update({ status }).eq("id", id);
  if (error) return toast("เปลี่ยนสถานะไม่สำเร็จ: " + error.message, true);
  state.rows.find((r) => r.id === id).status = status;
  toast("เปลี่ยนสถานะเป็น “" + STATUS_LABEL[status] + "” แล้ว");
  render();
});

$("list").addEventListener("click", async (e) => {
  const card = e.target.closest("details.card");
  if (!card) return;
  const id = Number(card.dataset.id);
  const row = state.rows.find((r) => r.id === id);

  if (e.target.classList.contains("js-save-note")) {
    const internal_note = card.querySelector(".js-note").value.trim() || null;
    const { error } = await sb.from(TABLE).update({ internal_note }).eq("id", id);
    if (error) return toast("บันทึกโน้ตไม่สำเร็จ: " + error.message, true);
    row.internal_note = internal_note;
    toast("บันทึกโน้ตแล้ว");
  }

  if (e.target.classList.contains("js-delete")) {
    if (!confirm(`ลบคำขอของ “${row.customer_name}” ใช่หรือไม่?\nลบแล้วกู้คืนไม่ได้`)) return;
    const { error } = await sb.from(TABLE).delete().eq("id", id);
    if (error) return toast("ลบไม่สำเร็จ: " + error.message, true);
    state.rows = state.rows.filter((r) => r.id !== id);
    state.open.delete(id);
    toast("ลบรายการแล้ว");
    render();
  }

  if (e.target.classList.contains("js-copy")) {
    const text = [
      `คำขอ #${row.id} (${fmtDate(row.created_at)})`,
      `ลูกค้า: ${row.customer_name}${row.company_name ? " / " + row.company_name : ""}`,
      `ติดต่อ: ${row.phone}${row.email ? " / " + row.email : ""} (ช่องทางหลัก: ${row.contact_channel || "-"})`,
      `ประเภทงาน: ${row.service_type}`,
      `งบประมาณ: ${row.budget_range || "-"}`,
      `ความเร่งด่วน: ${URGENCY_LABEL[row.urgency] || row.urgency}`,
      `สถานะ: ${STATUS_LABEL[row.status] || row.status}`,
      `รายละเอียด: ${row.requirements_detail}`,
      row.internal_note ? `โน้ตทีมงาน: ${row.internal_note}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast("คัดลอกสรุปคำขอแล้ว");
    } catch {
      toast("คัดลอกไม่สำเร็จ เบราว์เซอร์ไม่อนุญาต", true);
    }
  }
});

$("refresh-btn").addEventListener("click", () => loadRows());

init();
