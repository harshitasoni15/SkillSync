import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, BriefcaseBusiness, Columns3, CalendarDays, ChartNoAxesCombined,
  Settings as SettingsIcon, Search, Plus, Menu, X, Building2, MapPin, Clock3,
  MoreHorizontal, ChevronLeft, ChevronRight, Trash2, Pencil, ExternalLink,
  CheckCircle2, CircleAlert, Sun, Moon, User, Mail, Save
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import api from "./services/api";

const STATUSES = ["Applied", "Assessment", "Interview", "Offered", "Rejected", "Withdrawn"];
const BOARD_STATUSES = ["Applied", "Assessment", "Interview", "Offered", "Rejected"];
const JOB_TYPES = ["Internship", "Full-time", "Part-time", "Contract"];
const WORK_MODES = ["Remote", "Hybrid", "On-site"];
const PRIORITIES = ["Low", "Medium", "High"];

const emptyForm = {
  companyName: "", jobRole: "", status: "Applied", applicationDate: new Date().toISOString().slice(0, 10),
  companyWebsite: "", jobDescription: "", jobUrl: "", jobType: "Full-time", location: "",
  workMode: "On-site", salary: "", priority: "Medium", interviewDate: "", followUpDate: "", notes: ""
};

const statusColors = {
  Applied: "blue", Assessment: "purple", Interview: "amber", Offered: "green", Rejected: "red", Withdrawn: "slate"
};

function formatDate(value, options = {}) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", options).format(new Date(value));
}

function initials(name = "") {
  return name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase() || "CO";
}

function StatusBadge({ status }) {
  return <span className={`status-badge ${statusColors[status] || "slate"}`}><i />{status}</span>;
}

function PriorityBadge({ priority }) {
  return <span className={`priority-badge ${priority?.toLowerCase()}`}>{priority}</span>;
}

function LoadingSpinner() {
  return <div className="loading-state"><span className="spinner" /><span>Loading...</span></div>;
}

function EmptyState({ title, text, action }) {
  return <div className="empty-state"><BriefcaseBusiness size={28} /><h3>{title}</h3><p>{text}</p>{action}</div>;
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [message, onClose]);
  if (!message) return null;
  return (
    <div className={`toast ${type}`}>
      {type === "success" ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}
      <span>{message}</span>
      <button onClick={onClose}><X size={16} /></button>
    </div>
  );
}

