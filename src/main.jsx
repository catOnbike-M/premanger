import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  FileText,
  Home,
  Hospital,
  MapPin,
  Menu,
  PackageCheck,
  Pill,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  UserRound,
  Users,
  X,
  Check,
  Phone,
  Copy,
  LogOut,
  LayoutDashboard,
  SlidersHorizontal,
} from "lucide-react";
import "./styles.css";
import { api, toViewPrescription } from "./api";

const rxList = [
  {
    id: "RX2026070200186",
    hospital: "上海市第一人民医院",
    dept: "心内科",
    doctor: "王建国",
    date: "2026-07-02 09:36",
    status: "配送中",
    type: "电子处方",
    total: "¥ 86.40",
    drugs: [
      ["苯磺酸氨氯地平片", "5mg × 14片", "每日1次，每次1片"],
      ["阿托伐他汀钙片", "20mg × 7片", "每晚1次，每次1片"],
    ],
  },
  {
    id: "RX2026061800742",
    hospital: "上海市第一人民医院",
    dept: "内分泌科",
    doctor: "李敏",
    date: "2026-06-18 14:12",
    status: "已完成",
    type: "慢病续方",
    total: "¥ 128.00",
    drugs: [["盐酸二甲双胍缓释片", "0.5g × 30片", "每日2次，每次1片"]],
  },
  {
    id: "RX2026052700319",
    hospital: "瑞金医院",
    dept: "呼吸科",
    doctor: "陈晓",
    date: "2026-05-27 10:20",
    status: "已完成",
    type: "电子处方",
    total: "¥ 45.60",
    drugs: [["孟鲁司特钠片", "10mg × 5片", "每晚1次，每次1片"]],
  },
];
const flow = [
  ["处方开具", "王建国医生已开具处方", "07-02 09:36"],
  ["药师审核", "赵倩药师审核通过", "07-02 09:48"],
  ["药房调剂", "国大药房（虹口店）完成配药", "07-02 10:15"],
  ["配送中", "顺丰医药配送 · SF143826719", "07-02 11:02"],
  ["患者签收", "请保持电话畅通", "预计今日 14:30"],
];

