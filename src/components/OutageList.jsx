import React from "react";

export default function OutageList({ items }) {
  return (
    <div className="card">
      <h3>Current Outages</h3>
      {(!items || items.length===0) ? <p className="small">No outages reported yet.</p> : (
        items.map(o => (
          <div key={o._id} className="outage-item">
            <b>{o.suburb}</b> — {o.issue} <span className="small">({o.status})</span>
            <div className="small">{new Date(o.createdAt).toLocaleString()} {o.phone ? ` • ${o.phone}` : ""}</div>
          </div>
        ))
      )}
    </div>
  );
}
