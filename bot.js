const fs = require("fs");
const path = require("path");
const intents = JSON.parse(fs.readFileSync(path.join(__dirname,"intents.json"), "utf8"));

function findIntent(text) {
  const m = text.toLowerCase();
  for (const intent of intents.intents) {
    for (const ex of intent.examples) {
      if (m.includes(ex)) return intent;
    }
  }
  return null;
}

// try parse "report outage in [suburb]" or "my suburb is X, phone +27..."
function parseReport(text) {
  const m = text;
  // naive suburb capture: look for "in <word>" or "suburb <word>"
  let suburb = null, phone = null;
  const inMatch = m.match(/in\s+([A-Za-z0-9\s\-]+)/i);
  if (inMatch && inMatch[1]) suburb = inMatch[1].trim().split(/[.,]/)[0];
  const subMatch = m.match(/suburb\s+([A-Za-z0-9\s\-]+)/i);
  if (subMatch && subMatch[1]) suburb = subMatch[1].trim().split(/[.,]/)[0];
  const phoneMatch = m.match(/(\+?\d{9,15})/);
  if (phoneMatch) phone = phoneMatch[1];
  return { suburb, phone };
}

async function handleMessage(text) {
  const intent = findIntent(text);
  // if user says "report outage" or parsed has suburb, make bot ask or respond
  const lowered = text.toLowerCase();
  if (lowered.includes("report outage") || lowered.includes("log outage") || findIntent(text)?.name === "internet") {
    const parsed = parseReport(text);
    if (parsed.suburb) {
      return { reply: `I can log this outage for ${parsed.suburb}. Would you like me to do that now? Reply YES to confirm.`, intent: "report_confirm", parsed };
    } else {
      return { reply: "I can help log an outage — please tell me your suburb (e.g. 'in Midrand') and optionally your phone (e.g. '+2783...').", intent: "ask_suburb" };
    }
  }
  if (intent) {
    const resp = intent.responses[Math.floor(Math.random()*intent.responses.length)];
    return { reply: resp, intent: intent.name };
  }
  return { reply: intents.fallback[0], intent: "fallback" };
}

module.exports = { handleMessage, parseReport };
