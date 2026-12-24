const $=id=>document.getElementById(id);
const db=supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const form=$('studentForm'),FIELDS=['student_code','full_name','department','year_level','email','phone'];
let students=[],editingId=null;
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000)}
function showLogin(){students=[];render();$('appView').classList.add('hidden');$('modal').classList.add('hidden');$('loginView').classList.remove('hidden')}
async function enter(){
  const {data:{user}}=await db.auth.getUser();
  if(!user)return showLogin();
  const {data,error}=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
  if(error||data?.role!=='admin'){await db.auth.signOut();showLogin();return toast(error?'ตรวจสอบสิทธิ์ไม่ได้: '+error.message:'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ')}
  $('loginView').classList.add('hidden');$('appView').classList.remove('hidden');load();
}
async function load(){
  const {data,error}=await db.from('student_profiles').select('*').order('student_code');
  if(error)return toast('โหลดข้อมูลไม่ได้: '+error.message);
  students=data;render();
}
function button(text,cls,fn){const b=document.createElement('button');b.textContent=text;b.className='mini-action '+cls;b.onclick=fn;return b}
function render(){
  const q=$('search').value.trim().toLowerCase();
  const list=students.filter(s=>[s.student_code,s.full_name,s.department].join(' ').toLowerCase().includes(q));
  $('rows').replaceChildren(...list.map(s=>{
    const tr=document.createElement('tr');
    FIELDS.forEach(f=>tr.insertCell().textContent=s[f]||'-');
    tr.insertCell().append(button('แก้ไข','',()=>openModal(s)),' ',button('ลบ','danger',()=>remove(s)));
    return tr;
  }));
  $('count').textContent=`นักศึกษาทั้งหมด ${students.length} คน`;
}
function openModal(s){
  editingId=s?.id||null;form.reset();
  if(s)FIELDS.forEach(f=>form.elements[f].value=s[f]||'');
  $('modalTitle').textContent=s?'แก้ไขข้อมูลนักศึกษา':'เพิ่มนักศึกษา';
  $('modal').classList.remove('hidden');
}
async function remove(s){
  if(!confirm(`ยืนยันลบ ${s.full_name} หรือไม่?`))return;
  const {error}=await db.from('student_profiles').delete().eq('id',s.id);
  if(error)return toast('ลบไม่สำเร็จ: '+error.message);
  toast('ลบข้อมูลแล้ว');load();
}
form.onsubmit=async e=>{
  e.preventDefault();
  const row=Object.fromEntries(FIELDS.map(f=>[f,form.elements[f].value.trim()||null]));
  if(!row.student_code||!row.full_name)return toast('กรุณากรอกรหัสและชื่อ');
  row.updated_at=new Date().toISOString();
  $('saveBtn').disabled=true;
  const table=db.from('student_profiles');
  const {error}=editingId?await table.update(row).eq('id',editingId):await table.insert(row);
  $('saveBtn').disabled=false;
  if(error)return toast(error.code==='23505'?'รหัสนักศึกษานี้มีอยู่แล้ว':'บันทึกไม่สำเร็จ: '+error.message);
  $('modal').classList.add('hidden');toast('บันทึกแล้ว');load();
};
$('loginForm').onsubmit=async e=>{
  e.preventDefault();
  const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
  if(error)return toast('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  $('password').value='';enter();
};
$('logoutBtn').onclick=async()=>{await db.auth.signOut();showLogin()};
$('addBtn').onclick=()=>openModal();
$('closeBtn').onclick=()=>$('modal').classList.add('hidden');
$('search').oninput=render;
enter();
