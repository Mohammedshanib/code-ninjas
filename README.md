# 🚗 SecureOTA — Cryptographically Enforced Firmware Updates

## 🔐 Overview

SecureOTA is a secure Over-The-Air (OTA) firmware update system designed for connected vehicles.

It ensures that **only authenticated and untampered firmware** can be installed by enforcing **cryptographic verification at the ECU level**.

> **Core Principle:**  
> Trust is not assumed — it is verified.

---

## ⚠️ Problem

Modern vehicles rely on OTA updates, but:

- Firmware can be tampered during transmission  
- OTA servers can be compromised  
- Vehicles may blindly install malicious updates  

This creates a **critical security risk** in Software Defined Vehicles (SDVs).

---

## 💡 Solution

SecureOTA prevents these attacks using:

- 🔑 **RSA Digital Signatures** → ensures authenticity  
- 🧾 **SHA-256 Hashing** → ensures integrity  
- 🔄 **Version Validation** → prevents rollback attacks  

Only firmware that passes **all checks** is allowed to install.

---

## 🏗️ System Architecture
Signing Authority (Private Key)
↓
OTA Server
↓
Verification Engine (Public Key)
↓
Vehicle ECU

> The OTA server is NOT trusted — verification is enforced independently.

---

## 🔁 Workflow
Firmware → Hash → Sign → Upload → Verify → Install

### Verification Steps:
1. Signature validation (RSA)
2. Hash integrity check (SHA-256)
3. Version check (anti-rollback)
4. ECU-level acceptance

---

## 🚨 Attack Prevention

| Attack Type        | Protection Mechanism          |
|-------------------|------------------------------|
| Tampered firmware | Hash mismatch detection      |
| Unauthorized source | Signature verification     |
| Replay attack     | Version validation           |

---

## 💻 Features

- Secure firmware upload (binary + signature + metadata)
- Real-time verification pipeline
- Cryptographically enforced installation
- Rollback mechanism
- Interactive dashboard with logs

---

## 🧪 Demo Scenarios

### ✅ Valid Firmware
- Signature ✔  
- Hash ✔  
- ECU ✔  
→ Firmware installed successfully  

### ❌ Tampered Firmware
- Signature ❌ or Hash mismatch  
→ Installation blocked  

---

## 🛠️ Tech Stack

- **Backend:** Node.js (Express)  
- **Crypto:** Node.js `crypto` module (RSA, SHA-256)  
- **Frontend:** HTML, CSS, JavaScript  
- **File Handling:** Multer  

---

## 📁 Project Structure
secure-ota/
│
├── server.js
├── sign.js
├── ecu.js
├── keys/
│ ├── private.pem
│ └── public.pem
├── uploads/
├── package.json

---

## ⚙️ Setup Instructions

### 1. Install dependencies

npm install

### 2. Start server
node server.js
http://localhost:3000


---

## ✍️ Signing Firmware

node sign.js firmware.bin

This generates:
- `firmware.bin.sig`
- `firmware.bin.json`

---

## 🔒 Security Model

- Private key is used only for signing  
- Public key is used for verification  
- ECU enforces final trust decision  

> Even if the OTA server is compromised, attackers cannot push valid firmware without the private key.

---

## 🚀 Future Improvements

- Secure boot integration  
- Hardware-backed key storage (TPM/HSM)  
- Encrypted firmware updates  
- Fleet-scale deployment  

---

## 🧠 Key Insight

> We don’t trust the server — we trust cryptography.

---

## 👨‍💻 Authors
  
- Team: Code Ninjas (code ninjas)
