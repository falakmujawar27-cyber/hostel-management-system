
import { useState, useEffect } from "react";
import api from "../api/axios";

// Shared styling

const card = "bg-white rounded-xl border border-gray-100 p-5 shadow-sm";

const input =
  "w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#204b40] focus:ring-1 focus:ring-[#204b40]";

const button =
  "w-full rounded-xl bg-[#204b40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#163d33] disabled:opacity-50";

const label = "block text-xs text-gray-500 mb-1";

const smallButton =
  "text-sm font-medium text-[#204b40] hover:underline";

function ErrorMessage({ error }) {
  if (!error) return null;

  return (
    <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
      {error}
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    available: "bg-green-50 text-green-800",
    occupied: "bg-blue-50 text-blue-700",
    maintenance: "bg-yellow-50 text-yellow-700",
    open: "bg-gray-100 text-gray-700",
    in_progress: "bg-blue-50 text-blue-700",
    "in-progress": "bg-blue-50 text-blue-700",
    resolved: "bg-green-50 text-green-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
    pending: "bg-yellow-50 text-yellow-700",
    paid: "bg-green-50 text-green-700",
    overdue: "bg-red-50 text-red-700",
    low: "bg-gray-100 text-gray-600",
    medium: "bg-orange-50 text-orange-700",
    high: "bg-rose-50 text-rose-700",
  };
  const normalizedStatus = status
    ?.toLowerCase()
    .replaceAll("-", "_");

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
        colors[normalizedStatus] || "bg-gray-100 text-gray-600"
      }`}
    >
      {normalizedStatus?.replaceAll("_", " ")}
    </span>
  );
}

function StatusFilter({ status, setStatus, options }) {
  return (
    <select
      value={status}
      onChange={(e) => setStatus(e.target.value)}
      className={`${input} !w-auto`}
    >
      <option value="">All statuses</option>

      {options.map((item) => (
        <option key={item} value={item}>
          {item.replaceAll("_", " ").replaceAll("-", " ")}
        </option>
      ))}
    </select>
  );
}

// ================================
// OVERVIEW TAB
// ================================

function OverviewTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => {
        setStats(res.data.stats || res.data);
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            "Could not load dashboard statistics."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <p className="text-sm text-gray-500">
        Loading statistics...
      </p>
    );
  }

  if (error) {
    return <ErrorMessage error={error} />;
  }

  const items = [
    {
      label: "Students",
      value:
        stats?.studentCount ??
        stats?.students ??
        stats?.totalStudents ??
        0,
    },
    {
      label: "Rooms",
      value:
        stats?.roomCount ??
        stats?.rooms ??
        stats?.totalRooms ??
        0,
    },
    {
      label: "Occupied",
      value:
        stats?.occupiedRoomCount ??
        stats?.occupied ??
        stats?.occupiedRooms ??
        0,
    },
    {
      label: "Vacant",
      value:
        stats?.vacantRoomCount ??
        stats?.vacant ??
        stats?.vacantRooms ??
        0,
    },
    {
      label: "Open complaints",
      value:
        stats?.openComplaints ??
        stats?.complaintsByStatus?.open ??
        0,
    },
    {
      label: "Pending leaves",
      value:
        stats?.pendingLeaves ??
        stats?.leavesByStatus?.pending ??
        0,
    },
    {
      label: "Fees pending",
      value:
        stats?.pendingFees ??
        stats?.feesPending ??
        stats?.feesByStatus?.pending?.count ??
        0,
    },
    {
      label: "Fees overdue",
      value:
        stats?.overdueFees ??
        stats?.feesOverdue ??
        stats?.feesByStatus?.overdue?.count ??
        0,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-gray-100 bg-white px-4 py-5 text-center shadow-sm"
        >
          <div className="text-xl font-semibold text-gray-900">
            {item.value}
          </div>

          <div className="mt-1 text-xs text-gray-500">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}

// ================================
// ROOMS TAB
// ================================

const initialRoomForm = {
  roomNumber: "",
  floor: 1,
  type: "Double",
  capacity: 2,
  monthlyFee: "",
  amenities: "",
};

function RoomsTab() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(initialRoomForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);

    try {
      const res = await api.get("/rooms");

      setRooms(
        res.data.rooms ||
          (Array.isArray(res.data) ? res.data : [])
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load rooms."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm({ ...initialRoomForm });
    setEditing(null);
    setError("");
  };

  const handleEdit = (room) => {
    setEditing(room._id || room.id);

    setForm({
      roomNumber: room.roomNumber || "",
      floor: room.floor ?? 1,
      type: room.type || "Double",
      capacity: room.capacity ?? 2,
      monthlyFee: room.feePerMonth ?? "",
      amenities: Array.isArray(room.amenities)
        ? room.amenities.join(", ")
        : room.amenities || "",
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    const payload = {
      roomNumber: form.roomNumber,
      floor: Number(form.floor),
      type: form.type,
      capacity: Number(form.capacity),
      feePerMonth: Number(form.monthlyFee),
      amenities: form.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      if (editing) {
        await api.put(`/rooms/${editing}`, payload);
      } else {
        await api.post("/rooms", payload);
      }

      resetForm();
      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save room."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMaintenance = async (room) => {
    const id = room._id || room.id;

    const status =
      room.status?.toLowerCase() === "maintenance"
        ? "Available"
        : "Maintenance";

    try {
      await api.put(`/rooms/${id}`, { status });
      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update room status."
      );
    }
  };

  const handleDelete = async (room) => {
    const confirmed = window.confirm(
      `Delete room ${room.roomNumber}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/rooms/${room._id || room.id}`);

      if (editing === (room._id || room.id)) {
        resetForm();
      }

      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not delete room."
      );
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
      <form
        onSubmit={handleSubmit}
        className={`${card} space-y-4`}
      >
        <h2 className="text-base font-semibold">
          {editing ? "Edit room" : "Add a room"}
        </h2>

        <ErrorMessage error={error} />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>
              Room number
            </label>

            <input
              type="text"
              required
              value={form.roomNumber}
              onChange={(e) =>
                setForm({
                  ...form,
                  roomNumber: e.target.value,
                })
              }
              className={input}
            />
          </div>

          <div>
            <label className={label}>Floor</label>

            <input
              type="number"
              min="0"
              required
              value={form.floor}
              onChange={(e) =>
                setForm({
                  ...form,
                  floor: e.target.value,
                })
              }
              className={input}
            />
          </div>

          <div>
            <label className={label}>Type</label>

            <select
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value,
                })
              }
              className={input}
            >
              <option value="Single">single</option>
              <option value="Double">double</option>
              <option value="Triple">triple</option>
              <option value="dormitory">dormitory</option>
            </select>
          </div>

          <div>
            <label className={label}>
              Capacity
            </label>

            <input
              type="number"
              min="1"
              required
              value={form.capacity}
              onChange={(e) =>
                setForm({
                  ...form,
                  capacity: e.target.value,
                })
              }
              className={input}
            />
          </div>
        </div>

        <div>
          <label className={label}>
            Monthly fee
          </label>

          <input
            type="number"
            min="0"
            required
            value={form.monthlyFee}
            onChange={(e) =>
              setForm({
                ...form,
                monthlyFee: e.target.value,
              })
            }
            className={input}
          />
        </div>

        <div>
          <label className={label}>
            Amenities (comma separated)
          </label>

          <input
            type="text"
            placeholder="Wi-fi, AC, Attached bath..."
            value={form.amenities}
            onChange={(e) =>
              setForm({
                ...form,
                amenities: e.target.value,
              })
            }
            className={input}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className={button}
        >
          {saving
            ? "Saving..."
            : editing
            ? "Update room"
            : "Add room"}
        </button>

        {editing && (
          <button
            type="button"
            onClick={resetForm}
            className="w-full text-sm text-gray-500"
          >
            Cancel editing
          </button>
        )}
      </form>

      <div className="space-y-3">
        {loading && (
          <p className="text-sm text-gray-500">
            Loading rooms...
          </p>
        )}

        {!loading && rooms.length === 0 && (
          <p className="text-sm text-gray-500">
            No rooms found.
          </p>
        )}

        {rooms.map((room) => {
          const occupants =
            room.occupants || room.students || [];

          const occupied =
            room.occupiedCount ??
            room.currentOccupancy ??
            occupants.length;

          return (
            <div
              key={room._id || room.id}
              className={card}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">
                    Room {room.roomNumber}
                  </h3>

                  <p className="text-xs text-gray-500">
                    <span className="capitalize">
                      {room.type}
                    </span>
                    {" · "}Floor {room.floor}
                    {" · "}
                    {occupied}/{room.capacity} Occupied
                  </p>
                </div>

                <StatusBadge
                  status={room.status || "available"}
                />
              </div>

              {occupants.length > 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  {occupants
                    .map(
                      (student) =>
                        student.name ||
                        student.student?.name ||
                        ""
                    )
                    .filter(Boolean)
                    .join(", ")}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => handleEdit(room)}
                  className={smallButton}
                >
                  Edit
                </button>

                <button
                  onClick={() =>
                    handleMaintenance(room)
                  }
                  className="text-sm text-gray-600 hover:underline"
                >
                  {room.status?.toLowerCase() === "maintenance"
                    ? "Mark available"
                    : "Mark maintenance"}
                </button>

                <button
                  onClick={() => handleDelete(room)}
                  className="text-sm font-medium text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ================================
// COMPLAINTS TAB
// ================================

function ComplaintsTab() {
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/complaints", {
        params: status
          ? { status, limit: 20 }
          : { limit: 20 },
      });

      setComplaints(res.data.complaints || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/complaints/${id}`, {
        status: newStatus,
      });

      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update complaint."
      );
    }
  };

  return (
    <div className="space-y-4">
      <StatusFilter
        status={status}
        setStatus={setStatus}
        options={[
          "open",
          "in-progress",
          "resolved",
          "rejected",
        ]}
      />

      <ErrorMessage error={error} />

      {loading && (
        <p className="text-sm text-gray-500">
          Loading complaints...
        </p>
      )}

      {!loading &&
        complaints.map((complaint) => (
          <div
            key={complaint._id || complaint.id}
            className={card}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-medium">
                  {complaint.description}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {complaint.student?.name ||
                    complaint.studentId?.name ||
                    "Student"}
                  {" · "}
                  Room {complaint.room?.roomNumber || "—"}
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-600">
                {complaint.category}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={complaint.status} />
              <StatusBadge status={complaint.priority} />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {[
                ["open", "Open"],
                ["in-progress", "In progress"],
                ["resolved", "Resolved"],
                ["rejected", "Rejected"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    updateStatus(
                      complaint._id || complaint.id,
                      value
                    )
                  }
                  disabled={complaint.status === value}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition disabled:cursor-default ${
                    complaint.status === value
                      ? "bg-[#e6efeb] text-[#204b40]"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}

// ================================
// LEAVE REQUESTS TAB
// ================================

function LeavesTab() {
  const [leaves, setLeaves] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/leaves", {
        params: status
          ? { status, limit: 20 }
          : { limit: 20 },
      });

      setLeaves(
        res.data.leaves ||
          res.data.leaveRequests ||
          []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load leave requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/leaves/${id}/review`, {
        status: newStatus,
      });

      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update leave request."
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-IN"
    );
  };

  return (
    <div className="space-y-4">
      <StatusFilter
        status={status}
        setStatus={setStatus}
        options={[
          "pending",
          "approved",
          "rejected",
        ]}
      />

      <ErrorMessage error={error} />

      {loading && (
        <p className="text-sm text-gray-500">
          Loading leave requests...
        </p>
      )}

      {!loading &&
        leaves.map((leave) => (
          <div
            key={leave._id || leave.id}
            className={card}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold">
                  {leave.student?.name ||
                    leave.studentId?.name ||
                    "Student"}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {formatDate(
                    leave.fromDate || leave.startDate
                  )}
                  {" — "}
                  {formatDate(
                    leave.toDate || leave.endDate
                  )}
                </p>
              </div>

              <StatusBadge status={leave.status} />
            </div>

            <p className="mt-3 text-sm text-gray-600">
              {leave.reason}
            </p>

            {leave.destination && (
              <p className="mt-2 text-xs text-gray-500">
                Destination: {leave.destination}
              </p>
            )}

            {leave.status === "pending" && (
              <div className="mt-4 flex gap-4">
                <button
                  onClick={() =>
                    updateStatus(
                      leave._id || leave.id,
                      "approved"
                    )
                  }
                  className="rounded-lg bg-[#204b40] px-4 py-2 text-sm text-white"
                >
                  Approve
                </button>

                <button
                  onClick={() =>
                    updateStatus(
                      leave._id || leave.id,
                      "rejected"
                    )
                  }
                  className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}

// ================================
// FEES TAB
// ================================

const initialFeeForm = {
  studentId: "",
  period: "",
  amount: "",
  dueDate: "",
};

function FeesTab() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(initialFeeForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);

    try {
      const res = await api.get("/fees", {
        params: status
          ? { status, limit: 20 }
          : { limit: 20 },
      });

      setFees(res.data.fees || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load fee records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api
      .get("/admin/students")
      .then((res) => {
        setStudents(res.data.students || []);
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            "Could not load students."
        );
      });
  }, []);

  useEffect(() => {
    load();
  }, [status]);

  const handleCreate = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      await api.post("/fees", {
        studentId: form.studentId,
        period: form.period,
        amount: Number(form.amount),
        dueDate: form.dueDate,
      });

      setForm({ ...initialFeeForm });

      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not create fee record."
      );
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (fee) => {
    const confirmed = window.confirm(
      "Mark this fee record as paid?"
    );

    if (!confirmed) return;

    try {
      await api.patch(
        `/fees/${fee._id || fee.id}/pay`,
        {
          status: "paid",
        }
      );

      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update fee record."
      );
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.1fr]">
      <form
        onSubmit={handleCreate}
        className={`${card} space-y-4`}
      >
        <h2 className="text-base font-semibold">
          Create fee due
        </h2>

        <ErrorMessage error={error} />

        <div>
          <label className={label}>Student</label>

          <select
            required
            value={form.studentId}
            onChange={(e) =>
              setForm({
                ...form,
                studentId: e.target.value,
              })
            }
            className={input}
          >
            <option value="">
              Select student
            </option>

            {students.map((student) => (
              <option
                key={student._id || student.id}
                value={student._id || student.id}
              >
                {student.name}
                {student.studentId
                  ? ` (${student.studentId})`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={label}>Period</label>

          <input
            type="text"
            required
            placeholder="January 2026"
            value={form.period}
            onChange={(e) =>
              setForm({
                ...form,
                period: e.target.value,
              })
            }
            className={input}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Amount</label>

            <input
              type="number"
              required
              min="1"
              value={form.amount}
              onChange={(e) =>
                setForm({
                  ...form,
                  amount: e.target.value,
                })
              }
              className={input}
            />
          </div>

          <div>
            <label className={label}>Due date</label>

            <input
              type="date"
              required
              value={form.dueDate}
              onChange={(e) =>
                setForm({
                  ...form,
                  dueDate: e.target.value,
                })
              }
              className={input}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className={button}
        >
          {saving
            ? "Creating..."
            : "Create fee record"}
        </button>
      </form>

      <div className="space-y-4">
        <StatusFilter
          status={status}
          setStatus={setStatus}
          options={[
            "pending",
            "paid",
            "overdue",
          ]}
        />

        {loading && (
          <p className="text-sm text-gray-500">
            Loading fees...
          </p>
        )}

        {!loading &&
          fees.map((fee) => (
            <div
              key={fee._id || fee.id}
              className={card}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold">
                    {fee.student?.name ||
                      fee.studentId?.name ||
                      "Student"}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {fee.period}
                  </p>
                </div>

                <StatusBadge status={fee.status} />
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold">
                    ₹
                    {Number(
                      fee.amount || 0
                    ).toLocaleString("en-IN")}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Due:{" "}
                    {fee.dueDate
                      ? new Date(
                          fee.dueDate
                        ).toLocaleDateString("en-IN")
                      : "—"}
                  </p>
                </div>

                {fee.status !== "paid" && (
                  <button
                    onClick={() => markPaid(fee)}
                    className="rounded-lg bg-[#204b40] px-4 py-2 text-xs font-medium text-white"
                  >
                    Mark paid
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

// ================================
// DASHBOARD TABS
// ================================

const TABS = [
  {
    id: "overview",
    label: "Overview",
    Component: OverviewTab,
  },
  {
    id: "rooms",
    label: "Rooms",
    Component: RoomsTab,
  },
  {
    id: "complaints",
    label: "Complaints",
    Component: ComplaintsTab,
  },
  {
    id: "leaves",
    label: "Leave requests",
    Component: LeavesTab,
  },
  {
    id: "fees",
    label: "Fees",
    Component: FeesTab,
  },
];

// ================================
// MAIN ADMIN DASHBOARD
// ================================

export default function AdminDashboard() {
  const [activeTab, setActiveTab] =
    useState("overview");

  const ActiveComponent =
    TABS.find((tab) => tab.id === activeTab)
      ?.Component || OverviewTab;

  return (
    <div className="min-h-screen bg-[#f6f3ec] text-gray-900">
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            Warden console
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage rooms, complaints, leave requests,
            and fees.
          </p>
        </div>

        <div className="mb-6 flex overflow-x-auto border-b border-gray-200">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm transition-colors ${
                activeTab === tab.id
                  ? "border-[#204b40] font-medium text-[#204b40]"
                  : "border-transparent text-gray-500 hover:text-[#204b40]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <ActiveComponent />
      </main>
    </div>
  );
}