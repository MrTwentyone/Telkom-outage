import React, { useEffect, useState } from "react";
import api from "./api";
import "./index.css";
import ReportForm from "./components/ReportForm";
import OutageList from "./components/OutageList";
import Chatbot from "./components/Chatbot";
import RewardsPanel from "./components/RewardsPanel";

function App(){
  const [outages, setOutages] = useState([]);
  const [user, setUser] = useState(null); // optional auth later

  const load = async () => {
    try {
      const { data } = await api.get("/outages");
      setOutages(data);
    } catch (err) { console.error(err); }
  };
  useEffect(()=>{ load(); }, []);

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Telkom Outage & Fault Transparency</h1>
          <div className="small">Report outages, get notified, earn rewards</div>
        </div>
        <div>
          <div className="card small">
            <div style={{ fontWeight:700 }}>Demo account</div>
            <div className="small">No login required for demo</div>
          </div>
        </div>
      </div>

      <div className="flex" style={{ marginTop:20 }}>
        <div className="left">
          <ReportForm onCreated={(doc)=> setOutages(prev=> [doc, ...prev])} />
        </div>
        <div className="right">
          <RewardsPanel user={user || { id:null, points:0 }} />
          <div style={{ height:16 }} />
          <OutageList items={outages} />
        </div>
      </div>

      <Chatbot />
    </div>
  );
}

export default App;