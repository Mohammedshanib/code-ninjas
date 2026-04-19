const express = require("express");
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const API_KEY = "secure123";

/* ============================= */
// Setup
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
if (!fs.existsSync("keys/public.pem")) {
  console.error("❌ Missing keys/public.pem");
  process.exit(1);
}

const upload = multer({ dest: "uploads/" });
const publicKey = fs.readFileSync("keys/public.pem");

/* ============================= */
// STATE
let lastFirmware = null;

let state = {
  currentVersion: "1.0",
  lastGoodVersion: "1.0",
  sigStatus: "-",
  hashStatus: "-",
  ecuStatus: "-",
  risk: "Low",
  logs: [],
  uploadedFiles: []
};

function log(msg) {
  const t = new Date().toLocaleTimeString();
  state.logs.push(`[${t}] ${msg}`);
  if (state.logs.length > 60) state.logs.shift();
}

/* ============================= */
// AUTH
function auth(req, res, next) {
  if (req.headers["x-api-key"] !== API_KEY) {
    return res.status(403).send("Unauthorized");
  }
  next();
}

/* ============================= */
// STATE API
app.get("/state", (req, res) => {
  res.json(state);
});

/* ============================= */
// DASHBOARD
app.get("/", (req, res) => {
 res.send(`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>SecureOTA</title>

<style>
body{background:#000;color:#e5e7eb;font-family:Segoe UI;padding:20px;}

.topbar{display:flex;justify-content:space-between;margin-bottom:20px;}
.logo{font-size:26px;font-weight:800;}
.logo span{color:#22c55e;}
.badge{background:#0f1a12;padding:6px 12px;border-radius:20px;color:#22c55e;}

.alert{
display:none;
background:#ef4444;
padding:10px;
text-align:center;
font-weight:bold;
border-radius:8px;
margin-bottom:15px;
}

.stats{
display:grid;
grid-template-columns:repeat(4,1fr);
gap:15px;
margin-bottom:20px;
}

.stat{
background:#0a0a0a;
padding:15px;
border-radius:12px;
border:1px solid #1f1f1f;
}

.label{font-size:12px;color:#6b7280;}
.value{font-size:22px;font-weight:700;}

.grid{display:grid;grid-template-columns:1.2fr 1fr;gap:20px;}

.panel{
background:#0a0a0a;
padding:20px;
border-radius:16px;
border:1px solid #1f1f1f;
}

.file{
width:100%;
margin-bottom:10px;
padding:10px;
background:#050505;
border:1px solid #1f1f1f;
border-radius:10px;
color:white;
}

.btn{
padding:10px;
border:none;
border-radius:10px;
margin-top:8px;
cursor:pointer;
width:100%;
font-weight:600;
}

.primary{background:#22c55e;color:#000;}
.dark{background:#111;color:#fff;}

.logbox{
height:250px;
overflow:auto;
background:#030303;
padding:10px;
border-radius:10px;
font-size:13px;
border:1px solid #1a1a1a;
}

.ok{color:#22c55e;}
.bad{color:#ef4444;}
</style>
</head>

<body>

<div id="alertBar" class="alert">
⚠️ SECURITY THREAT DETECTED - OTA BLOCKED
</div>

<div class="topbar">
  <div class="logo">Secure<span>OTA</span></div>
  <div class="badge">Fleet Secure</div>
</div>

<div class="stats">
  <div class="stat"><div class="label">Vehicles</div><div class="value" id="vehicles">1200</div></div>
  <div class="stat"><div class="label">Updates</div><div class="value" id="updates">0</div></div>
  <div class="stat"><div class="label">Threats</div><div class="value" id="threats">0</div></div>
  <div class="stat"><div class="label">Status</div><div class="value ok" id="systemStatus">SECURE</div></div>
</div>

<div class="stats">
  <div class="stat"><div class="label">Version</div><div class="value" id="version"></div></div>
  <div class="stat"><div class="label">Risk</div><div class="value" id="risk"></div></div>
  <div class="stat"><div class="label">Signature</div><div class="value" id="sig"></div></div>
  <div class="stat"><div class="label">Hash</div><div class="value" id="hash"></div></div>
</div>

<div class="grid">

<div class="panel">
<h2>Firmware Deployment</h2>

<input type="file" id="firmware" class="file">
<input type="file" id="signature" class="file">
<input type="file" id="meta" class="file">

<div id="files"></div>

<button class="btn primary" onclick="upload()">Upload</button>
<button class="btn dark" onclick="install()">Install</button>
<button class="btn dark" onclick="rollback()">Rollback</button>
</div>

<div class="panel">
<h2>Logs</h2>
<div id="logs" class="logbox"></div>
</div>

</div>

<script>
const API_KEY="secure123";

let vehicles=1200;
let updates=0;
let threats=0;

// ===== SIMULATION =====
setInterval(()=>{
vehicles+=Math.floor(Math.random()*3);
updates=Math.floor(Math.random()*20);

document.getElementById("vehicles").innerText=vehicles;
document.getElementById("updates").innerText=updates;
},3000);

// ===== ALERT =====
function triggerAlert(){
document.getElementById("alertBar").style.display="block";
document.body.style.boxShadow="0 0 40px red inset";
document.getElementById("systemStatus").innerText="COMPROMISED";
document.getElementById("systemStatus").className="value bad";
threats++;
document.getElementById("threats").innerText=threats;
}

function clearAlert(){
document.getElementById("alertBar").style.display="none";
document.body.style.boxShadow="none";
document.getElementById("systemStatus").innerText="SECURE";
document.getElementById("systemStatus").className="value ok";
}

// ===== UPLOAD =====
function upload(){
const f=document.getElementById("firmware").files[0];
const s=document.getElementById("signature").files[0];
const m=document.getElementById("meta").files[0];

if(!f||!s||!m){alert("Select all files");return;}

const form=new FormData();
form.append("firmware",f);
form.append("signature",s);
form.append("meta",m);

fetch("/upload",{method:"POST",body:form})
.then(()=>fetchState());
}

// ===== ACTIONS =====
async function install(){
updates=1;
await fetch("/install",{headers:{"x-api-key":API_KEY}});
updates=0;
fetchState();
}

async function rollback(){
await fetch("/rollback",{headers:{"x-api-key":API_KEY}});
fetchState();
}

// ===== STATE =====
async function fetchState(){
const r=await fetch("/state");
const s=await r.json();

document.getElementById("version").innerText="v"+s.currentVersion;
document.getElementById("risk").innerText=s.risk;
document.getElementById("sig").innerText=s.sigStatus;
document.getElementById("hash").innerText=s.hashStatus;

document.getElementById("logs").innerHTML=s.logs.join("<br>");

if(s.uploadedFiles.length){
document.getElementById("files").innerHTML=s.uploadedFiles.join("<br>");
}

// 🚨 TRIGGER ALERT
if(s.risk==="Critical"){
triggerAlert();
}else{
clearAlert();
}
}

setInterval(fetchState,2000);
fetchState();
</script>

</body>
</html>`);
});

