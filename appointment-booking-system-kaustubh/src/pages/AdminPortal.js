import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminApi, clearAdminToken, getAdminToken } from "../admin/api";

function AdminPortal() {
  const navigate = useNavigate();
  const hasToken = useMemo(() => Boolean(getAdminToken()), []);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    if (!hasToken) navigate("/admin/login");
  }, [hasToken, navigate]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      setLoading(true);
      try {
        const [s, u, a, d] = await Promise.all([
          adminApi("/api/admin/stats"),
          adminApi("/api/admin/users"),
          adminApi("/api/admin/appointments"),
          adminApi("/api/admin/doctors")
        ]);
        if (cancelled) return;
        setStats(s);
        setUsers(u.users || []);
        setAppointments(a.appointments || []);
        setDoctors(d.doctors || []);
      } catch (err) {
        if (cancelled) return;
        setError(err?.message || "Failed to load admin data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (hasToken) load();
    return () => {
      cancelled = true;
    };
  }, [hasToken]);

  const logout = () => {
    clearAdminToken();
    navigate("/admin/login");
  };

  const cancelAppointment = async (appt) => {
    const id = appt?._id;
    if (!id) return;
    if (appt.status === "cancelled") return;

    const reason = window.prompt("Cancel reason (optional):", "") || "";
    setError("");
    setBusyId(id);
    try {
      const data = await adminApi(`/api/admin/appointments/${id}/cancel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason })
      });
      const updated = data?.appointment;
      if (!updated) return;
      setAppointments((prev) => prev.map((a) => (a._id === id ? updated : a)));
    } catch (err) {
      setError(err?.message || "Failed to cancel appointment");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="main-bg p-4" style={{ minHeight: "100vh" }}>
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="text-primary m-0">Admin Portal</h2>
          <button className="btn btn-outline-secondary" onClick={logout}>
            Admin Logout
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="card p-4 shadow-sm">Loading...</div>
        ) : (
          <>
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="card p-3 shadow-sm">
                  <div className="text-muted">Users</div>
                  <div className="fs-3">{stats?.users ?? users.length}</div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card p-3 shadow-sm">
                  <div className="text-muted">Appointments</div>
                  <div className="fs-3">{stats?.appointments ?? appointments.length}</div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card p-3 shadow-sm">
                  <div className="text-muted">Doctors</div>
                  <div className="fs-3">{stats?.doctors ?? doctors.length}</div>
                </div>
              </div>
            </div>

            <div className="card p-3 shadow-sm mb-4">
              <h5 className="mb-3">Recent Appointments</h5>
              {appointments.length === 0 ? (
                <div className="text-muted">No appointments found.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle">
                    <thead>
                      <tr>
                        <th>Doctor</th>
                        <th>City</th>
                        <th>Category</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                        <th>UserId</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.slice(0, 50).map((a) => (
                        <tr key={a._id}>
                          <td>{a.doctor}</td>
                          <td>{a.city}</td>
                          <td>{a.category}</td>
                          <td>{a.date}</td>
                          <td>{a.time}</td>
                          <td>
                            <span className={a.status === "cancelled" ? "badge text-bg-secondary" : "badge text-bg-success"}>
                              {a.status || "booked"}
                            </span>
                          </td>
                          <td style={{ fontFamily: "monospace" }}>{a.userId}</td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => cancelAppointment(a)}
                              disabled={busyId === a._id || a.status === "cancelled"}
                              title={a.status === "cancelled" ? "Already cancelled" : "Cancel appointment"}
                            >
                              {busyId === a._id ? "Cancelling..." : "Cancel"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card p-3 shadow-sm mb-4">
              <h5 className="mb-3">Users</h5>
              {users.length === 0 ? (
                <div className="text-muted">No users found.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.slice(0, 50).map((u) => (
                        <tr key={u._id}>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td>{u.role}</td>
                          <td>{u.phone}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card p-3 shadow-sm">
              <h5 className="mb-3">Doctors</h5>
              <div className="text-muted mb-2">Showing first 50 seeded doctors.</div>
              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>City</th>
                      <th>Category</th>
                      <th>Fees</th>
                      <th>Timing</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.slice(0, 50).map((d) => (
                      <tr key={d._id}>
                        <td>{d.name}</td>
                        <td>{d.city}</td>
                        <td>{d.category}</td>
                        <td>₹{d.fees}</td>
                        <td>{d.timing}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminPortal;

