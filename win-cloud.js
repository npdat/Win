/* ===================== ☁ LƯU TRỮ ONLINE (Firebase Firestore) =====================
   Firebase Firestore (REST API – không cần SDK) lưu dữ liệu học tập của cả nhà.
   Mọi máy dùng chung MÃ LƯU TRỮ (= tên document) sẽ đọc/ghi cùng một bản dữ liệu
   (lịch sử làm bài + điểm tốt nhất của cả 4 mục). Dữ liệu vẫn lưu trên máy
   trước; đồng bộ online chỉ GỘP (bỏ trùng, giữ điểm cao nhất), không ghi đè.
   Cấu hình projectId/apiKey nằm ở win-config.js; luật bảo mật ở firestore.rules. */
window.WinCloud = (function () {
  const CODE_KEY = "win-hoc-tap:ma-luu-tru";
  const OLD_CODE_KEY = "khai-anh-doc-hieu-sync-ma";
  const KEYS = ["win-hoc-tap:lich-su", "ot1-best", "khaiAnh.anh.best", "khai-anh-doc-hieu-diem", "khai-anh-doc-hieu-lich-su",
    "win-olympic:lich-su", "win-olympic:best", "win-olympic:cau", "win-hoc-tap:xoa-lich-su"];
  const CAPS = { "win-hoc-tap:lich-su": 500, "khai-anh-doc-hieu-lich-su": 200, "win-olympic:lich-su": 500 };
  // Điểm tốt nhất của 4 mục: object không ghi thời gian từng đề nên không lọc theo
  // mốc như lịch sử – khi xoá ghi dấu vết theo khoá (xoa[key]); khoá nào có dấu vết
  // MỚI NHẤT thì bên đó quyết định nội dung (thiếu dữ liệu nghĩa là đã xoá → {}).
  const BEST_KEYS = ["ot1-best", "khaiAnh.anh.best", "khai-anh-doc-hieu-diem", "win-olympic:best"];
  const LIMIT = 900000; // Firestore giới hạn 1 MB mỗi document – giữ an toàn dưới 900.000 ký tự
  let timer = null, busy = false, queued = null, st = { st: "off" }, watchers = [];

  // MÃ LƯU TRỮ DUY NHẤT của cả nhà – CỐ ĐỊNH cho mọi máy, mọi trang.
  // (Bản cũ từng tự sinh mã riêng cho mỗi máy → mỗi máy một document riêng,
  // dữ liệu bị tách đôi; nay mã luôn là DEFAULT_CODE nên mọi máy dùng chung một chỗ.)
  const DEFAULT_CODE = "win-khaianh-hoc-tap-2026";
  function code() { return DEFAULT_CODE; }

  function readLocal() {
    const out = {};
    KEYS.forEach(k => { try { const raw = localStorage.getItem(k); if (raw) out[k] = JSON.parse(raw); } catch (e) {} });
    return out;
  }
  function applyLocal(doc) {
    KEYS.forEach(k => {
      if (!(k in doc) || doc[k] === undefined) return;
      try { localStorage.setItem(k, JSON.stringify(doc[k])); } catch (e) {}
    });
  }
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  // Khóa nhận dạng một lần làm bài: trùng app|testId|time = cùng một lần.
  // Dùng thay cho JSON đầy đủ, để bản còn chi tiết bài làm (detail) không bị
  // coi là bản ghi "mới" khi máy khác giữ bản đã cắt chi tiết để tiết kiệm dung lượng.
  function entryKey(x) {
    if (x && typeof x === "object" && x.time && x.app !== undefined && x.testId !== undefined) {
      return "e|" + x.app + "|" + x.testId + "|" + x.time;
    }
    return "j|" + JSON.stringify(x);
  }
  function mergeArr(a, b) {
    const at = {}, out = [];
    (a || []).concat(b || []).forEach(x => {
      let k; try { k = entryKey(x); } catch (e) { return; }
      const i = at[k];
      if (i === undefined) { at[k] = out.length; out.push(x); return; }
      if (x && x.detail && !(out[i] && out[i].detail)) out[i] = x; // giữ bản còn chi tiết
    });
    out.sort((x, y) => new Date((y && y.time) || 0) - new Date((x && x.time) || 0));
    return out;
  }
  function mergeVal(a, b) {
    if (Array.isArray(a) || Array.isArray(b)) return mergeArr(Array.isArray(a) ? a : [], Array.isArray(b) ? b : []);
    if (isObj(a) && isObj(b)) {
      const out = {};
      Object.keys(a).forEach(k => { out[k] = a[k]; });
      Object.keys(b).forEach(k => { out[k] = (k in a) ? mergeVal(a[k], b[k]) : b[k]; });
      return out;
    }
    if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
    return (a === undefined || a === null) ? b : a;
  }
  function mergeAll(remote, local, replace) {
    const out = {}, ks = {};
    [remote || {}, local || {}].forEach(o => Object.keys(o).forEach(k => { ks[k] = 1; }));
    (replace || []).forEach(k => { ks[k] = 1; });
    Object.keys(ks).forEach(k => {
      let v;
      if (replace && replace.indexOf(k) >= 0) {
        v = (k in local) ? local[k] : (Array.isArray(remote[k]) ? [] : (isObj(remote[k]) ? {} : undefined));
      } else if (k in remote && k in local) v = mergeVal(remote[k], local[k]);
      else if (k in remote) v = remote[k];
      else v = local[k];
      if (v !== undefined) out[k] = v;
    });
    // Dấu vết "xoá lịch sử": bỏ lần làm bài cũ hơn thời điểm đã xoá,
    // để dữ liệu cũ không tự quay lại từ máy khác hay tab đang đồng bộ dở.
    const xoa = out["win-hoc-tap:xoa-lich-su"];
    if (xoa && typeof xoa === "object") Object.keys(CAPS).forEach(k => {
      const t = Number(xoa[k]) || 0;
      if (t && Array.isArray(out[k])) out[k] = out[k].filter(e => !(e && e.time) || Date.parse(e.time) > t);
    });
    // Điểm tốt nhất: áp dụng dấu vết xoá theo khoá (BEST_KEYS) – điểm cũ không
    // sống lại từ máy khác sau khi trang chủ đã xoá lịch sử làm bài.
    if (xoa && typeof xoa === "object") BEST_KEYS.forEach(k => {
      const t = Number(xoa[k]) || 0;
      if (!t) return;
      const r = remote || {}, l = local || {};
      const rx = Number(((r["win-hoc-tap:xoa-lich-su"]) || {})[k]) || 0;
      const lx = Number(((l["win-hoc-tap:xoa-lich-su"]) || {})[k]) || 0;
      if (rx > lx) out[k] = r[k] !== undefined ? r[k] : {};
      else if (lx > rx) out[k] = l[k] !== undefined ? l[k] : {};
      // rx === lx: cả hai bên đã thấy lần xoá → GỘP bình thường (giữ điểm cao nhất)
    });
    Object.keys(CAPS).forEach(k => {
      if (!Array.isArray(out[k])) return;
      trimDetail(out[k]);
      if (out[k].length > CAPS[k]) out[k] = out[k].slice(0, CAPS[k]);
    });
    return out;
  }
  // Chi tiết bài làm (từng câu con trả lời + đáp án) giúp trang chủ xem lại bài.
  // Chỉ giữ cho các lần làm GẦN ĐÂY (tính theo tổng ký tự) để dữ liệu gọn;
  // điểm và số lần làm bài vẫn giữ đủ.
  const DETAIL_BUDGET = 90000;
  function trimDetail(list) {
    if (!Array.isArray(list)) return list;
    const rows = [];
    list.forEach((e, i) => { if (e && Array.isArray(e.detail) && e.detail.length) rows.push([Date.parse(e.time) || 0, i]); });
    if (rows.length < 2) return list;
    rows.sort((p, q) => q[0] - p[0] || q[1] - p[1]); // mới nhất trước
    let used = 0;
    for (const [, i] of rows) {
      used += JSON.stringify(list[i].detail).length;
      if (used > DETAIL_BUDGET) delete list[i].detail;
    }
    return list;
  }
  function shrink(doc) { // bớt phần cũ nhất nếu vượt giới hạn ký tự của Firestore
    let s = JSON.stringify(doc);
    const order = ["win-hoc-tap:lich-su", "khai-anh-doc-hieu-lich-su", "win-olympic:lich-su"];
    while (s.length > LIMIT) {
      let cut = false;
      // 1) bỏ chi tiết bài làm của lần CŨ nhất trước – vẫn giữ điểm & số lần làm bài
      let old = null;
      order.forEach(k => {
        const arr = doc[k];
        if (!Array.isArray(arr)) return;
        arr.forEach(e => {
          if (!e || !e.detail) return;
          const t = Date.parse(e.time) || 0;
          if (!old || t < old.t) old = { e, t };
        });
      });
      if (old) { delete old.e.detail; cut = true; }
      // 2) hết chi tiết thì mới bỏ luôn lần làm bài cũ nhất (như trước đây)
      if (!cut) for (const k of order) {
        if (Array.isArray(doc[k]) && doc[k].length > 30) { doc[k].pop(); cut = true; break; }
      }
      if (!cut) break;
      s = JSON.stringify(doc);
    }
    return doc;
  }
  /* ===== Firebase Firestore (REST API – không cần SDK) =====
     Document: winHocTap/{mã lưu trữ}, toàn bộ dữ liệu nằm trong field "data"
     (JSON string). projectId/apiKey lấy từ win-config.js. */
  function cfg() { return window.WIN_FIREBASE || {}; }
  function configured() {
    const c = cfg();
    return !!(c.projectId && c.apiKey && c.projectId.indexOf("YOUR_") !== 0);
  }
  function docUrl() {
    const c = cfg();
    return "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(c.projectId) +
      "/databases/(default)/documents/winHocTap/" + encodeURIComponent(code());
  }
  // Đọc dữ liệu trên Firestore. Trả về { data, etag }: etag (updateTime) giữ lại
  // làm điều kiện khi ghi, để nếu máy khác vừa ghi thì mình GỘP lại thay vì ghi đè.
  async function pull() {
    const res = await fetch(docUrl() + "?key=" + encodeURIComponent(cfg().apiKey), { cache: "no-store" });
    if (res.status === 404) return { data: {}, etag: "" }; // mã lưu trữ chưa có dữ liệu
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json().catch(() => null);
    if (!json || json.error) throw new Error((json && json.error && json.error.message) || "Invalid data from server");
    const raw = json.fields && json.fields.data && json.fields.data.stringValue;
    if (!raw) return { data: {}, etag: json.updateTime || "" };
    let data; try { data = JSON.parse(raw); } catch (e) { throw new Error("Invalid data from server"); }
    return { data: isObj(data) ? data : {}, etag: json.updateTime || "" };
  }
  // Ghi toàn bộ doc lên Firestore, kèm điều kiện updateTime (etag) từ lần đọc trước.
  // Trả false nếu máy khác vừa ghi/xoá giữa chừng → sync() sẽ đọc lại, GỘP rồi ghi tiếp.
  async function push(doc, etag) {
    const params = new URLSearchParams({ key: cfg().apiKey });
    if (etag) params.set("currentDocument.updateTime", etag);
    const res = await fetch(docUrl() + "?" + params.toString(), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: {
          data: { stringValue: JSON.stringify(doc) },
          updatedAt: { timestampValue: new Date().toISOString() }
        }
      }),
      cache: "no-store"
    });
    if (res.ok) return true;
    if (res.status === 409 || res.status === 404) return false; // 409: vừa bị máy khác ghi; 404: document vừa bị xoá
    const json = await res.json().catch(() => null);
    throw new Error((json && json.error && json.error.message) || "HTTP " + res.status);
  }
  // check "bao trùm" merged: máy khác có thể vừa ghi thêm nên không so sánh tuyệt đối
  function covers(remote, local) {
    if (local === undefined) return true;
    if (Array.isArray(local)) {
      if (!Array.isArray(remote)) return false;
      const set = new Set(remote.map(x => JSON.stringify(x)));
      return local.every(x => set.has(JSON.stringify(x)));
    }
    if (isObj(local)) {
      if (!isObj(remote)) return false;
      return Object.keys(local).every(k => covers(remote[k], local[k]));
    }
    if (typeof local === "number") return typeof remote === "number" && remote >= local;
    return JSON.stringify(remote) === JSON.stringify(local);
  }
  function setSt(s) { st = s; watchers.forEach(f => { try { f(st); } catch (e) {} }); }
  async function sync(opts) {
    opts = opts || {};
    if (!code()) { setSt({ st: "off" }); return st; }
    if (!configured()) { setSt({ st: "error", msg: "Chưa điền Firebase config vào win-config.js", at: Date.now() }); return st; }
    if (busy) { queued = opts; return st; }
    busy = true;
    let job = opts;
    try {
      do {
        queued = null;
        setSt({ st: "syncing" });
        try {
          let saved = false;
          // Nếu máy khác vừa ghi trong lúc mình đọc → push() trả false → đọc GỘP rồi ghi lại
          for (let attempt = 0; attempt < 3 && !saved; attempt++) {
            const remote = await pull();
            const merged = shrink(mergeAll(remote.data, readLocal(), job.replace));
            applyLocal(merged);
            // Không có gì để lưu: không ghi đè (tránh xoá dữ liệu trên server khi đọc tạm lỗi)
            if (!job.replace && Object.keys(merged).length === 0) { saved = true; break; }
            // Firestore đã có đủ dữ liệu này → không ghi lại
            if (!job.replace && covers(remote.data, merged)) { saved = true; break; }
            saved = await push(merged, remote.etag);
          }
          if (!saved) throw new Error("Máy chủ từ chối ghi dữ liệu (dữ liệu vừa thay đổi trên máy khác)");
          setSt({ st: "ok", at: Date.now() });
        } catch (e) {
          setSt({ st: "error", msg: String((e && e.message) || e), at: Date.now() });
        }
        job = queued;
      } while (job);
    } finally { busy = false; }
    return st;
  }
  // Chỉ ĐỌC bản mới từ máy khác rồi GỘP vào máy này, không đẩy gì lên.
  async function refresh() {
    if (!code() || busy || !configured()) return st;
    busy = true;
    try {
      const before = JSON.stringify(readLocal());
      applyLocal(mergeAll((await pull()).data, readLocal()));
      // Có dữ liệu mới → báo trang vẽ lại; không đổi trạng thái "đã đồng bộ"
      // (vì chưa đẩy gì lên, máy khác có thể chưa thấy dữ liệu mới của máy này)
      if (JSON.stringify(readLocal()) !== before && (st.st === "ok" || st.st === "idle")) {
        setSt({ st: st.st, at: st.at, tick: Date.now() });
      }
    } catch (e) { /* mạng yếu: giữ nguyên trạng thái, thử lại ở lần quay lại sau */ }
    finally { busy = false; }
    return st;
  }
  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(() => { sync(); }, ms || 1500);
  }
  function init() {
    try {
      // Buộc MỘT mã duy nhất: máy nào còn giữ mã riêng (bản cũ tự sinh mã) cũng
      // chuyển sang mã chung – dữ liệu local sẽ được GỘP lên document chung ở lần đồng bộ sau.
      localStorage.setItem(CODE_KEY, DEFAULT_CODE);
      localStorage.removeItem(OLD_CODE_KEY);
    } catch (e) {}
    setSt({ st: "idle" });
    if (code()) setTimeout(() => { sync(); }, 700);
    // Safari "đóng băng" tab ở nền: hẹn giờ bị gác nên đồng bộ bị bỏ lỡ, và trang đang mở
    // không thấy dữ liệu mới từ máy khác. Quay lại trang → đọc bản mới ngay.
    function pullNew(retry) {
      if (document.visibilityState !== "visible" || !code()) return;
      try { if (window.WinCapNhat) WinCapNhat.check("live"); } catch (e) {}
      if (st.st === "error") { if (retry) sync(); return; } // lần trước đẩy lỗi → thử đẩy lại khi người dùng quay về
      refresh();
    }
    document.addEventListener("visibilitychange", () => pullNew(true));
    window.addEventListener("pageshow", e => { if (e.persisted) pullNew(true); });
    window.addEventListener("online", () => { if (code()) sync(); });
    // Trang đang mở (thường là trang chủ) tự đọc bản mới định kỳ để thấy dữ liệu máy khác
    setInterval(() => pullNew(false), 90000);
  }
  function onChange(cb) { watchers.push(cb); }
  function status() { return st; }
  return { code, sync, refresh, schedule, init, onChange, status, trimDetail };
})();
/* =================== HẾT LƯU TRỮ ONLINE =================== */
