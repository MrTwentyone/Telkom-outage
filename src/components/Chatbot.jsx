import React, { useEffect, useRef, useState } from "react";
import api from "../api";
import "../index.css";

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { id: 1, from: "bot", text: "Hi there! Welcome to Telkom support. How can I help you today?" }
  ]);
  const [text, setText] = useState("");
  const containerRef = useRef();

  useEffect(()=> { containerRef.current?.scrollTo(0, containerRef.current.scrollHeight); }, [messages]);

  const send = async (msg) => {
    if (!msg) return;
    const userMsg = { id: Date.now(), from: "user", text: msg };
    setMessages(m => [...m, userMsg]);
    setText("");
    try {
      const res = await api.post("/chat", { message: msg, sessionId: "anon" });
      setMessages(m => [...m, { id: Date.now()+1, from: "bot", text: res.data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages(m => [...m, { id: Date.now()+1, from: "bot", text: "Sorry, chat failed. Try again soon." }]);
    }
  };

  const quick = (q) => send(q);
  const onKey = (e) => { if (e.key === "Enter") send(text); };

  return (
    <div className="chat-widget">
      <div style={{ background:"#E41F25", color:"#fff", padding:12, display:"flex", gap:10, alignItems:"center" }}>
        <div style={{ fontSize:20 }}><i className="fa fa-robot"></i></div>
        <div>
          <div style={{ fontWeight:700 }}>Telkom Bot</div>
          <div style={{ fontSize:12 }}>Online • Ready to help</div>
        </div>
      </div>

      <div ref={containerRef} style={{ height:320, overflowY:"auto", padding:12 }}>
        {messages.map(m => (
          <div key={m.id} style={{
            alignSelf: m.from === "bot" ? "flex-start" : "flex-end",
            background: m.from === "bot" ? "#fff" : "#E41F25",
            color: m.from === "bot" ? "#000" : "#fff",
            padding:"10px 14px",
            borderRadius: 12,
            marginBottom:8,
            maxWidth:"85%"
          }}>
            {m.text}
            {m.from === "bot" && m.text.toLowerCase().includes("internet") && (
              <div style={{ marginTop:8, display:"flex", gap:8 }}>
                <button onClick={()=>quick("Restart router")} style={{ padding:"6px 8px", borderRadius:8 }}>Restart router</button>
                <button onClick={()=>quick("Test speed")} style={{ padding:"6px 8px", borderRadius:8 }}>Test speed</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display:"flex", gap:8, padding:12, borderTop:"1px solid #eee", background:"#fff" }}>
        <input value={text} onChange={e=>setText(e.target.value)} onKeyPress={onKey} placeholder="Type a message..." style={{ flex:1, padding:8, borderRadius:10, border:"1px solid #ddd" }} />
        <button className="btn" onClick={()=>send(text)}>Send</button>
      </div>
    </div>
  );
}
