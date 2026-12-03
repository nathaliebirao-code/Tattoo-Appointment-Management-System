import { useState, useEffect } from "react";
import { DESIGNS } from "../data/designs";

const INITIAL_FORM = {
  client_id: "1",
  artist_id: "101",
  design_id: "10",
  payment_type_id: "1",
  selected_date: "2026-12-09",
  selected_time: "13:00",
  duration_hours: "3",
  status: "Pending",
  deposit_required: "1500",
  amount_paid: "1500",
  payment_date: "",
  payment_method: "Credit / debit card",
};

const ARTISTS = [
  { id: 101, name: "Kai Mendoza", style: "Fine line" },
  { id: 102, name: "Luna Reyes", style: "Blackwork" },
  { id: 103, name: "Dante Cruz", style: "Japanese" },
];

const TIME_SLOTS = ["10:00", "13:00", "15:30", "18:00"];
const PAYMENT_METHODS = ["Credit / debit card", "PayPal", "Pay at studio"];

export default function AppointmentForm({
  onSubmitAppointment,
  editingAppointment,
  onCancelEdit,
  preselectedDesign,
  currentUser,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    if (editingAppointment) {
      const [datePart = "2026-12-09", timePart = "13:00"] = (
        editingAppointment.start_datetime || ""
      ).split("T");
      setFormData({
        client_id: String(editingAppointment.client_id ?? "1"),
        artist_id: String(editingAppointment.artist_id ?? "101"),
        design_id: String(editingAppointment.design_id ?? "10"),
        payment_type_id: String(editingAppointment.payment_type_id ?? "1"),
        selected_date: datePart,
        selected_time: timePart.slice(0, 5),
        duration_hours: "3",
        status: editingAppointment.status ?? "Pending",
        deposit_required: String(editingAppointment.deposit_required ?? "1500"),
        amount_paid: String(editingAppointment.amount_paid ?? "1500"),
        payment_date: editingAppointment.payment_date ?? "",
        payment_method: editingAppointment.payment_method ?? "Credit / debit card",
      });
    } else if (preselectedDesign) {
      setFormData((prev) => ({
        ...prev,
        design_id: String(preselectedDesign.design_id),
        deposit_required: String(Math.round(preselectedDesign.price * 0.3)),
        amount_paid: String(Math.round(preselectedDesign.price * 0.3)),
      }));
    } else if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        client_id: String(currentUser.user_id || 1),
      }));
    }
  }, [editingAppointment, preselectedDesign, currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const selectedDesignObj =
    DESIGNS.find((design) => String(design.design_id) === String(formData.design_id)) ||
    DESIGNS[0];
  const selectedArtistObj =
    ARTISTS.find((a) => String(a.id) === String(formData.artist_id)) || ARTISTS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    const start_datetime = `${formData.selected_date}T${formData.selected_time}`;
    const endHour =
      (Number(formData.selected_time.split(":")[0]) + Number(formData.duration_hours)) %
      24;
    const end_datetime = `${formData.selected_date}T${String(endHour).padStart(2, "0")}:00`;

    onSubmitAppointment({
      client_id: Number(formData.client_id),
      artist_id: Number(formData.artist_id),
      design_id: formData.design_id ? Number(formData.design_id) : null,
      payment_type_id: Number(formData.payment_type_id),
      start_datetime,
      end_datetime,
      status: formData.status,
      deposit_required: Number(formData.deposit_required || 0),
      amount_paid: Number(formData.amount_paid || 0),
      payment_date: formData.payment_date || start_datetime,
      payment_method: formData.payment_method,
    });
  };

  return (
    <div className="booking-wrapper">
      <div className="booking-header">
        <span className="eyebrow">YOUR NEXT APPOINTMENT</span>
        <h1 className="serif-heading">
          {editingAppointment ? "Update your session." : "Make it permanent."}
        </h1>
        <p className="muted-copy">Choose your session details. We’ll take care of the rest.</p>
      </div>

      <form onSubmit={handleSubmit} className="booking-layout">
        <div className="booking-left">
          <div className="studio-card">
            <h3 className="step-title">01 / Your appointment</h3>

            <div className="form-grid">
              <div className="form-group">
                <label>Selected design</label>
                <select name="design_id" value={formData.design_id} onChange={handleChange}>
                  {DESIGNS.map((d) => (
                    <option key={d.design_id} value={d.design_id}>
                      {d.title} — {d.design_type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Your artist</label>
                <select name="artist_id" value={formData.artist_id} onChange={handleChange}>
                  {ARTISTS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.style})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Session date</label>
                <input
                  type="date"
                  name="selected_date"
                  value={formData.selected_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select name="status" value={formData.status} onChange={handleChange}>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: "14px" }}>
              <label>Available times (3-hour session)</label>
              <div className="slot-row">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-btn ${formData.selected_time === slot ? "active" : ""}`}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, selected_time: slot }))
                    }
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="studio-card">
            <h3 className="step-title">02 / Payment type</h3>
            <p className="muted-small">Secure your session with a deposit.</p>

            <div className="slot-row" style={{ marginBottom: "14px" }}>
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method}
                  type="button"
                  className={`slot-btn ${formData.payment_method === method ? "active" : ""}`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, payment_method: method }))
                  }
                >
                  {method}
                </button>
              ))}
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Deposit Required (₱)</label>
                <input
                  type="number"
                  name="deposit_required"
                  value={formData.deposit_required}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Amount Paid (₱)</label>
                <input
                  type="number"
                  name="amount_paid"
                  value={formData.amount_paid}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </div>

        <aside className="booking-summary studio-card">
          <span className="eyebrow">SUMMARY</span>
          <h3 className="serif-subheading">Your next piece</h3>

          <div className="summary-row">
            <span>Design</span>
            <strong>{selectedDesignObj.title}</strong>
          </div>
          <div className="summary-row">
            <span>Artist</span>
            <strong>{selectedArtistObj.name}</strong>
          </div>
          <div className="summary-row">
            <span>Date & Time</span>
            <strong>
              {formData.selected_date} at {formData.selected_time}
            </strong>
          </div>
          <div className="summary-row">
            <span>Payment Method</span>
            <strong>{formData.payment_method}</strong>
          </div>

          <hr className="divider" />

          <div className="summary-row">
            <span>Estimated total</span>
            <span>₱{selectedDesignObj.price.toLocaleString()}</span>
          </div>
          <div className="summary-row total-highlight">
            <span>Deposit due today</span>
            <strong>₱{Number(formData.deposit_required || 0).toLocaleString()}</strong>
          </div>

          <button type="submit" className="btn-gold full-width" style={{ marginTop: "18px" }}>
            {editingAppointment ? "Update appointment →" : "Continue to payment →"}
          </button>

          {editingAppointment && (
            <button
              type="button"
              className="btn-outline full-width"
              style={{ marginTop: "8px" }}
              onClick={onCancelEdit}
            >
              Cancel edit
            </button>
          )}
        </aside>
      </form>
    </div>
  );
}