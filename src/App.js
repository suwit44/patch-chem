import { useState, useEffect } from "react";

const C = {
  navy: "#0B1929", navyL: "#112233", navyCard: "#162840",
  green: "#00E676", greenD: "#00C853", amber: "#FFB300",
  red: "#FF5252", blue: "#40C4FF", white: "#F0F8FF",
  muted: "#7A9BB5", border: "#1E3A5F", purple: "#CE93D8",
};

const s = {
  app: { fontFamily: "'Courier New', monospace", background: C.navy, minHeight: "100vh", color: C.white },
  header: { background: `linear-gradient(135deg,${C.navyL},${C.navyCard})`, borderBottom: `2px solid ${C.green}`, padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  main: { maxWidth: 1150, margin: "0 auto", padding: "24px 20px" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
  card: { background: C.navyCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 },
  cardTitle: { fontSize: 12, color: C.green, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 },
  input: { width: "100%", background: C.navyL, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 13px", color: C.white, fontFamily: "inherit", fontSize: 13, boxSizing: "border-box", outline: "none", marginBottom: 9 },
  select: { width: "100%", background: C.navyL, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 13px", color: C.white, fontFamily: "inherit", fontSize: 13, boxSizing: "border-box", outline: "none", marginBottom: 9, cursor: "pointer" },
  btn: (v) => ({ padding: "9px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: "bold", background: v === "p" ? `linear-gradient(135deg,${C.green},${C.greenD})` : v === "r" ? C.red : v === "a" ? C.amber : v === "pu" ? C.purple : C.border, color: (v === "p" || v === "a") ? C.navy : C.white, boxShadow: v === "p" ? `0 4px 12px rgba(0,230,118,0.25)` : "none" }),
  row: { display: "flex", alignItems: "center", gap: 10, padding: "9px 13px", background: C.navyL, borderRadius: 8, marginBottom: 7, border: `1px solid ${C.border}` },
  stat: (col) => ({ background: `${col}14`, border: `1px solid ${col}30`, borderRadius: 10, padding: "13px 16px", textAlign: "center" }),
  tag: (col) => ({ display: "inline-block", padding: "2px 9px", borderRadius: 20, fontSize: 11, fontWeight: "bold", background: `${col}20`, color: col, border: `1px solid ${col}40`, whiteSpace: "nowrap" }),
};

const STORAGE_KEY = "patch_chem_data";
const PASSWORD_KEY = "patch_chem_password";
const SESSION_KEY = "patch_chem_session";

const GROUP_COLORS = [C.green, C.amber, C.blue, C.purple, C.red, "#FF6B9D", "#4FC3F7", "#81C784"];
const GRADES = ["ม.4", "ม.5", "ม.6"];

const DEFAULT_DATA = {
  groups: [
    { id: "g1", name: "กลุ่ม A", grade: "ม.6", color: C.green, schedule: "จันทร์/พุธ 17:30" },
    { id: "g2", name: "กลุ่ม B", grade: "ม.5", color: C.amber, schedule: "อังคาร/พฤหัส 15:30" },
    { id: "g3", name: "กลุ่ม C", grade: "ม.4", color: C.blue, schedule: "เสาร์ 09:00" },
    { id: "g4", name: "PAT2 Club", grade: "ม.6", color: C.purple, schedule: "เสาร์ 13:00" },
  ],
  students: [
    { id: 1, name: "น้องมิ้น", grade: "ม.6", type: "กลุ่ม", groupId: "g1", paid: true, phone: "081-xxx-1234", sessions: 8 },
    { id: 2, name: "น้องต้น", grade: "ม.5", type: "เดี่ยว", groupId: null, paid: true, phone: "082-xxx-5678", sessions: 4 },
    { id: 3, name: "น้องปลา", grade: "ม.4", type: "กลุ่ม", groupId: "g3", paid: false, phone: "083-xxx-9012", sessions: 6 },
    { id: 4, name: "น้องหมิว", grade: "ม.6", type: "กลุ่ม", groupId: "g4", paid: true, phone: "084-xxx-3456", sessions: 10 },
    { id: 5, name: "น้องนิว", grade: "ม.5", type: "กลุ่ม", groupId: "g2", paid: false, phone: "085-xxx-7890", sessions: 3 },
  ],
  materials: [
    { id: 1, grade: "ม.6", topic: "รีวิว PAT2", type: "ข้อสอบ", title: "PAT2 รวมโจทย์ 60 ข้อ", note: "อัปเดต 2567", date: "2025-04-10" },
    { id: 2, grade: "ม.5", topic: "กรด-เบส", type: "สรุปเนื้อหา", title: "สรุปสูตรและตารางค่า Ka/Kb", note: "", date: "2025-04-15" },
  ],
  income: [
    { id: 1, date: "2025-05-01", name: "น้องมิ้น", amount: 2000, type: "กลุ่ม", note: "ค่าเรียน พ.ค." },
    { id: 2, date: "2025-05-03", name: "น้องต้น", amount: 2000, type: "เดี่ยว", note: "ค่าเรียน พ.ค." },
  ],
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_DATA;
  } catch { return DEFAULT_DATA; }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ══════════════════════════════════════════
// LOGIN / SETUP SCREEN
// ══════════════════════════════════════════
function LoginScreen({ onLogin }) {
  const hasPassword = !!localStorage.getItem(PASSWORD_KEY);
  const [pw, setPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleLogin = () => {
    const stored = localStorage.getItem(PASSWORD_KEY);
    if (pw === stored) { localStorage.setItem(SESSION_KEY, "1"); onLogin(); }
    else { setError("รหัสผ่านไม่ถูกต้อง"); setPw(""); }
  };

  const handleSetup = () => {
    if (newPw.length < 4) { setError("รหัสผ่านต้องมีอย่างน้อย 4 ตัว"); return; }
    if (newPw !== confirmPw) { setError("รหัสผ่านไม่ตรงกัน"); return; }
    localStorage.setItem(PASSWORD_KEY, newPw);
    localStorage.setItem(SESSION_KEY, "1");
    onLogin();
  };

  return (
    <div style={{ minHeight: "100vh", background: C.navy, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 380, background: C.navyCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: 36, boxShadow: `0 20px 60px rgba(0,0,0,0.5)` }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 60, height: 60, background: `linear-gradient(135deg,${C.green},${C.blue})`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 12px", boxShadow: `0 0 20px rgba(0,230,118,0.4)` }}>⚗</div>
          <div style={{ fontSize: 18, fontWeight: "bold", color: C.white, letterSpacing: 1 }}>PATCH CHEM ACADEMY</div>
          <div style={{ fontSize: 11, color: C.green, letterSpacing: 2, marginTop: 4 }}>
            {hasPassword ? "เข้าสู่ระบบ" : "ตั้งรหัสผ่านครั้งแรก"}
          </div>
        </div>

        {hasPassword ? (
          <>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>รหัสผ่าน</div>
            <div style={{ position: "relative", marginBottom: 9 }}>
              <input
                style={{ ...s.input, marginBottom: 0, paddingRight: 44 }}
                type={showPw ? "text" : "password"}
                placeholder="ใส่รหัสผ่าน"
                value={pw}
                onChange={e => { setPw(e.target.value); setError(""); }}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                autoFocus
              />
              <button onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14 }}>
                {showPw ? "🙈" : "👁"}
              </button>
            </div>
            {error && <div style={{ color: C.red, fontSize: 12, marginBottom: 10 }}>⚠ {error}</div>}
            <button style={{ ...s.btn("p"), width: "100%", padding: "12px 0", fontSize: 14 }} onClick={handleLogin}>
              เข้าสู่ระบบ
            </button>
          </>
        ) : (
          <>
            <div style={{ background: `${C.amber}14`, border: `1px solid ${C.amber}44`, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: C.amber }}>
              ยังไม่มีรหัสผ่าน — ตั้งรหัสผ่านก่อนเริ่มใช้งาน
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>รหัสผ่านใหม่ (อย่างน้อย 4 ตัว)</div>
            <input style={s.input} type="password" placeholder="ตั้งรหัสผ่าน" value={newPw} onChange={e => { setNewPw(e.target.value); setError(""); }} />
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>ยืนยันรหัสผ่าน</div>
            <input style={s.input} type="password" placeholder="พิมพ์รหัสผ่านอีกครั้ง" value={confirmPw} onChange={e => { setConfirmPw(e.target.value); setError(""); }} onKeyDown={e => e.key === "Enter" && handleSetup()} />
            {error && <div style={{ color: C.red, fontSize: 12, marginBottom: 10 }}>⚠ {error}</div>}
            <button style={{ ...s.btn("p"), width: "100%", padding: "12px 0", fontSize: 14 }} onClick={handleSetup}>
              ตั้งรหัสผ่านและเริ่มใช้งาน
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// CHANGE PASSWORD MODAL
// ══════════════════════════════════════════
function ChangePasswordModal({ onClose }) {
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handle = () => {
    if (oldPw !== localStorage.getItem(PASSWORD_KEY)) { setError("รหัสผ่านเดิมไม่ถูกต้อง"); return; }
    if (newPw.length < 4) { setError("รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัว"); return; }
    if (newPw !== confirmPw) { setError("รหัสผ่านใหม่ไม่ตรงกัน"); return; }
    localStorage.setItem(PASSWORD_KEY, newPw);
    setSuccess(true);
    setTimeout(onClose, 1500);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ width: 340, background: C.navyCard, border: `1px solid ${C.border}`, borderRadius: 12, padding: 28 }}>
        <div style={{ fontSize: 14, color: C.green, fontWeight: "bold", marginBottom: 16 }}>🔑 เปลี่ยนรหัสผ่าน</div>
        {success ? (
          <div style={{ color: C.green, textAlign: "center", padding: 20 }}>✓ เปลี่ยนรหัสผ่านสำเร็จ</div>
        ) : (
          <>
            <input style={s.input} type="password" placeholder="รหัสผ่านเดิม" value={oldPw} onChange={e => { setOldPw(e.target.value); setError(""); }} />
            <input style={s.input} type="password" placeholder="รหัสผ่านใหม่" value={newPw} onChange={e => { setNewPw(e.target.value); setError(""); }} />
            <input style={s.input} type="password" placeholder="ยืนยันรหัสผ่านใหม่" value={confirmPw} onChange={e => { setConfirmPw(e.target.value); setError(""); }} />
            {error && <div style={{ color: C.red, fontSize: 12, marginBottom: 10 }}>⚠ {error}</div>}
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...s.btn("p"), flex: 1 }} onClick={handle}>บันทึก</button>
              <button style={{ ...s.btn(), flex: 1 }} onClick={onClose}>ยกเลิก</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// STATS
// ══════════════════════════════════════════
function Stats({ students }) {
  const total = students.length;
  const paid = students.filter(x => x.paid).length;
  const income = students.filter(x => x.type === "กลุ่ม").length * 250 * 8 +
    students.filter(x => x.type === "เดี่ยว").length * 500 * 4 +
    students.filter(x => x.type === "ออนไลน์").length * 200 * 6;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
      {[
        { label: "นักเรียนทั้งหมด", val: total, col: C.blue },
        { label: "ชำระแล้ว", val: paid, col: C.green },
        { label: "ค้างชำระ", val: total - paid, col: C.amber },
        { label: "รายได้ประมาณ/เดือน", val: `${income.toLocaleString()}฿`, col: C.green },
      ].map(i => (
        <div key={i.label} style={s.stat(i.col)}>
          <div style={{ fontSize: 26, fontWeight: "bold", color: i.col }}>{i.val}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>{i.label}</div>
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════
// TAB: GROUPS
// ══════════════════════════════════════════
function GroupsTab({ groups, setGroups, students, setStudents }) {
  const [form, setForm] = useState({ name: "", grade: "ม.5", schedule: "" });
  const [colorIdx, setColorIdx] = useState(0);
  const [dragStudent, setDragStudent] = useState(null);
  const [dragOverGroup, setDragOverGroup] = useState(null);

  const addGroup = () => {
    if (!form.name.trim()) return;
    setGroups([...groups, { id: "g" + Date.now(), name: form.name, grade: form.grade, color: GROUP_COLORS[colorIdx], schedule: form.schedule }]);
    setForm({ name: "", grade: "ม.5", schedule: "" });
  };
  const removeGroup = (gid) => { setGroups(groups.filter(g => g.id !== gid)); setStudents(students.map(s => s.groupId === gid ? { ...s, groupId: null } : s)); };
  const assignStudent = (sid, gid) => setStudents(students.map(s => s.id === sid ? { ...s, groupId: gid || null } : s));
  const unassigned = students.filter(s => !s.groupId || !groups.find(g => g.id === s.groupId));

  return (
    <div>
      <div style={s.grid2}>
        <div style={s.card}>
          <div style={s.cardTitle}>+ สร้างกลุ่มใหม่</div>
          <input style={s.input} placeholder="ชื่อกลุ่ม เช่น กลุ่ม A, PAT2 Club" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select style={s.select} value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}>
            {GRADES.map(g => <option key={g}>{g}</option>)}
          </select>
          <input style={s.input} placeholder="เวลาเรียน เช่น จันทร์/พุธ 17:30" value={form.schedule} onChange={e => setForm({ ...form, schedule: e.target.value })} />
          <div style={{ fontSize: 11, color: C.muted, marginBottom: 8 }}>สีกลุ่ม</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            {GROUP_COLORS.map((col, i) => (
              <div key={col} onClick={() => setColorIdx(i)} style={{ width: 28, height: 28, borderRadius: "50%", background: col, cursor: "pointer", border: colorIdx === i ? `3px solid ${C.white}` : `3px solid transparent`, boxShadow: colorIdx === i ? `0 0 8px ${col}` : "none" }} />
            ))}
          </div>
          <button style={s.btn("p")} onClick={addGroup}>+ สร้างกลุ่ม</button>
        </div>
        <div style={s.card} onDragOver={e => { e.preventDefault(); setDragOverGroup("none"); }} onDrop={e => { e.preventDefault(); if (dragStudent) assignStudent(dragStudent, null); setDragStudent(null); setDragOverGroup(null); }}>
          <div style={{ ...s.cardTitle, color: C.amber }}>⚠ ยังไม่ได้จัดกลุ่ม ({unassigned.length} คน)</div>
          <div style={{ minHeight: 80, background: dragOverGroup === "none" ? `${C.amber}14` : C.navyL, borderRadius: 8, padding: 8, border: dragOverGroup === "none" ? `2px dashed ${C.amber}` : `2px dashed ${C.border}`, transition: "all 0.15s" }}>
            {unassigned.length === 0 ? (
              <div style={{ textAlign: "center", color: C.muted, padding: 24, fontSize: 12 }}>นักเรียนทุกคนอยู่ในกลุ่มแล้ว 🎉</div>
            ) : unassigned.map(st => (
              <div key={st.id} draggable onDragStart={() => setDragStudent(st.id)} style={{ ...s.row, cursor: "grab", marginBottom: 6 }}>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 13, fontWeight: "bold" }}>{st.name}</span>
                  <span style={{ fontSize: 11, color: C.muted, marginLeft: 8 }}>{st.grade}</span>
                </div>
                <select style={{ ...s.select, width: "auto", marginBottom: 0, fontSize: 11, padding: "4px 8px" }} value="" onChange={e => assignStudent(st.id, e.target.value)}>
                  <option value="">เลือกกลุ่ม</option>
                  {groups.map(g => <option key={g.id} value={g.id}>{g.name} ({g.grade})</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
        {groups.map(grp => {
          const members = students.filter(s => s.groupId === grp.id);
          const isDragOver = dragOverGroup === grp.id;
          return (
            <div key={grp.id} onDragOver={e => { e.preventDefault(); setDragOverGroup(grp.id); }} onDrop={e => { e.preventDefault(); if (dragStudent) assignStudent(dragStudent, grp.id); setDragStudent(null); setDragOverGroup(null); }}
              style={{ background: C.navyCard, border: `2px solid ${isDragOver ? grp.color : C.border}`, borderRadius: 12, padding: 16, transition: "border-color 0.15s", boxShadow: isDragOver ? `0 0 16px ${grp.color}44` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 14, height: 14, borderRadius: "50%", background: grp.color, boxShadow: `0 0 8px ${grp.color}` }} />
                  <div>
                    <div style={{ fontWeight: "bold", fontSize: 15, color: grp.color }}>{grp.name}</div>
                    <div style={{ fontSize: 11, color: C.muted }}>{grp.grade}{grp.schedule ? ` · ${grp.schedule}` : ""}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={s.tag(grp.color)}>{members.length} คน</span>
                  <button style={{ background: "none", border: "none", color: C.red, cursor: "pointer", fontSize: 14 }} onClick={() => removeGroup(grp.id)}>×</button>
                </div>
              </div>
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10, minHeight: 60 }}>
                {members.length === 0 ? (
                  <div style={{ textAlign: "center", color: C.border, fontSize: 12, padding: "12px 0" }}>ลากนักเรียนมาวางที่นี่</div>
                ) : members.map(st => (
                  <div key={st.id} draggable onDragStart={() => setDragStudent(st.id)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", cursor: "grab", borderBottom: `1px solid ${C.border}44` }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: st.paid ? C.green : C.amber, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 13 }}>{st.name}</span>
                    <span style={{ fontSize: 10, color: C.muted }}>{st.grade}</span>
                    <button style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 11 }} onClick={() => assignStudent(st.id, null)}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// TAB: STUDENTS
// ══════════════════════════════════════════
function StudentsTab({ students, setStudents, groups }) {
  const [form, setForm] = useState({ name: "", grade: "ม.4", type: "กลุ่ม", phone: "", groupId: "" });
  const [filter, setFilter] = useState("ทั้งหมด");
  const [editId, setEditId] = useState(null);
  const [ef, setEf] = useState({});

  const add = () => {
    if (!form.name.trim()) return;
    setStudents([...students, { ...form, id: Date.now(), paid: false, sessions: 0, groupId: form.groupId || null }]);
    setForm({ name: "", grade: "ม.4", type: "กลุ่ม", phone: "", groupId: "" });
  };
  const togglePaid = id => setStudents(students.map(x => x.id === id ? { ...x, paid: !x.paid } : x));
  const remove = id => setStudents(students.filter(x => x.id !== id));
  const startEdit = st => { setEditId(st.id); setEf({ ...st }); };
  const saveEdit = () => { setStudents(students.map(x => x.id === editId ? { ...ef } : x)); setEditId(null); };
  const groupOf = (gid) => groups.find(g => g.id === gid);
  const filterOptions = ["ทั้งหมด", "ไม่มีกลุ่ม", "เดี่ยว", "ออนไลน์", ...groups.map(g => g.id)];
  const shown = filter === "ทั้งหมด" ? students : filter === "ไม่มีกลุ่ม" ? students.filter(s => !s.groupId) : students.filter(x => x.type === filter || x.groupId === filter);

  return (
    <div>
      <Stats students={students} />
      <div style={s.grid2}>
        <div style={s.card}>
          <div style={s.cardTitle}>+ เพิ่มนักเรียนใหม่</div>
          <input style={s.input} placeholder="ชื่อนักเรียน" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input style={s.input} placeholder="เบอร์โทร" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <select style={s.select} value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}>
            {GRADES.map(g => <option key={g}>{g}</option>)}
          </select>
          <select style={s.select} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            {["กลุ่ม", "เดี่ยว", "ออนไลน์", "Intensive"].map(t => <option key={t}>{t}</option>)}
          </select>
          {form.type === "กลุ่ม" && (
            <select style={s.select} value={form.groupId} onChange={e => setForm({ ...form, groupId: e.target.value })}>
              <option value="">— เลือกกลุ่ม (ถ้ามี) —</option>
              {groups.map(g => <option key={g.id} value={g.id}>{g.name} ({g.grade})</option>)}
            </select>
          )}
          <button style={s.btn("p")} onClick={add}>+ เพิ่มนักเรียน</button>
        </div>
        <div style={s.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={s.cardTitle}>รายชื่อนักเรียน</div>
            <select style={{ ...s.select, width: "auto", marginBottom: 0, fontSize: 11 }} value={filter} onChange={e => setFilter(e.target.value)}>
              {filterOptions.map(f => { const grp = groups.find(g => g.id === f); return <option key={f} value={f}>{grp ? `${grp.name} (${grp.grade})` : f}</option>; })}
            </select>
          </div>
          <div style={{ maxHeight: 420, overflowY: "auto" }}>
            {shown.map(st => {
              const grp = groupOf(st.groupId);
              return (
                <div key={st.id} style={s.row}>
                  {editId === st.id ? (
                    <div style={{ flex: 1, display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <input style={{ ...s.input, marginBottom: 0, flex: "1 1 110px" }} value={ef.name} onChange={e => setEf({ ...ef, name: e.target.value })} />
                      <input style={{ ...s.input, marginBottom: 0, flex: "1 1 100px" }} value={ef.phone} onChange={e => setEf({ ...ef, phone: e.target.value })} />
                      <select style={{ ...s.select, marginBottom: 0, flex: "0 0 68px" }} value={ef.grade} onChange={e => setEf({ ...ef, grade: e.target.value })}>{GRADES.map(g => <option key={g}>{g}</option>)}</select>
                      <select style={{ ...s.select, marginBottom: 0, flex: "0 0 80px" }} value={ef.type} onChange={e => setEf({ ...ef, type: e.target.value })}>{["กลุ่ม", "เดี่ยว", "ออนไลน์", "Intensive"].map(t => <option key={t}>{t}</option>)}</select>
                      <select style={{ ...s.select, marginBottom: 0, flex: "0 0 120px" }} value={ef.groupId || ""} onChange={e => setEf({ ...ef, groupId: e.target.value || null })}>
                        <option value="">ไม่มีกลุ่ม</option>
                        {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                      </select>
                      <button style={{ ...s.btn("p"), padding: "5px 11px" }} onClick={saveEdit}>✓</button>
                      <button style={{ ...s.btn(), padding: "5px 11px" }} onClick={() => setEditId(null)}>✕</button>
                    </div>
                  ) : (
                    <>
                      {grp && <div style={{ width: 8, height: 8, borderRadius: "50%", background: grp.color, flexShrink: 0 }} />}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: "bold", fontSize: 13 }}>{st.name}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{st.grade} · {st.phone} · {st.sessions} ครั้ง</div>
                      </div>
                      {grp ? <span style={s.tag(grp.color)}>{grp.name}</span> : <span style={s.tag(C.muted)}>{st.type}</span>}
                      <span style={{ ...s.tag(st.paid ? C.green : C.amber), cursor: "pointer" }} onClick={() => togglePaid(st.id)}>{st.paid ? "✓ จ่าย" : "⏳ ค้าง"}</span>
                      <button style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 13 }} onClick={() => startEdit(st)}>✏️</button>
                      <button style={{ background: "none", border: "none", color: C.red, cursor: "pointer", fontSize: 16 }} onClick={() => remove(st.id)}>×</button>
                    </>
                  )}
                </div>
              );
            })}
            {shown.length === 0 && <div style={{ textAlign: "center", color: C.muted, padding: 32 }}>ไม่มีนักเรียน</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// TAB: SCHEDULE
// ══════════════════════════════════════════
function ScheduleTab({ groups }) {
  const DAYS = ["จันทร์", "อังคาร", "พุธ", "พฤหัส", "ศุกร์", "เสาร์", "อาทิตย์"];
  const SLOTS = ["15:30-17:30", "17:30-19:30", "09:00-12:00", "13:00-15:00"];
  const [sch, setSch] = useState({ "จันทร์_17:30-19:30": { groupId: "g1", topic: "อะตอมและตารางธาตุ" }, "พุธ_17:30-19:30": { groupId: "g1", topic: "พันธะเคมี" }, "อังคาร_15:30-17:30": { groupId: "g2", topic: "อัตราการเกิดปฏิกิริยา" }, "พฤหัส_15:30-17:30": { groupId: "g2", topic: "กรด-เบส" }, "เสาร์_09:00-12:00": { groupId: "g3", topic: "อะตอมและตารางธาตุ" }, "เสาร์_13:00-15:00": { groupId: "g4", topic: "รีวิว PAT2" } });
  const [editing, setEditing] = useState(null);
  const [ev, setEv] = useState({ groupId: "", topic: "" });
  const key = (d, sl) => `${d}_${sl}`;
  const grpOf = (gid) => groups.find(g => g.id === gid);
  const startEdit = (d, sl) => { const k = key(d, sl); setEditing(k); setEv(sch[k] || { groupId: "", topic: "" }); };
  const save = () => { if (ev.groupId) setSch({ ...sch, [editing]: ev }); else { const n = { ...sch }; delete n[editing]; setSch(n); } setEditing(null); };
  return (
    <div style={s.card}>
      <div style={s.cardTitle}>ตารางเรียนประจำสัปดาห์</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={{ padding: "7px 10px", color: C.muted, fontSize: 11, textAlign: "left", borderBottom: `1px solid ${C.border}` }}>เวลา</th>{DAYS.map(d => <th key={d} style={{ padding: "7px 10px", color: C.green, fontSize: 12, textAlign: "center", borderBottom: `1px solid ${C.border}` }}>{d}</th>)}</tr></thead>
          <tbody>{SLOTS.map(sl => (<tr key={sl}><td style={{ padding: "6px 10px", color: C.muted, fontSize: 11, whiteSpace: "nowrap" }}>{sl}</td>{DAYS.map(d => { const k = key(d, sl); const cell = sch[k]; const grp = cell ? grpOf(cell.groupId) : null; return (<td key={d} style={{ padding: 5, verticalAlign: "top" }} onClick={() => startEdit(d, sl)}>{editing === k ? (<div style={{ minWidth: 130 }} onClick={e => e.stopPropagation()}><select style={{ ...s.select, fontSize: 11, padding: "4px 7px", marginBottom: 4 }} value={ev.groupId} onChange={e => setEv({ ...ev, groupId: e.target.value })}><option value="">— ลบคาบ —</option>{groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select><input style={{ ...s.input, fontSize: 11, padding: "4px 7px", marginBottom: 5 }} placeholder="หัวข้อ" value={ev.topic} onChange={e => setEv({ ...ev, topic: e.target.value })} /><div style={{ display: "flex", gap: 4 }}><button style={{ ...s.btn("p"), padding: "3px 8px", fontSize: 11 }} onClick={save}>✓</button><button style={{ ...s.btn(), padding: "3px 8px", fontSize: 11 }} onClick={() => setEditing(null)}>✕</button></div></div>) : grp ? (<div style={{ background: `${grp.color}14`, border: `1px solid ${grp.color}38`, borderRadius: 6, padding: "5px 7px", cursor: "pointer" }}><div style={{ fontSize: 11, fontWeight: "bold", color: grp.color }}>{grp.name}</div><div style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{cell.topic}</div></div>) : (<div style={{ height: 44, border: `1px dashed ${C.border}`, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: C.border, fontSize: 18 }}>+</div>)}</td>); })}</tr>))}</tbody>
        </table>
      </div>
      <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
        {groups.map(g => <span key={g.id} style={s.tag(g.color)}>{g.name} · {g.grade}</span>)}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// TAB: MATERIALS
// ══════════════════════════════════════════
function MaterialsTab({ materials, setMaterials }) {
  const TOPICS = { "ม.4": ["อะตอมและตารางธาตุ", "พันธะเคมี", "ปริมาณสารสัมพันธ์", "ของแข็ง ของเหลว แก๊ส", "สารละลาย"], "ม.5": ["อัตราการเกิดปฏิกิริยา", "สมดุลเคมี", "กรด-เบส", "ไฟฟ้าเคมี", "ธาตุและสารประกอบ"], "ม.6": ["เชื้อเพลิงและพลังงาน", "พอลิเมอร์", "สารชีวโมเลกุล", "ธาตุกัมมันตรังสี", "รีวิว PAT2"] };
  const TYPES = ["สรุปเนื้อหา", "แบบฝึกหัด", "โจทย์ PAT2", "ใบงาน", "ข้อสอบ"];
  const typeCol = { "สรุปเนื้อหา": C.blue, "แบบฝึกหัด": C.green, "โจทย์ PAT2": C.red, "ใบงาน": C.amber, "ข้อสอบ": "#FF6B9D" };
  const [form, setForm] = useState({ grade: "ม.6", topic: "รีวิว PAT2", type: "สรุปเนื้อหา", title: "", note: "", date: "" });
  const [fg, setFg] = useState("ทั้งหมด");
  const add = () => { if (!form.title.trim()) return; setMaterials([...materials, { ...form, id: Date.now() }]); setForm({ ...form, title: "", note: "", date: "" }); };
  const shown = fg === "ทั้งหมด" ? materials : materials.filter(m => m.grade === fg);
  return (
    <div style={s.grid2}>
      <div style={s.card}>
        <div style={s.cardTitle}>บันทึกสื่อการสอน</div>
        <select style={s.select} value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value, topic: TOPICS[e.target.value][0] })}>{GRADES.map(g => <option key={g}>{g}</option>)}</select>
        <select style={s.select} value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}>{TOPICS[form.grade].map(t => <option key={t}>{t}</option>)}</select>
        <select style={s.select} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{TYPES.map(t => <option key={t}>{t}</option>)}</select>
        <input style={s.input} placeholder="ชื่อสื่อ / ไฟล์" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        <input style={s.input} placeholder="หมายเหตุ" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
        <input style={s.input} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        <button style={s.btn("p")} onClick={add}>+ เพิ่มสื่อ</button>
      </div>
      <div style={s.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={s.cardTitle}>คลังสื่อ</div>
          <select style={{ ...s.select, width: "auto", marginBottom: 0, fontSize: 11 }} value={fg} onChange={e => setFg(e.target.value)}>{["ทั้งหมด", ...GRADES].map(g => <option key={g}>{g}</option>)}</select>
        </div>
        <div style={{ maxHeight: 360, overflowY: "auto" }}>
          {shown.map(m => (<div key={m.id} style={s.row}><div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: "bold" }}>{m.title}</div><div style={{ fontSize: 11, color: C.muted }}>{m.grade} · {m.topic}{m.date ? ` · ${m.date}` : ""}</div></div><span style={s.tag(typeCol[m.type] || C.muted)}>{m.type}</span><button style={{ background: "none", border: "none", color: C.red, cursor: "pointer", fontSize: 16 }} onClick={() => setMaterials(materials.filter(x => x.id !== m.id))}>×</button></div>))}
          {shown.length === 0 && <div style={{ textAlign: "center", color: C.muted, padding: 32 }}>ยังไม่มีสื่อ</div>}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// TAB: INCOME
// ══════════════════════════════════════════
function IncomeTab({ income, setIncome }) {
  const [form, setForm] = useState({ date: "", name: "", amount: "", type: "กลุ่ม", note: "" });
  const add = () => { if (!form.name || !form.amount) return; setIncome([...income, { ...form, id: Date.now(), amount: Number(form.amount) }]); setForm({ date: "", name: "", amount: "", type: "กลุ่ม", note: "" }); };
  const total = income.reduce((a, r) => a + r.amount, 0);
  const expenses = 9500;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 22 }}>
        {[{ label: "รายรับรวม", val: `${total.toLocaleString()}฿`, col: C.green }, { label: "ค่าใช้จ่าย", val: `${expenses.toLocaleString()}฿`, col: C.red }, { label: "กำไรสุทธิ", val: `${(total - expenses).toLocaleString()}฿`, col: C.amber }].map(i => (<div key={i.label} style={s.stat(i.col)}><div style={{ fontSize: 26, fontWeight: "bold", color: i.col }}>{i.val}</div><div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>{i.label}</div></div>))}
      </div>
      <div style={s.grid2}>
        <div style={s.card}>
          <div style={s.cardTitle}>บันทึกรายรับ</div>
          <input style={s.input} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <input style={s.input} placeholder="ชื่อนักเรียน" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input style={s.input} type="number" placeholder="จำนวนเงิน (บาท)" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
          <select style={s.select} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{["กลุ่ม", "เดี่ยว", "ออนไลน์", "Intensive"].map(t => <option key={t}>{t}</option>)}</select>
          <input style={s.input} placeholder="หมายเหตุ" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
          <button style={s.btn("p")} onClick={add}>+ บันทึก</button>
        </div>
        <div style={s.card}>
          <div style={s.cardTitle}>ประวัติรายรับ</div>
          <div style={{ maxHeight: 380, overflowY: "auto" }}>
            {income.map(r => (<div key={r.id} style={{ ...s.row, justifyContent: "space-between" }}><div><div style={{ fontSize: 13, fontWeight: "bold" }}>{r.name}</div><div style={{ fontSize: 11, color: C.muted }}>{r.date} · {r.note}</div></div><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ color: C.green, fontWeight: "bold" }}>+{r.amount.toLocaleString()}฿</span><button style={{ background: "none", border: "none", color: C.red, cursor: "pointer", fontSize: 16 }} onClick={() => setIncome(income.filter(x => x.id !== r.id))}>×</button></div></div>))}
            {income.length === 0 && <div style={{ textAlign: "center", color: C.muted, padding: 32 }}>ยังไม่มีรายการ</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════
export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem(SESSION_KEY));
  const [tab, setTab] = useState("groups");
  const [showChangePw, setShowChangePw] = useState(false);
  const [data, setData] = useState(loadData);

  // Auto-save on every data change
  useEffect(() => { saveData(data); }, [data]);

  const setGroups = (v) => setData(d => ({ ...d, groups: typeof v === "function" ? v(d.groups) : v }));
  const setStudents = (v) => setData(d => ({ ...d, students: typeof v === "function" ? v(d.students) : v }));
  const setMaterials = (v) => setData(d => ({ ...d, materials: typeof v === "function" ? v(d.materials) : v }));
  const setIncome = (v) => setData(d => ({ ...d, income: typeof v === "function" ? v(d.income) : v }));

  const logout = () => { localStorage.removeItem(SESSION_KEY); setLoggedIn(false); };

  if (!loggedIn) return <LoginScreen onLogin={() => setLoggedIn(true)} />;

  const tabs = [
    { id: "groups", label: "🏷 กลุ่มเรียน" },
    { id: "students", label: "👥 นักเรียน" },
    { id: "schedule", label: "📅 ตารางเรียน" },
    { id: "materials", label: "📁 สื่อการสอน" },
    { id: "income", label: "💰 รายรับ" },
  ];

  return (
    <div style={s.app}>
      <style>{`select option{background:#162840} ::-webkit-scrollbar{width:5px;height:5px} ::-webkit-scrollbar-track{background:#0B1929} ::-webkit-scrollbar-thumb{background:#1E3A5F;border-radius:3px} button:hover{opacity:0.85}`}</style>
      {showChangePw && <ChangePasswordModal onClose={() => setShowChangePw(false)} />}
      <div style={s.header}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, background: `linear-gradient(135deg,${C.green},${C.blue})`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: `0 0 14px rgba(0,230,118,0.35)` }}>⚗</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: "bold", letterSpacing: 1 }}>PATCH CHEM ACADEMY</div>
            <div style={{ fontSize: 10, color: C.green, letterSpacing: 2, textTransform: "uppercase" }}>ระบบจัดการสอนพิเศษเคมี · บ้านโป่ง ราชบุรี</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "8px 14px", border: `1px solid ${tab === t.id ? C.green : C.border}`, borderRadius: 6, background: tab === t.id ? `rgba(0,230,118,0.13)` : "transparent", color: tab === t.id ? C.green : C.muted, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>
              {t.label}
            </button>
          ))}
          <button onClick={() => setShowChangePw(true)} style={{ padding: "8px 12px", border: `1px solid ${C.border}`, borderRadius: 6, background: "transparent", color: C.muted, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>🔑</button>
          <button onClick={logout} style={{ padding: "8px 12px", border: `1px solid ${C.red}44`, borderRadius: 6, background: "transparent", color: C.red, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>ออก</button>
        </div>
      </div>
      <div style={s.main}>
        {tab === "groups" && <GroupsTab groups={data.groups} setGroups={setGroups} students={data.students} setStudents={setStudents} />}
        {tab === "students" && <StudentsTab students={data.students} setStudents={setStudents} groups={data.groups} />}
        {tab === "schedule" && <ScheduleTab groups={data.groups} />}
        {tab === "materials" && <MaterialsTab materials={data.materials} setMaterials={setMaterials} />}
        {tab === "income" && <IncomeTab income={data.income} setIncome={setIncome} />}
      </div>
    </div>
  );
}