/* ============================= */
// UPLOAD (SAFE VERSION)
app.post("/upload", upload.fields([
  { name: "firmware" },
  { name: "signature" },
  { name: "meta" }
]), (req, res) => {

  try {
    if (!req.files.firmware || !req.files.signature || !req.files.meta) {
      log("❌ Upload failed");
      return res.redirect("/");
    }

    const fw = req.files.firmware[0];
    const sg = req.files.signature[0];
    const mt = req.files.meta[0];

    const base = Date.now() + "_" + fw.originalname;

    fs.renameSync(fw.path, `uploads/${base}`);
    fs.renameSync(sg.path, `uploads/${base}.sig`);
    fs.renameSync(mt.path, `uploads/${base}.json`);

    lastFirmware = base;

    state.uploadedFiles = [
      base,
      base + ".sig",
      base + ".json"
    ];

    log("📦 Firmware uploaded");

    res.redirect("/");

  } catch (err) {
    console.error(err);
    log("❌ Upload crash");
    res.redirect("/");
  }
});

/* ============================= */
// INSTALL
app.get("/install", auth, (req, res) => {

  try {
    if (!lastFirmware) return res.sendStatus(400);

    state.sigStatus = "-";
    state.hashStatus = "-";
    state.ecuStatus = "-";

    const file = fs.readFileSync(`uploads/${lastFirmware}`);
    const sig = fs.readFileSync(`uploads/${lastFirmware}.sig`);
    const meta = fs.readFileSync(`uploads/${lastFirmware}.json`);

    const valid = crypto.verify("sha256", Buffer.from(meta), publicKey, sig);

    if (!valid) {
      state.sigStatus = "INVALID";
      state.risk = "Critical";
      log("❌ Signature invalid");
      return res.sendStatus(400);
    }

    state.sigStatus = "VALID";

    let parsed;
    try {
      parsed = JSON.parse(meta);
    } catch {
      log("❌ Invalid metadata JSON");
      return res.sendStatus(400);
    }

    const hash = crypto.createHash("sha256").update(file).digest("hex");

    if (hash !== parsed.hash) {
      state.hashStatus = "MISMATCH";
      state.risk = "Critical";
      log("❌ Hash mismatch");
      return res.sendStatus(400);
    }

    state.hashStatus = "MATCH";
    state.ecuStatus = "ACCEPTED";

    state.lastGoodVersion = state.currentVersion;
    state.currentVersion = parsed.version;
    state.risk = "Low";

    log("✅ Firmware installed");

    res.sendStatus(200);

  } catch (err) {
    console.error(err);
    log("❌ Install crash");
    res.sendStatus(500);
  }
});

/* ============================= */
// ROLLBACK
app.get("/rollback", auth, (req, res) => {
  state.currentVersion = state.lastGoodVersion;
  state.risk = "Low";
  log("↩ Rollback completed");
  res.sendStatus(200);
});

/* ============================= */
app.listen(PORT, () => {
  console.log("Running on http://localhost:3000");
});