function Sidebar({ open, setOpen }) {
  const items = [
    ["/", LayoutDashboard, "Dashboard"],
    ["/applications", BriefcaseBusiness, "Applications"],
    ["/kanban", Columns3, "Kanban Board"],
    ["/calendar", CalendarDays, "Calendar"],
    ["/analytics", ChartNoAxesCombined, "Analytics"],
    ["/settings", SettingsIcon, "Settings"],
  ];
  return (
    <>
      {open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">S</div>
          <span>SkillSync</span>
          <button className="sidebar-close" onClick={() => setOpen(false)}><X size={18} /></button>
        </div>
        <nav>
          {items.map(([path, Icon, label]) => (
            <NavLink key={path} to={path} end={path === "/"} onClick={() => setOpen(false)}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="profile-avatar">AS</div>
          <div><strong>Alex Smith</strong><span>Job seeker</span></div>
        </div>
      </aside>
    </>
  );
}

function Navbar({ title, search, setSearch, onAdd, setSidebar }) {
  return (
    <header className="navbar">
      <div className="navbar-title">
        <button className="menu-button" onClick={() => setSidebar(true)}><Menu size={20} /></button>
        <h1>{title}</h1>
      </div>
      <div className="navbar-actions">
        <label className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." /></label>
        <button className="primary-button" onClick={onAdd}><Plus size={18} /><span>Add Application</span></button>
        <div className="top-avatar">AS</div>
      </div>
    </header>
  );
}

function Layout({ children, title, search, setSearch, onAdd }) {
  const [sidebar, setSidebar] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar open={sidebar} setOpen={setSidebar} />
      <main className="main-area">
        <Navbar title={title} search={search} setSearch={setSearch} onAdd={onAdd} setSidebar={setSidebar} />
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
      <div><span>{label}</span><strong>{value}</strong></div>
    </div>
  );
}

function Dashboard({ onView, onAdd }) {
  const [stats, setStats] = useState({ totalApplications: 0, applied: 0, interviews: 0, offers: 0 });
  const [recent, setRecent] = useState([]);
  const [activity, setActivity] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/dashboard/stats"), api.get("/dashboard/recent"), api.get("/dashboard/activity"),
      api.get("/analytics"), api.get("/events")
    ]).then(([statsRes, recentRes, activityRes, analyticsRes, eventsRes]) => {
      setStats(statsRes.data.data);
      setRecent(recentRes.data.data);
      setActivity(activityRes.data.data);
      setStatusData(Object.entries(analyticsRes.data.data.byStatus).map(([name, value]) => ({ name, value })));
      setEvents(eventsRes.data.data.filter((event) => event.upcoming).slice(0, 4));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  const colors = { Applied: "#6366F1", Assessment: "#8B5CF6", Interview: "#F59E0B", Offered: "#10B981", Rejected: "#EF4444" };

  return (
    <>
      <section className="welcome">
        <div><h2>Good morning, welcome back!</h2><p>Here is the latest overview of your job search journey.</p></div>
        <button className="secondary-button" onClick={onAdd}><Plus size={17} /> Add application</button>
      </section>
      <div className="stats-grid">
        <StatCard label="Total Applications" value={stats.totalApplications} icon={BriefcaseBusiness} tone="indigo" />
        <StatCard label="Applied" value={stats.applied} icon={Clock3} tone="blue" />
        <StatCard label="Interviews" value={stats.interviews} icon={CalendarDays} tone="amber" />
        <StatCard label="Offers" value={stats.offers} icon={CheckCircle2} tone="green" />
      </div>
      <div className="dashboard-grid">
        <section className="card activity-card">
          <div className="card-header"><div><h3>Application activity</h3><p>Applications submitted over time</p></div></div>
          {activity.length ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={activity}>
                <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366F1" stopOpacity={0.25}/><stop offset="95%" stopColor="#6366F1" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F7" />
                <XAxis dataKey="date" tickFormatter={(v) => formatDate(v, { month: "short", day: "numeric" })} stroke="#94A3B8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2.5} fill="url(#area)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyState title="No activity yet" text="Add applications to see your progress over time." />}
        </section>
        <section className="card breakdown-card">
          <div className="card-header"><div><h3>Status breakdown</h3><p>Current application pipeline</p></div></div>
          {statusData.length ? (
            <div className="pie-layout">
              <ResponsiveContainer width="100%" height={190}>
                <PieChart><Pie data={statusData} innerRadius={52} outerRadius={78} paddingAngle={3} dataKey="value">
                  {statusData.map((entry) => <Cell key={entry.name} fill={colors[entry.name]} />)}
                </Pie><Tooltip /></PieChart>
              </ResponsiveContainer>
              <div className="chart-legend">{statusData.map((item) => <span key={item.name}><i style={{ background: colors[item.name] }} />{item.name}<strong>{item.value}</strong></span>)}</div>
            </div>
          ) : <EmptyState title="No status data" text="Application statuses will appear here." />}
        </section>
        <section className="card recent-card">
          <div className="card-header"><div><h3>Recent applications</h3><p>Your latest activity</p></div><button className="text-button" onClick={() => onView("/applications")}>View all</button></div>
          {recent.length ? (
            <div className="recent-list">
              {recent.map((item) => (
                <button className="recent-row" key={item._id} onClick={() => onView(`/applications/${item._id}`)}>
                  <div className="company-logo">{initials(item.companyName)}</div>
                  <div className="recent-company"><strong>{item.companyName}</strong><span>{item.jobRole}</span></div>
                  <span className="recent-date">{formatDate(item.applicationDate, { month: "short", day: "numeric", year: "numeric" })}</span>
                  <StatusBadge status={item.status} />
                </button>
              ))}
            </div>
          ) : <EmptyState title="No applications" text="Your recent applications will appear here." />}
        </section>
        <section className="card events-card">
          <div className="card-header"><div><h3>Upcoming events</h3><p>Interviews and follow-ups</p></div><CalendarDays size={18} /></div>
          {events.length ? (
            <div className="event-list">
              {events.map((event) => (
                <button key={event.id} onClick={() => onView(`/applications/${event.applicationId}`)}>
                  <div className={`event-date ${event.type === "Interview" ? "interview" : "followup"}`}><strong>{formatDate(event.date, { day: "2-digit" })}</strong><span>{formatDate(event.date, { month: "short" })}</span></div>
                  <div><strong>{event.companyName}</strong><span>{event.type} · {event.jobRole}</span></div>
                </button>
              ))}
            </div>
          ) : <EmptyState title="No upcoming events" text="Schedule an interview or follow-up." />}
        </section>
      </div>
    </>
  );
}

function ApplicationModal({ application, onClose, onSaved, onDeleted }) {
  const [form, setForm] = useState(application ? { ...application, applicationDate: application.applicationDate?.slice(0, 10), interviewDate: application.interviewDate?.slice(0, 10) || "", followUpDate: application.followUpDate?.slice(0, 10) || "" } : emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event) => {
    event.preventEvent?.();
    event.preventDefault();
    setSaving(true); setError("");
    try {
      const payload = { ...form, interviewDate: form.interviewDate || null, followUpDate: form.followUpDate || null };
      const response = application
        ? await api.put(`/applications/${application._id}`, payload)
        : await api.post("/applications", payload);
      onSaved(response.data.data, application ? "updated" : "created");
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  };
  const remove = async () => {
    if (!application || !window.confirm(`Delete ${application.companyName} application?`)) return;
    setSaving(true);
    try { await api.delete(`/applications/${application._id}`); onDeleted(application._id); }
    catch (err) { setError(err.message); } finally { setSaving(false); }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><div><h2>{application ? "Application details" : "Add application"}</h2><p>{application ? "View or update application information" : "Track a new opportunity"}</p></div><button onClick={onClose}><X size={20} /></button></div>
        <form onSubmit={submit}>
          {error && <div className="form-error"><CircleAlert size={17} />{error}</div>}
          <div className="form-grid">
            <label>Company Name <b>*</b><input required value={form.companyName} onChange={(e) => update("companyName", e.target.value)} placeholder="e.g. Google" /></label>
            <label>Job Role <b>*</b><input required value={form.jobRole} onChange={(e) => update("jobRole", e.target.value)} placeholder="e.g. Software Engineer" /></label>
            <label>Status<select value={form.status} onChange={(e) => update("status", e.target.value)}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Application Date <b>*</b><input required type="date" value={form.applicationDate || ""} onChange={(e) => update("applicationDate", e.target.value)} /></label>
            <label>Company Website<input type="url" value={form.companyWebsite || ""} onChange={(e) => update("companyWebsite", e.target.value)} placeholder="https://" /></label>
            <label>Job Posting URL<input type="url" value={form.jobUrl || ""} onChange={(e) => update("jobUrl", e.target.value)} placeholder="https://" /></label>
            <label>Job Type<select value={form.jobType} onChange={(e) => update("jobType", e.target.value)}>{JOB_TYPES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Location<input value={form.location || ""} onChange={(e) => update("location", e.target.value)} placeholder="City or region" /></label>
            <label>Work Mode<select value={form.workMode} onChange={(e) => update("workMode", e.target.value)}>{WORK_MODES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Salary / Stipend<input value={form.salary || ""} onChange={(e) => update("salary", e.target.value)} placeholder="e.g. ₹25k/month" /></label>
            <label>Priority<select value={form.priority} onChange={(e) => update("priority", e.target.value)}>{PRIORITIES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Interview Date<input type="date" value={form.interviewDate || ""} onChange={(e) => update("interviewDate", e.target.value)} /></label>
            <label>Follow-up Date<input type="date" value={form.followUpDate || ""} onChange={(e) => update("followUpDate", e.target.value)} /></label>
            <label className="full-field">Job Description<textarea rows={3} value={form.jobDescription || ""} onChange={(e) => update("jobDescription", e.target.value)} /></label>
            <label className="full-field">Notes<textarea rows={3} value={form.notes || ""} onChange={(e) => update("notes", e.target.value)} /></label>
          </div>
          <div className="modal-footer">
            {application && <button type="button" className="danger-button" onClick={remove} disabled={saving}><Trash2 size={17} />Delete</button>}
            <div><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving..." : application ? "Save changes" : "Add application"}</button></div>
          </div>
        </form>
      </div>
    </div>
  );
}

function Applications({ search, onEdit, onAdd, refreshToken }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [jobType, setJobType] = useState("");
  const [sort, setSort] = useState("date");

  useEffect(() => {
    setLoading(true);
    const params = { search, status, priority, jobType, sort: sort === "company" ? "company" : "date", limit: 100 };
    api.get("/applications", { params }).then((response) => setApplications(response.data.data)).finally(() => setLoading(false));
  }, [search, status, priority, jobType, sort, refreshToken]);

  return (
    <section className="applications-page">
      <div className="page-heading"><div><h2>My Applications</h2><p>Manage and track every opportunity</p></div><button className="primary-button" onClick={onAdd}><Plus size={17} />Add application</button></div>
      <div className="filter-bar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}><option value="">All priorities</option>{PRIORITIES.map((item) => <option key={item}>{item}</option>)}</select>
        <select value={jobType} onChange={(e) => setJobType(e.target.value)}><option value="">All job types</option>{JOB_TYPES.map((item) => <option key={item}>{item}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="date">Sort: Application date</option><option value="company">Sort: Company name</option></select>
      </div>
      <div className="card table-card">
        {loading ? <LoadingSpinner /> : applications.length ? (
          <div className="table-wrap"><table><thead><tr><th>Company</th><th>Role</th><th>Date</th><th>Status</th><th>Priority</th><th>Location</th><th /></tr></thead><tbody>
            {applications.map((item) => (
              <tr key={item._id} onClick={() => onEdit(item)}>
                <td><div className="table-company"><div className="company-logo">{initials(item.companyName)}</div><strong>{item.companyName}</strong></div></td>
                <td>{item.jobRole}</td><td>{formatDate(item.applicationDate, { month: "short", day: "numeric", year: "numeric" })}</td>
                <td><StatusBadge status={item.status} /></td><td><PriorityBadge priority={item.priority} /></td><td>{item.location || "—"}</td>
                <td><button className="icon-button" onClick={(event) => { event.stopPropagation(); onEdit(item); }}><MoreHorizontal size={18} /></button></td>
              </tr>
            ))}
          </tbody></table></div>
        ) : <EmptyState title="No applications found" text="Try changing filters or add a new application." action={<button className="primary-button" onClick={onAdd}><Plus size={17} />Add application</button>} />}
      </div>
    </section>
  );
}

function Kanban({ onEdit, refreshToken }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get("/applications", { params: { limit: 100 } }).then((response) => setApplications(response.data.data)).finally(() => setLoading(false));
  };
  useEffect(load, [refreshToken]);

  const moveCard = async (id, status) => {
    const current = applications.find((item) => item._id === id);
    if (!current || current.status === status) return;
    setApplications((items) => items.map((item) => item._id === id ? { ...item, status } : item));
    try { await api.patch(`/applications/${id}/status`, { status }); } catch { load(); }
  };

  if (loading) return <LoadingSpinner />;
  return (
    <section className="kanban-page">
      <div className="page-heading"><div><h2>Kanban Board</h2><p>Drag applications across stages</p></div></div>
      <div className="kanban-board">
        {BOARD_STATUSES.map((status) => {
          const cards = applications.filter((item) => item.status === status);
          return (
            <div className="kanban-column" key={status} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveCard(event.dataTransfer.getData("text/application-id"), status)}>
              <div className="kanban-header"><div><i className={statusColors[status]} /><strong>{status}</strong></div><span>{cards.length}</span></div>
              <div className="kanban-cards">
                {cards.map((item) => (
                  <article className="kanban-card" key={item._id} draggable onDragStart={(event) => event.dataTransfer.setData("text/application-id", item._id)} onClick={() => onEdit(item)}>
                    <div className="kanban-card-top"><div className="company-logo small">{initials(item.companyName)}</div><PriorityBadge priority={item.priority} /></div>
                    <h3>{item.companyName}</h3><p>{item.jobRole}</p>
                    <div className="kanban-meta"><span><Clock3 size={14} />{formatDate(item.applicationDate, { month: "short", day: "numeric" })}</span>{item.location && <span><MapPin size={14} />{item.location}</span>}</div>
                  </article>
                ))}
                {!cards.length && <div className="kanban-empty">Drop applications here</div>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function CalendarPage({ onView }) {
  const [events, setEvents] = useState([]);
  const [month, setMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/events").then((response) => setEvents(response.data.data)).finally(() => setLoading(false));
  }, []);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = index - startOffset + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  const eventForDay = (day) => events.filter((event) => {
    const date = new Date(event.date);
    return date.getFullYear() === year && date.getMonth() === monthIndex && date.getDate() === day;
  });
  const upcoming = events.filter((event) => event.upcoming).slice(0, 8);

  if (loading) return <LoadingSpinner />;
  return (
    <section className="calendar-page">
      <div className="page-heading"><div><h2>Calendar</h2><p>Interviews, follow-ups and key dates</p></div></div>
      <div className="calendar-layout">
        <div className="card calendar-card">
          <div className="calendar-toolbar"><button onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}><ChevronLeft size={18} /></button><h3>{formatDate(month, { month: "long", year: "numeric" })}</h3><button onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}><ChevronRight size={18} /></button></div>
          <div className="calendar-week">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day) => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid">{cells.map((day, index) => (
            <div className={`calendar-cell ${day ? "" : "muted"} ${day === new Date().getDate() && monthIndex === new Date().getMonth() && year === new Date().getFullYear() ? "today" : ""}`} key={index}>
              {day && <><span className="day-number">{day}</span>{eventForDay(day).map((event) => <button key={event.id} className={`calendar-event ${event.type.toLowerCase().replace("-", "")}`} onClick={() => onView(`/applications/${event.applicationId}`)}>{event.companyName}</button>)}</>}
            </div>
          ))}</div>
        </div>
        <aside className="card agenda-card"><div className="card-header"><div><h3>Upcoming</h3><p>{upcoming.length} scheduled events</p></div></div>
          {upcoming.length ? upcoming.map((event) => (
            <button className="agenda-item" key={event.id} onClick={() => onView(`/applications/${event.applicationId}`)}>
              <div className={`event-dot ${event.type.toLowerCase().replace("-", "")}`} /><div><strong>{event.companyName}</strong><span>{event.type} · {event.jobRole}</span><small>{formatDate(event.date, { weekday: "short", month: "short", day: "numeric" })}</small></div>
            </button>
          )) : <EmptyState title="No upcoming events" text="Scheduled dates will appear here." />}
        </aside>
      </div>
    </section>
  );
}

function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get("/analytics").then((response) => setData(response.data.data)).finally(() => setLoading(false)); }, []);
  if (loading) return <LoadingSpinner />;
  if (!data) return <EmptyState title="Analytics unavailable" text="Unable to load analytics." />;
  const statusData = Object.entries(data.byStatus).map(([name, value]) => ({ name, value }));
  const jobData = Object.entries(data.byJobType).map(([name, value]) => ({ name, value }));
  const priorityData = Object.entries(data.byPriority).map(([name, value]) => ({ name, value }));
  const colors = ["#6366F1", "#8B5CF6", "#F59E0B", "#10B981", "#EF4444", "#94A3B8"];

  return (
    <section className="analytics-page">
      <div className="page-heading"><div><h2>Analytics</h2><p>Insights from your application activity</p></div></div>
      <div className="stats-grid analytics-stats">
        <StatCard label="Total Applications" value={data.total} icon={BriefcaseBusiness} tone="indigo" />
        <StatCard label="Interview Conversion" value={`${data.interviewConversionRate}%`} icon={CalendarDays} tone="amber" />
        <StatCard label="Offer Conversion" value={`${data.offerConversionRate}%`} icon={CheckCircle2} tone="green" />
      </div>
      {data.total ? (
        <div className="analytics-grid">
          <div className="card chart-card"><div className="card-header"><div><h3>Applications by status</h3><p>Current pipeline distribution</p></div></div><ResponsiveContainer width="100%" height={260}><BarChart data={statusData}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" fontSize={12} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" radius={[6,6,0,0]}>{statusData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Bar></BarChart></ResponsiveContainer></div>
          <div className="card chart-card"><div className="card-header"><div><h3>Applications by job type</h3><p>Role type distribution</p></div></div><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={jobData} innerRadius={55} outerRadius={85} dataKey="value" nameKey="name" paddingAngle={3}>{jobData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
          <div className="card chart-card wide"><div className="card-header"><div><h3>Applications over time</h3><p>Submission trend</p></div></div><ResponsiveContainer width="100%" height={260}><AreaChart data={data.overTime}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tickFormatter={(v) => formatDate(v, { month: "short", day: "numeric" })} /><YAxis allowDecimals={false} /><Tooltip /><Area type="monotone" dataKey="count" stroke="#6366F1" fill="#E0E7FF" /></AreaChart></ResponsiveContainer></div>
          <div className="card chart-card"><div className="card-header"><div><h3>Applications by priority</h3><p>How opportunities are ranked</p></div></div><ResponsiveContainer width="100%" height={260}><BarChart data={priorityData} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={70} /><Tooltip /><Bar dataKey="value" fill="#8B5CF6" radius={[0,6,6,0]} /></BarChart></ResponsiveContainer></div>
        </div>
      ) : <EmptyState title="No analytics yet" text="Add applications to unlock meaningful conversion and status insights." />}
      <p className="metric-note"><CircleAlert size={15} /> Conversion rates use all applications as the denominator. They report as 0% when there are no applications.</p>
    </section>
  );
}

function SettingsPage({ toast }) {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem("skillsync-profile")) || { name: "Alex Smith", email: "alex@example.com", reminders: true, theme: "Light" }; }
    catch { return { name: "Alex Smith", email: "alex@example.com", reminders: true, theme: "Light" }; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = profile.theme.toLowerCase();
  }, [profile.theme]);
  const save = (event) => {
    event.preventDefault();
    localStorage.setItem("skillsync-profile", JSON.stringify(profile));
    toast("Settings saved", "success");
  };
  return (
    <section className="settings-page">
      <div className="page-heading"><div><h2>Settings</h2><p>Manage your profile and preferences</p></div></div>
      <form className="card settings-card" onSubmit={save}>
        <div className="settings-section"><h3>Profile</h3><p>Personal account information</p></div>
        <div className="settings-profile"><div className="profile-avatar large">AS</div><div><strong>{profile.name}</strong><span>{profile.email}</span></div></div>
        <div className="settings-fields">
          <label><span><User size={16} />Display name</span><input required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
          <label><span><Mail size={16} />Email address</span><input required type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></label>
        </div>
        <div className="settings-section"><h3>Preferences</h3><p>Customize your SkillSync experience</p></div>
        <div className="preference-row"><div><strong>In-app reminders</strong><span>Highlight upcoming events in calendar views</span></div><label className="toggle"><input type="checkbox" checked={profile.reminders} onChange={(e) => setProfile({ ...profile, reminders: e.target.checked })} /><span /></label></div>
        <div className="preference-row"><div><strong>Theme preference</strong><span>Choose the interface appearance</span></div><div className="theme-options"><button type="button" className={profile.theme === "Light" ? "active" : ""} onClick={() => setProfile({ ...profile, theme: "Light" })}><Sun size={16} />Light</button><button type="button" className={profile.theme === "Dark" ? "active" : ""} onClick={() => setProfile({ ...profile, theme: "Dark" })}><Moon size={16} />Dark</button></div></div>
        <div className="settings-footer"><button className="primary-button" type="submit"><Save size={17} />Save changes</button></div>
      </form>
    </section>
  );
}

export default function App() {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const location = useLocation();
  const navigate = useNavigate();

  const titles = { "/": "Dashboard", "/applications": "My Applications", "/kanban": "Kanban Board", "/calendar": "Calendar", "/analytics": "Analytics", "/settings": "Settings" };
  const title = titles[location.pathname] || "My Applications";

  useEffect(() => {
    const match = location.pathname.match(/^\/applications\/(.+)$/);
    if (match) api.get(`/applications/${match[1]}`).then((response) => setModal(response.data.data)).catch(() => navigate("/applications"));
  }, [location.pathname, navigate]);

  const openAdd = () => setModal("new");
  const closeModal = () => { setModal(null); if (location.pathname.startsWith("/applications/")) navigate("/applications"); };
  const showToast = (message, type = "success") => setToast({ message, type });
  const saved = (item, action) => {
    setModal(null);
    setRefreshToken((value) => value + 1);
    showToast(`Application ${action} successfully`);
  };
  const deleted = () => {
    setModal(null);
    setRefreshToken((value) => value + 1);
    showToast("Application deleted");
  };

  return (
    <>
      <Layout title={title} search={search} setSearch={setSearch} onAdd={openAdd}>
        <Routes>
          <Route path="/" element={<Dashboard onView={(path) => navigate(path)} onAdd={openAdd} />} />
          <Route path="/applications" element={<Applications search={search} onEdit={(item) => setModal(item)} onAdd={openAdd} refreshToken={refreshToken} />} />
          <Route path="/applications/:id" element={<Applications search={search} onEdit={(item) => setModal(item)} onAdd={openAdd} refreshToken={refreshToken} />} />
          <Route path="/kanban" element={<Kanban onEdit={(item) => setModal(item)} refreshToken={refreshToken} />} />
          <Route path="/calendar" element={<CalendarPage onView={(path) => navigate(path)} />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<SettingsPage toast={showToast} />} />
        </Routes>
      </Layout>
      {modal && <ApplicationModal application={modal === "new" ? null : modal} onClose={closeModal} onSaved={saved} onDeleted={deleted} />}
      <Toast message={toast.message} type={toast.type} onClose={() => setToast((current) => ({ ...current, message: "" }))} />
    </>
  );
}
