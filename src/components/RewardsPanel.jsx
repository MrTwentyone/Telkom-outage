import React, { useEffect, useState } from "react";
import api from "../api";

export default function RewardsPanel({ user }) {
  const [balance, setBalance] = useState(user?.points || 0);
  const [history, setHistory] = useState([]);

  useEffect(()=> {
    async function load() {
      try {
        if (!user) return;
        const { data } = await api.get(`/rewards/${user.id}`);
        setHistory(data);
        // compute balance from user passed or from sum
        setBalance(user.points || data.reduce((s,i)=>s+i.points,0));
      } catch (err) { console.error(err); }
    }
    load();
  }, [user]);

  return (
    <div className="card">
      <h3>Rewards</h3>
      <div className="reward-balance">
        <div style={{ fontSize:18, fontWeight:700 }}>{balance} points</div>
        <div className="small">Earn points for reporting outages and using self-service</div>
      </div>
      <h4 style={{ marginTop:12 }}>Recent</h4>
      {history.slice(0,5).map(h => (
        <div key={h._id} style={{ padding:8, borderRadius:6, background:"#fff", marginTop:8 }}>
          {h.reason} • {h.points > 0 ? `+${h.points}` : h.points} <div className="small">{new Date(h.createdAt).toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
