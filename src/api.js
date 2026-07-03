const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080/api/v1";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `请求失败 (${response.status})`);
  }
  return response.json();
}

export const api = {
  patientPrescriptions: () => request("/patient/prescriptions"),
  adminPrescriptions: () => request("/admin/prescriptions"),
  dashboard: () => request("/admin/dashboard/summary"),
  action: (id, action, version, extra = {}) =>
    request(`/admin/prescriptions/${id}/actions`, {
      method: "POST",
      headers: { "X-Operator": "demo-admin", "X-Role": "ADMIN" },
      body: JSON.stringify({ action, version, ...extra }),
    }),
  confirmReceipt: (id, version) =>
    request(`/patient/prescriptions/${id}/confirm-receipt`, {
      method: "POST",
      body: JSON.stringify({ action: "SIGN", version }),
    }),
};

export function toViewPrescription(p) {
  return {
    dbId: p.id,
    version: p.version,
    id: p.prescriptionNo,
    hospital: p.hospitalName,
    dept: p.departmentName,
    doctor: p.doctorName,
    date: p.prescribedAt?.replace("T", " ").slice(0, 16),
    status: p.statusLabel,
    statusCode: p.status,
    type: p.prescriptionType,
    total: `¥ ${Number(p.totalAmount).toFixed(2)}`,
    drugs: p.items.map((i) => [i.drugName, i.specification, `${i.frequency}，${i.dosage}`]),
    events: p.events,
    delivery: p.delivery,
    patientName: p.patientName,
    patientPhone: p.patientPhone,
    diagnosis: p.diagnosis,
  };
}
