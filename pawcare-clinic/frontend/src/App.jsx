import { useEffect, useState } from "react";

const money = n => n == null ? "—" : n.toLocaleString("vi-VN") + " ₫";
const states = { BOOKED: "Đã đặt", CANCELLED: "Đã huỷ", COMPLETED: "Hoàn tất" };
const actions = { history: "Lịch sử", cancel: "Huỷ đơn", reschedule: "Đổi lịch", complete: "Thanh toán" };
const fields = form => Object.fromEntries(new FormData(form));

async function api(path, body) {
  const response = await fetch("/api/" + path, body && {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Không thể xử lý yêu cầu");
  return data;
}

function Report({data}) {
  return <div className="metrics">
    {["small","large"].map(type => {
      const item = data[type];
      return <div key={type}>{type.toUpperCase()} · Trống {item.free}
        <strong>{item.used}/{item.total} đã đặt</strong>
        <progress value={item.used} max={item.total}/>
      </div>;
    })}
    <div>Đã hoàn tất<strong>{data.completedCount} đơn</strong></div>
    <div>Giá gốc<strong>{money(data.totalPrice)}</strong></div>
    <div>Phí đổi<strong>{money(data.totalFee)}</strong></div>
    <div>Giảm giá<strong>{money(data.discount)}</strong></div>
    <div>Thực thu<strong>{money(data.finalAmount)}</strong></div>
  </div>;
}

export default function App() {
  const [today, setToday] = useState("");
  const [stays, setStays] = useState([]);
  const [query, setQuery] = useState("");
  const [report, setReport] = useState(null);
  const [panel, setPanel] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(task) {
    if (busy) return;
    setMessage(null);
    setBusy(true);
    try { await task(); }
    catch (error) { setMessage({error:true, text:error.message}); }
    finally { setBusy(false); }
  }

  async function refresh(filter, day) {
    const [rows, summary] = await Promise.all([api("stays?" + filter), api("report?date=" + day)]);
    setStays(rows);
    setQuery(filter);
    setReport(summary);
  }

  useEffect(() => {
    run(async () => {
      setToday((await api("health")).today);
      await refresh("", "2026-12-26");
    });
  }, []);

  function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = fields(form);
    run(async () => {
      const stay = await api("stays", {...body, nights:Number(body.nights)});
      form.reset();
      document.getElementById("filters").reset();
      await refresh("", report.date);
      setMessage({text:"Đã đặt đơn #" + stay.id + " · " + money(stay.totalPrice)});
    });
  }

  function filter(event) {
    event.preventDefault();
    const params = new URLSearchParams(fields(event.currentTarget));
    if (!params.get("status")) params.delete("status");
    run(() => refresh(params.toString(), report.date));
  }

  function open(stay, action) {
    run(async () => {
      const history = action === "history" ? await api("stays/" + stay.id + "/history") : [];
      setPanel({stay, action, history});
    });
  }

  function submit(event) {
    event.preventDefault();
    const body = fields(event.currentTarget);
    const {stay, action} = panel;
    run(async () => {
      const result = await api("stays/" + stay.id + "/" + action, body);
      setPanel(null);
      await refresh(query, report.date);
      const detail = action === "reschedule" ? " · Phí lần này " + money(result.fee)
        : action === "complete" ? " · Thực thu " + money(result.finalAmount) : "";
      setMessage({text:actions[action] + " thành công #" + stay.id + detail});
    });
  }

  return <main>
    <header><h1><span>✚</span> PawCare</h1><b>Ngày hệ thống · {today || "…"}</b></header>
    <h2>Quản lý lưu trú</h2>
    {message && <div role="alert" className={message.error ? "error" : "success"}>
      {message.text}<button onClick={() => setMessage(null)}>Đóng</button></div>}
    <section>
      <h3>Tạo đơn lưu trú</h3>
      <form onSubmit={create} className="create">
        <label>Thú cưng<input name="petName" placeholder="Tên thú cưng" required maxLength="100"/></label>
        <label>Chủ nuôi<input name="ownerName" placeholder="Tên chủ nuôi" required maxLength="100"/></label>
        <label>Loại chuồng<select name="kennelType">
          <option value="SMALL">SMALL · 200.000 ₫/đêm</option>
          <option value="LARGE">LARGE · 250.000 ₫/đêm</option>
        </select></label>
        <label>Ngày nhận<input name="checkInDate" type="date" min={today} defaultValue="2026-12-24" required/></label>
        <label>Số đêm<input name="nights" type="number" min="1" max="30" defaultValue="2" required/></label>
        <button disabled={busy || !report}>+ Đặt lịch</button>
      </form>
    </section>
    <section>
      <div className="row"><h3>Danh sách đơn · {stays.length}</h3>
        <form id="filters" onSubmit={filter}>
          <input name="petName" aria-label="Tên cần tìm" placeholder="Tìm theo tên thú cưng"/>
          <select aria-label="Trạng thái" name="status"><option value="">Tất cả trạng thái</option>
            {Object.entries(states).map(([key,label]) => <option value={key} key={key}>{label}</option>)}
          </select><button disabled={busy || !report}>Lọc</button>
        </form>
      </div>
      <div className="scroll"><table>
        <thead><tr>{["ID","Thú cưng / Chủ nuôi","Chuồng","Ngày nhận","Đêm","Giá gốc","Phí / Lần đổi","Giảm / Thực thu","Trạng thái","Thao tác"].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{stays.map(s => <tr key={s.id}>
          <td>#{s.id}</td><td><b>{s.petName}</b><small>{s.ownerName}</small></td>
          <td>{s.kennelType}</td><td>{s.checkInDate}</td><td>{s.nights}</td><td>{money(s.totalPrice)}</td>
          <td>{money(s.totalFee)}<small>{s.rescheduleCount} lần</small></td>
          <td>{money(s.discount)}<small>{money(s.finalAmount)}</small></td>
          <td><span title={s.status} className={s.status}>{states[s.status]}</span></td>
          <td><button className="link" disabled={busy} onClick={() => open(s,"history")}>Lịch sử</button>
            {s.status === "BOOKED" && ["reschedule","complete","cancel"].map(a =>
              <button key={a} className={"link " + a} disabled={busy} onClick={() => open(s,a)}>{actions[a]}</button>)}</td>
        </tr>)}</tbody>
      </table></div>
      {!stays.length && <p>{busy ? "Đang tải…" : "Không có đơn phù hợp."}</p>}
    </section>
    <section>
      <div className="row"><h3>Báo cáo ngày {report?.date}</h3>
        <form onSubmit={e => {
          e.preventDefault();
          const day = fields(e.currentTarget).date;
          run(() => refresh(query, day));
        }}>
          <input aria-label="Ngày báo cáo" name="date" type="date" defaultValue="2026-12-26" required/>
          <button disabled={busy}>Xem báo cáo</button>
        </form>
      </div>
      {report && <Report data={report}/>}
    </section>
    {panel && <dialog ref={el => { if (el && !el.open) el.showModal(); }}
      onCancel={e => {e.preventDefault(); if (!busy) setPanel(null);}}>
      <h3>{actions[panel.action]} · #{panel.stay.id} {panel.stay.petName}</h3>
      <p>Ngày nhận {panel.stay.checkInDate} · {panel.stay.nights} đêm</p>
      <form onSubmit={submit}>
        {panel.action === "history" && (panel.history.length ? panel.history.map(log =>
          <article key={log.id}><b>{log.oldDate} → {log.newDate}</b>
            <small>Đổi ngày {log.changedOn} · Báo trước {log.daysBefore} ngày · {money(log.fee)}</small>
          </article>) : <p>Chưa có lần đổi lịch nào.</p>)}
        {panel.action === "cancel" && <p>Bạn muốn huỷ đơn này?</p>}
        {panel.action === "reschedule" && <label>Ngày nhận mới<input name="newDate" type="date" required min={today}/></label>}
        {panel.action === "complete" && <label>Mã ưu đãi (tuỳ chọn)<input name="loyaltyCode" placeholder="PAW10 cho đơn từ 2 đêm"/></label>}
        {message?.error && <p className="error">{message.text}</p>}
        <div className="row"><button type="button" className="link" disabled={busy} onClick={() => {setPanel(null);setMessage(null);}}>Đóng</button>
          {panel.action !== "history" && <button disabled={busy}>Xác nhận</button>}</div>
      </form>
    </dialog>}
  </main>;
}
