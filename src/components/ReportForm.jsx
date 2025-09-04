import React, { useState } from "react";
import api from "../api";

export default function ReportForm({ onCreated }) {
  const [suburb, setSuburb] = useState("");
  const [issue, setIssue] = useState("");
  const [phone, setPhone] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!suburb || !issue) return alert("Suburb and issue required");
    try {
      const { data } = await api.post("/report", { suburb, issue, phone });
      onCreated?.(data.outage || data);
      alert("Report submitted. You earned points if your account is linked or a phone was provided.");
      setSuburb(""); setIssue(""); setPhone("");
    } catch (err) { console.error(err); alert("Failed"); }
  };

  return (
    <div className="card">
      <h3>Report an Outage</h3>
      <form onSubmit={submit} style={{ display:'grid', gap:10 }}>
        <input placeholder="Suburb" value={suburb} onChange={e=>setSuburb(e.target.value)} />
        <input placeholder="Issue (e.g., No internet)" value={issue} onChange={e=>setIssue(e.target.value)} />
        <input placeholder="Phone (optional, +27...)" value={phone} onChange={e=>setPhone(e.target.value)} />
        <button className="btn" type="submit">Report</button>
      </form>
    </div>
  );
}