function Badge({ children, tone = "blue" }) {
  return (
    <span className={"badge " + tone}>
      <i></i>
      {children}
    </span>
  );
}
function Logo() {
  return (
    <div className="logo">
      <span>
        <Activity size={22} />
      </span>
      <div>
        安方流转<small>安全 · 高效 · 可追溯</small>
      </div>
    </div>
  );
}
function Top({ mode, setMode }) {
  return (
    <header>
      <Logo />
      <div className="mode-switch">
        <button
          className={mode === "patient" ? "active" : ""}
          onClick={() => setMode("patient")}
        >
          患者端
        </button>
        <button
          className={mode === "admin" ? "active" : ""}
          onClick={() => setMode("admin")}
        >
          管理端
        </button>
      </div>
      <div className="head-actions">
        <button className="icon-btn">
          <Bell size={19} />
          <b></b>
        </button>
        <button className="icon-btn">
          <CircleHelp size={19} />
        </button>
        <span className="avatar">张</span>
        <div className="user">
          张先生
          <small>
            {mode === "patient" ? "患者 · 138****6028" : "运营管理员"}
          </small>
        </div>
        <ChevronDown size={16} />
      </div>
    </header>
  );
}
function PatientSidebar() {
  return (
    <aside>
      <nav>
        <a className="on">
          <Home />
          首页
        </a>
        <a>
          <FileText />
          我的处方<span>3</span>
        </a>
        <a>
          <Truck />
          配送订单
        </a>
        <a>
          <UserRound />
          就诊人管理
        </a>
      </nav>
      <div className="side-help">
        <ShieldCheck />
        <strong>用药有疑问？</strong>
        <p>专业药师为您提供用药指导</p>
        <button>
          <Phone size={14} /> 咨询药师
        </button>
      </div>
      <nav className="bottom">
        <a>
          <Settings />
          设置
        </a>
        <a>
          <LogOut />
          退出登录
        </a>
      </nav>
    </aside>
  );
}
function PatientBottomNav() {
  return (
    <nav className="mobile-nav" aria-label="患者端导航">
      <button className="active"><Home /><span>首页</span></button>
      <button><FileText /><span>处方</span></button>
      <button><Truck /><span>配送</span></button>
      <button><UserRound /><span>我的</span></button>
    </nav>
  );
}
function Progress({ rx }) {
  const liveFlow = rx?.events?.length
    ? [
        ...rx.events.slice(-5).map((e) => [
          e.statusLabel,
          e.remark,
          e.eventTime?.replace("T", " ").slice(5, 16),
        ]),
        ...(rx.statusCode === "DELIVERING"
          ? [["患者签收", "请保持电话畅通", "等待签收"]]
          : []),
      ]
    : flow;
  return (
    <div className="progress">
      {liveFlow.map((x, i) => (
        <div className={"step " + (i < liveFlow.length - (rx?.statusCode === "DELIVERING" ? 1 : 0) ? "done" : "")} key={`${x[0]}-${i}`}>
          <div className="step-icon">
            {i < 4 ? <Check size={15} /> : <PackageCheck size={17} />}
          </div>
          <div>
            <strong>{x[0]}</strong>
            <p>{x[1]}</p>
            <small>{x[2]}</small>
          </div>
        </div>
      ))}
    </div>
  );
}
function RxDetail({ rx, onClose, onConfirm, busy }) {
  return (
    <div className="drawer">
      <div className="shade" onClick={onClose}></div>
      <section className="drawer-panel">
        <div className="drawer-head">
          <div>
            <small>处方详情</small>
            <h2>{rx.id}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="paper">
          <div className="paper-title">
            <div>
              <Hospital />
              <h3>{rx.hospital}</h3>
            </div>
            <Badge>{rx.status}</Badge>
          </div>
          <div className="meta-grid">
            <label>
              就诊科室<b>{rx.dept}</b>
            </label>
            <label>
              开方医生<b>{rx.doctor} 医生</b>
            </label>
            <label>
              处方类型<b>{rx.type}</b>
            </label>
            <label>
              开具时间<b>{rx.date}</b>
            </label>
          </div>
          <h4>Rp.</h4>
          {rx.drugs.map((d, i) => (
            <div className="drug" key={d[0]}>
              <span>{i + 1}</span>
              <div>
                <strong>{d[0]}</strong>
                <small>{d[1]}</small>
                <p>用法：{d[2]}，口服</p>
              </div>
            </div>
          ))}
          <div className="paper-foot">
            <span>药品费用</span>
            <b>{rx.total}</b>
          </div>
        </div>
        <h3 className="section-title">流转进度</h3>
        <Progress rx={rx} />
        {rx.statusCode === "DELIVERING" && (
          <button className="primary wide confirm-btn" onClick={() => onConfirm(rx)} disabled={busy}>
            <PackageCheck size={17} /> {busy ? "提交中…" : "确认收货"}
          </button>
        )}
        <button className="outline wide">
          <Copy size={16} /> 复制处方编号
        </button>
      </section>
    </div>
  );
}
function PatientPrototype() {
  const [selected, setSelected] = useState(null);
  return (
    <>
      <PatientSidebar />
      <main>
        <div className="welcome">
          <div>
            <p>上午好，张先生</p>
            <h1>守护健康，从每一张处方开始</h1>
            <span>您有 1 张处方正在配送中，预计今天送达</span>
          </div>
          <div className="health-icon">
            <Pill />
          </div>
        </div>
        <div className="stat-row">
          <div className="stat">
            <span className="sicon blue">
              <FileText />
            </span>
            <div>
              <small>全部处方</small>
              <b>
                3 <em>张</em>
              </b>
            </div>
          </div>
          <div className="stat">
            <span className="sicon orange">
              <Truck />
            </span>
            <div>
              <small>流转中</small>
              <b>
                1 <em>张</em>
              </b>
            </div>
          </div>
          <div className="stat">
            <span className="sicon green">
              <ClipboardCheck />
            </span>
            <div>
              <small>已完成</small>
              <b>
                2 <em>张</em>
              </b>
            </div>
          </div>
        </div>
        <section className="active-rx">
          <div className="section-head">
            <div>
              <Badge tone="orange">正在流转</Badge>
              <h2>当前处方</h2>
            </div>
            <button className="text-btn">
              查看全部 <ChevronRight />
            </button>
          </div>
          <div className="rx-overview">
            <div>
              <small>处方编号</small>
              <h3>{rxList[0].id}</h3>
              <p>
                <Hospital size={15} />
                {rxList[0].hospital} · {rxList[0].dept}
              </p>
            </div>
            <div className="divider"></div>
            <div>
              <small>开方医生</small>
              <h3>
                {rxList[0].doctor} <em>医生</em>
              </h3>
              <p>
                <Clock3 size={15} />
                {rxList[0].date}
              </p>
            </div>
            <div className="divider"></div>
            <div>
              <small>药品 / 金额</small>
              <h3>
                {rxList[0].drugs.length} <em>种药品</em> · {rxList[0].total}
              </h3>
              <p>医保支付 ¥ 52.80</p>
            </div>
            <button className="primary" onClick={() => setSelected(rxList[0])}>
              查看详情 <ChevronRight />
            </button>
          </div>
          <Progress />
        </section>
        <section className="recent">
          <div className="section-head">
            <h2>近期处方</h2>
            <button className="text-btn">
              全部处方 <ChevronRight />
            </button>
          </div>
          {rxList.slice(1).map((rx) => (
            <div className="rx-row" key={rx.id} onClick={() => setSelected(rx)}>
              <span className="sicon soft">
                <FileText />
              </span>
              <div className="grow">
                <div>
                  <strong>{rx.hospital}</strong>
                  <Badge tone="green">{rx.status}</Badge>
                </div>
                <p>
                  {rx.dept} · {rx.doctor}医生 · {rx.date.slice(0, 10)}
                </p>
              </div>
              <div className="drug-count">
                <b>{rx.drugs.length} 种药品</b>
                <small>{rx.total}</small>
              </div>
              <ChevronRight />
            </div>
          ))}
        </section>
      </main>
      <PatientBottomNav />
      {selected && <RxDetail rx={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function Patient() {
  const [prescriptions, setPrescriptions] = useState(rxList);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("正在连接处方服务…");

  const load = async () => {
    try {
      const data = await api.patientPrescriptions();
      setPrescriptions(data.map(toViewPrescription));
      setNotice("数据已与处方服务同步");
    } catch {
      setNotice("当前为离线演示数据，请启动 Java 服务体验完整流程");
    }
  };
  useEffect(() => { load(); }, []);

  const confirmReceipt = async (rx) => {
    setBusy(true);
    try {
      const updated = toViewPrescription(await api.confirmReceipt(rx.dbId, rx.version));
      setSelected(updated);
      await load();
      setNotice("收货成功，处方流转已完成");
    } catch (error) {
      setNotice(error.message);
    } finally { setBusy(false); }
  };

  const active = prescriptions.find((p) => !["COMPLETED", "已完成"].includes(p.statusCode || p.status)) || prescriptions[0];
  const completed = prescriptions.filter((p) => p.statusCode === "COMPLETED" || p.status === "已完成").length;
  if (!active) return null;
  return (
    <>
      <PatientSidebar />
      <main>
        <div className="welcome">
          <div><p>上午好，张先生</p><h1>守护健康，从每一张处方开始</h1><span>{active.status === "配送中" ? "您的处方正在配送中，预计今天送达" : `当前处方状态：${active.status}`}</span></div>
          <div className="health-icon"><Pill /></div>
        </div>
        <div className="sync-notice"><i></i>{notice}</div>
        <div className="stat-row">
          <div className="stat"><span className="sicon blue"><FileText /></span><div><small>全部处方</small><b>{prescriptions.length} <em>张</em></b></div></div>
          <div className="stat"><span className="sicon orange"><Truck /></span><div><small>流转中</small><b>{prescriptions.length - completed} <em>张</em></b></div></div>
          <div className="stat"><span className="sicon green"><ClipboardCheck /></span><div><small>已完成</small><b>{completed} <em>张</em></b></div></div>
        </div>
        <section className="active-rx">
          <div className="section-head"><div><Badge tone="orange">{active.status}</Badge><h2>当前处方</h2></div><button className="text-btn">查看全部 <ChevronRight /></button></div>
          <div className="rx-overview">
            <div><small>处方编号</small><h3>{active.id}</h3><p><Hospital size={15} />{active.hospital} · {active.dept}</p></div>
            <div className="divider"></div>
            <div><small>开方医生</small><h3>{active.doctor} <em>医生</em></h3><p><Clock3 size={15} />{active.date}</p></div>
            <div className="divider"></div>
            <div><small>药品 / 金额</small><h3>{active.drugs.length} <em>种药品</em> · {active.total}</h3><p>{active.diagnosis || "电子处方"}</p></div>
            <button className="primary" onClick={() => setSelected(active)}>查看详情 <ChevronRight /></button>
          </div>
          <Progress rx={active} />
        </section>
        <section className="recent">
          <div className="section-head"><h2>全部处方</h2><button className="text-btn" onClick={load}>刷新 <ChevronRight /></button></div>
          {prescriptions.filter((rx) => rx.id !== active.id).map((rx) => (
            <div className="rx-row" key={rx.id} onClick={() => setSelected(rx)}>
              <span className="sicon soft"><FileText /></span>
              <div className="grow"><div><strong>{rx.hospital}</strong><Badge tone={rx.status === "已完成" ? "green" : "blue"}>{rx.status}</Badge></div><p>{rx.dept} · {rx.doctor}医生 · {rx.date?.slice(0, 10)}</p></div>
              <div className="drug-count"><b>{rx.drugs.length} 种药品</b><small>{rx.total}</small></div><ChevronRight />
            </div>
          ))}
        </section>
      </main>
      <PatientBottomNav />
      {selected && <RxDetail rx={selected} onClose={() => setSelected(null)} onConfirm={confirmReceipt} busy={busy} />}
    </>
  );
}

const adminRx = [
  [
    "RX2026070200186",
    "张明远",
    "上海市第一人民医院",
    "王建国",
    "药房调剂",
    "4分12秒",
    "高血压",
  ],
  [
    "RX2026070200185",
    "周晓玲",
    "瑞金医院",
    "陈晓",
    "待审核",
    "6分38秒",
    "急诊",
  ],
  [
    "RX2026070200184",
    "李建国",
    "华山医院",
    "刘芳",
    "待配送",
    "12分20秒",
    "糖尿病",
  ],
  [
    "RX2026070200183",
    "许静",
    "上海市第一人民医院",
    "赵磊",
    "配送中",
    "28分06秒",
    "普通",
  ],
  [
    "RX2026070200182",
    "钱海",
    "第十人民医院",
    "孙杰",
    "异常",
    "43分17秒",
    "退回",
  ],
];
function AdminSidebar() {
  return (
    <aside className="admin-side">
      <nav>
        <label>工作台</label>
        <a className="on">
          <LayoutDashboard />
          总览
        </a>
        <a>
          <FileText />
          处方流转<span>12</span>
        </a>
        <a>
          <ClipboardCheck />
          审核工作台<span className="warn">5</span>
        </a>
        <label>资源管理</label>
        <a>
          <Hospital />
          医疗机构
        </a>
        <a>
          <Pill />
          合作药房
        </a>
        <a>
          <Truck />
          配送服务
        </a>
        <a>
          <Users />
          用户管理
        </a>
        <label>系统</label>
        <a>
          <Settings />
          系统设置
        </a>
      </nav>
      <div className="admin-profile">
        <span className="avatar">管</span>
        <div>
          系统管理员<small>admin@anfang.cn</small>
        </div>
        <ChevronDown />
      </div>
    </aside>
  );
}
function AdminPrototype() {
  const [filter, setFilter] = useState("全部");
  return (
    <>
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-title">
          <div>
            <h1>处方流转总览</h1>
            <p>实时监控全链路处方状态与运营效率</p>
          </div>
          <div>
            <button className="outline">
              <FileText /> 导出报表
            </button>
            <button className="primary">
              <ClipboardCheck /> 进入审核台
            </button>
          </div>
        </div>
        <div className="metric-grid">
          {[
            [FileText, "今日处方", "1,286", "12.5%", "blue"],
            [Clock3, "待审核", "37", "8.2%", "orange"],
            [Truck, "配送中", "164", "5.6%", "purple"],
            [Check, "今日完成", "1,048", "18.3%", "green"],
          ].map(([I, t, v, d, c]) => (
            <div className="metric" key={t}>
              <div>
                <span className={"sicon " + c}>
                  <I />
                </span>
                <Badge tone="green">↑ {d}</Badge>
              </div>
              <small>{t}</small>
              <h2>{v}</h2>
              <p>较昨日同时段</p>
            </div>
          ))}
        </div>
        <div className="admin-grid">
          <section className="flow-chart">
            <div className="section-head">
              <div>
                <h2>流转效率</h2>
                <p>今日各环节平均处理时长</p>
              </div>
              <select>
                <option>今日</option>
                <option>近7天</option>
              </select>
            </div>
            <div className="bars">
              {[
                ["医生开方", 2.4, 42],
                ["药师审核", 5.8, 76],
                ["药房调剂", 8.2, 92],
                ["等待配送", 4.6, 64],
                ["配送签收", 28.5, 84],
              ].map(([n, v, w]) => (
                <div key={n}>
                  <label>
                    {n}
                    <b>
                      {v} <em>分钟</em>
                    </b>
                  </label>
                  <span>
                    <i style={{ width: w + "%" }}></i>
                  </span>
                </div>
              ))}
            </div>
            <div className="target">
              <Check /> 全链路平均耗时 <b>49.5 分钟</b>
              <small>目标 ≤ 60分钟</small>
            </div>
          </section>
          <section className="alert-card">
            <div className="section-head">
              <div>
                <h2>异常预警</h2>
                <p>需及时关注的流转异常</p>
              </div>
              <Badge tone="red">3 项</Badge>
            </div>
            {[
              ["审核超时", "5 张处方等待超过 15 分钟", "立即处理"],
              ["配送异常", "2 个订单配送状态停滞", "查看订单"],
              ["处方退回", "今日退回率较昨日上升 2.1%", "查看原因"],
            ].map((x, i) => (
              <div className="alert-row" key={x[0]}>
                <span className={"alert-dot a" + i}>!</span>
                <div>
                  <b>{x[0]}</b>
                  <p>{x[1]}</p>
                </div>
                <button>
                  {x[2]} <ChevronRight />
                </button>
              </div>
            ))}
          </section>
        </div>
        <section className="table-card">
          <div className="section-head">
            <div>
              <h2>实时处方队列</h2>
              <p>数据每 30 秒自动刷新</p>
            </div>
            <div className="table-tools">
              <label>
                <Search />
                <input placeholder="搜索处方号 / 患者" />
              </label>
              <button className="outline">
                <SlidersHorizontal /> 筛选
              </button>
            </div>
          </div>
          <div className="tabs">
            {["全部", "待审核", "调剂中", "配送中", "异常"].map((x) => (
              <button
                key={x}
                className={filter === x ? "active" : ""}
                onClick={() => setFilter(x)}
              >
                {x}
                {x === "待审核" && <span>5</span>}
              </button>
            ))}
          </div>
          <table>
            <thead>
              <tr>
                <th>处方编号</th>
                <th>患者</th>
                <th>医疗机构 / 医生</th>
                <th>当前状态</th>
                <th>已用时</th>
                <th>标签</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {adminRx
                .filter(
                  (r) =>
                    filter === "全部" ||
                    (filter === "调剂中"
                      ? r[4] === "药房调剂"
                      : r[4] === filter),
                )
                .map((r, i) => (
                  <tr key={r[0]}>
                    <td>
                      <b>{r[0]}</b>
                      <small>
                        2026-07-02{" "}
                        {["09:36", "09:32", "09:28", "09:20", "09:08"][i]}
                      </small>
                    </td>
                    <td>
                      <b>{r[1]}</b>
                      <small>
                        138****{["6028", "1853", "9021", "4176", "3309"][i]}
                      </small>
                    </td>
                    <td>
                      <b>{r[2]}</b>
                      <small>{r[3]} 医生</small>
                    </td>
                    <td>
                      <Badge
                        tone={
                          r[4] === "异常"
                            ? "red"
                            : r[4] === "待审核"
                              ? "orange"
                              : r[4] === "配送中"
                                ? "purple"
                                : "blue"
                        }
                      >
                        {r[4]}
                      </Badge>
                    </td>
                    <td>
                      <b>{r[5]}</b>
                    </td>
                    <td>
                      <span className="tag">{r[6]}</span>
                    </td>
                    <td>
                      <button className="row-action">
                        处理 <ChevronRight />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}

const nextAction = {
  PENDING_REVIEW: ["APPROVE", "审核通过"],
  REVIEW_APPROVED: ["START_DISPENSING", "开始调剂"],
  DISPENSING: ["COMPLETE_DISPENSING", "完成调剂"],
  READY_FOR_DELIVERY: ["SHIP", "配送出库"],
};

function Admin() {
  const [filter, setFilter] = useState("全部");
  const [keyword, setKeyword] = useState("");
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ total: 0, pendingReview: 0, dispensing: 0, delivering: 0, completed: 0, abnormal: 0 });
  const [message, setMessage] = useState("正在连接 Java 服务…");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      const [list, dashboard] = await Promise.all([api.adminPrescriptions(), api.dashboard()]);
      setRows(list.map(toViewPrescription));
      setSummary(dashboard);
      setMessage(`已同步 ${list.length} 张处方`);
    } catch {
      setRows(adminRx.map((r, i) => ({ dbId: i + 1, id: r[0], patientName: r[1], patientPhone: "138****6028", hospital: r[2], doctor: r[3], status: r[4], statusCode: "OFFLINE", date: "2026-07-02 09:36", diagnosis: r[6], version: 0 })));
      setSummary({ total: 5, pendingReview: 1, dispensing: 1, delivering: 1, completed: 1, abnormal: 1 });
      setMessage("当前为离线数据，请启动 Java 服务体验状态流转");
    }
  };
  useEffect(() => { load(); }, []);

  const process = async (rx) => {
    const config = nextAction[rx.statusCode];
    if (!config) return;
    setBusyId(rx.dbId);
    try {
      const extra = config[0] === "SHIP" ? { carrierName: "顺丰医药配送", trackingNo: `SF${Date.now().toString().slice(-9)}` } : {};
      await api.action(rx.dbId, config[0], rx.version, extra);
      setMessage(`${rx.id}：${config[1]}成功`);
      await load();
    } catch (error) { setMessage(error.message); }
    finally { setBusyId(null); }
  };

  const visibleRows = rows.filter((r) => (filter === "全部" || r.status === filter || (filter === "异常" && r.status.includes("失败"))) && (!keyword || r.id.includes(keyword) || r.patientName?.includes(keyword)));
  const metrics = [[FileText,"全部处方",summary.total,"blue"],[Clock3,"待审核",summary.pendingReview,"orange"],[Truck,"配送中",summary.delivering,"purple"],[Check,"已完成",summary.completed,"green"]];

  return (
    <>
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-title"><div><h1>处方流转总览</h1><p>真实 API 驱动的处方审核、调剂与配送演示</p></div><div><button className="outline" onClick={load}><Activity /> 刷新数据</button><button className="primary"><ClipboardCheck /> 审核工作台</button></div></div>
        <div className="admin-sync"><i></i>{message}</div>
        <div className="metric-grid">{metrics.map(([I,t,v,c]) => <div className="metric" key={t}><div><span className={`sicon ${c}`}><I /></span><Badge tone="green">实时</Badge></div><small>{t}</small><h2>{v}</h2><p>来自处方服务实时统计</p></div>)}</div>
        <div className="admin-grid">
          <section className="flow-chart"><div className="section-head"><div><h2>MVP 流转链路</h2><p>服务端状态机控制合法操作</p></div><Badge tone="green">服务正常</Badge></div><div className="workflow-strip">{["药师审核","药房调剂","配送出库","患者签收"].map((x,i)=><React.Fragment key={x}><div><span>{i+1}</span><b>{x}</b></div>{i<3&&<ChevronRight />}</React.Fragment>)}</div><div className="target"><ShieldCheck /> 非法状态转换由服务端拒绝 <b>全程留痕</b></div></section>
          <section className="alert-card"><div className="section-head"><div><h2>待办提醒</h2><p>需要运营人员关注的处方</p></div><Badge tone={summary.abnormal ? "red" : "green"}>{summary.abnormal} 项异常</Badge></div><div className="alert-row"><span className="alert-dot">!</span><div><b>待审核处方</b><p>当前有 {summary.pendingReview} 张处方等待药师审核</p></div></div><div className="alert-row"><span className="alert-dot a1">!</span><div><b>调剂任务</b><p>当前有 {summary.dispensing} 张处方正在调剂</p></div></div></section>
        </div>
        <section className="table-card">
          <div className="section-head"><div><h2>实时处方队列</h2><p>点击处理可推动真实后端状态流转</p></div><div className="table-tools"><label><Search /><input value={keyword} onChange={(e)=>setKeyword(e.target.value)} placeholder="搜索处方号 / 患者" /></label><button className="outline"><SlidersHorizontal /> 筛选</button></div></div>
          <div className="tabs">{["全部","待审核","调剂中","配送中","异常"].map(x=><button key={x} className={filter===x?"active":""} onClick={()=>setFilter(x)}>{x}{x==="待审核"&&<span>{summary.pendingReview}</span>}</button>)}</div>
          <table><thead><tr><th>处方编号</th><th>患者</th><th>医疗机构 / 医生</th><th>当前状态</th><th>更新时间</th><th>诊断</th><th>操作</th></tr></thead>
            <tbody>{visibleRows.map((r)=><tr key={r.id}><td><b>{r.id}</b><small>{r.date}</small></td><td><b>{r.patientName}</b><small>{r.patientPhone}</small></td><td><b>{r.hospital}</b><small>{r.doctor} 医生</small></td><td><Badge tone={r.status.includes("失败")||r.status.includes("驳回")?"red":r.status==="待审核"?"orange":r.status==="配送中"?"purple":r.status==="已完成"?"green":"blue"}>{r.status}</Badge></td><td><b>{r.date?.slice(5)}</b></td><td><span className="tag">{r.diagnosis}</span></td><td>{nextAction[r.statusCode]?<button className="row-action" disabled={busyId===r.dbId} onClick={()=>process(r)}>{busyId===r.dbId?"处理中…":nextAction[r.statusCode][1]} <ChevronRight /></button>:<span className="muted-action">{r.statusCode==="DELIVERING"?"等待签收":"—"}</span>}</td></tr>)}</tbody>
          </table>
        </section>
      </main>
    </>
  );
}
function App() {
  const [mode, setMode] = useState("patient");
  return (
    <div className={"app " + mode}>
      <Top mode={mode} setMode={setMode} />
      {mode === "patient" ? <Patient /> : <Admin />}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
