from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import hashlib
import time
from typing import List, Optional

from blockchain import ledger
from ml_model import analyze_threat

app = FastAPI(title="VeriShield API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store for threat analysis history
threat_history: list = []
verification_history: list = []

class ThreatAnalysisRequest(BaseModel):
    text: str

@app.get("/")
def read_root():
    return {"message": "VeriShield API is running."}

# ─── Evidence Endpoints ─────────────────────────────────────────────────────

@app.post("/api/evidence/upload")
async def upload_evidence(file: UploadFile = File(...)):
    content = await file.read()
    file_hash = hashlib.sha256(content).hexdigest()
    evidence_id = file.filename
    block = ledger.add_block(evidence_id, file_hash, "Authentic")
    
    record = {
        "evidence_id": evidence_id,
        "hash": file_hash,
        "block_index": block.index,
        "timestamp": block.timestamp,
        "status": "Authentic"
    }
    verification_history.append(record)
    
    return {
        "message": "Evidence registered in blockchain ledger",
        "evidence_id": evidence_id,
        "hash": file_hash,
        "block_index": block.index,
        "timestamp": block.timestamp,
        "status": "Authentic"
    }

@app.post("/api/evidence/verify")
async def verify_evidence(file: UploadFile = File(...)):
    content = await file.read()
    current_hash = hashlib.sha256(content).hexdigest()
    evidence_id = file.filename
    
    record = ledger.get_evidence_record(evidence_id)
    
    if not record:
        raise HTTPException(status_code=404, detail="Evidence not found in blockchain ledger. Please register it first.")
    
    original_hash = record.evidence_hash
    
    if current_hash == original_hash:
        ledger.add_block(evidence_id, current_hash, "Authentic")
        result = {
            "status": "Authentic",
            "original_hash": original_hash,
            "current_hash": current_hash,
            "evidence_id": evidence_id,
            "timestamp": time.time(),
            "integrity_score": 100,
            "message": "Evidence Authentic. Integrity Verified. Blockchain Record Valid."
        }
    else:
        ledger.add_block(evidence_id, current_hash, "Tampered")
        result = {
            "status": "Tampered",
            "original_hash": original_hash,
            "current_hash": current_hash,
            "evidence_id": evidence_id,
            "timestamp": time.time(),
            "integrity_score": 0,
            "message": "Evidence Integrity Failure. Possible Evidence Modification Detected."
        }
    
    verification_history.append(result)
    return result

# ─── Ledger Endpoints ────────────────────────────────────────────────────────

@app.get("/api/ledger")
def get_ledger():
    return [block.to_dict() for block in ledger.chain]

@app.get("/api/ledger/stats")
def get_ledger_stats():
    total = len(ledger.chain)
    authentic = sum(1 for b in ledger.chain if b.verification_status == "Authentic")
    tampered = sum(1 for b in ledger.chain if b.verification_status == "Tampered")
    return {
        "total_blocks": total,
        "authentic_count": authentic,
        "tampered_count": tampered,
        "chain_valid": ledger.is_chain_valid()
    }

# ─── Threat Analysis Endpoints ───────────────────────────────────────────────

@app.post("/api/threats/analyze")
def analyze_threats_text(req: ThreatAnalysisRequest):
    result = analyze_threat(req.text)
    result["source"] = "text_input"
    result["timestamp"] = time.time()
    threat_history.append(result)
    return result

@app.post("/api/threats/analyze-file")
async def analyze_threats_file(file: UploadFile = File(...)):
    content = await file.read()
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        text = content.decode("latin-1")
    
    result = analyze_threat(text)
    result["source"] = file.filename
    result["timestamp"] = time.time()
    threat_history.append(result)
    return result

@app.get("/api/threats/history")
def get_threat_history():
    return list(reversed(threat_history[-20:]))  # last 20, newest first

# ─── Dashboard Stats ─────────────────────────────────────────────────────────

@app.get("/api/dashboard/stats")
def get_dashboard_stats():
    total_blocks = len(ledger.chain)
    total_threats = len(threat_history)
    total_verifications = len(verification_history)
    tamper_count = sum(1 for v in verification_history if v.get("status") == "Tampered")
    authentic_count = sum(1 for v in verification_history if v.get("status") == "Authentic")
    critical_threats = sum(1 for t in threat_history if t.get("risk_level") == "Critical")
    
    return {
        "total_blocks": total_blocks,
        "total_threats_analyzed": total_threats,
        "total_verifications": total_verifications,
        "tamper_detections": tamper_count,
        "authentic_verifications": authentic_count,
        "critical_threats": critical_threats,
        "chain_valid": ledger.is_chain_valid(),
        "recent_verifications": list(reversed(verification_history[-5:])),
        "recent_threats": list(reversed(threat_history[-5:]))
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
