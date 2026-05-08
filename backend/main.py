"""
VeriShield Backend - Flask API Server
Cyber forensic platform with evidence verification and threat analysis
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import hashlib
import os
import uuid
from datetime import datetime
from typing import Tuple, Dict, Any
import mimetypes

from blockchain import EvidenceBlockchain
from ml_model import CyberThreatAnalyzer

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
ALLOWED_EXTENSIONS = {'txt', 'log', 'csv', 'pdf', 'jpg', 'jpeg', 'png'}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# Initialize blockchain and threat analyzer
blockchain = EvidenceBlockchain()
threat_analyzer = CyberThreatAnalyzer()

# In-memory storage for analysis results
analysis_results = {}
verification_results = {}


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def calculate_file_hash(file_path: str) -> str:
    """Calculate SHA-256 hash of file"""
    sha256_hash = hashlib.sha256()
    with open(file_path, "rb") as f:
        for byte_block in iter(lambda: f.read(4096), b""):
            sha256_hash.update(byte_block)
    return sha256_hash.hexdigest()


def calculate_content_hash(content: str) -> str:
    """Calculate SHA-256 hash of text content"""
    return hashlib.sha256(content.encode()).hexdigest()


@app.route('/api/health', methods=['GET'])
def health_check():
    """API health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "VeriShield",
        "timestamp": datetime.utcnow().isoformat(),
        "blockchain_length": blockchain.get_chain_length(),
        "blockchain_valid": blockchain.validate_chain()
    }), 200


@app.route('/api/threat-analysis/upload', methods=['POST'])
def upload_threat_analysis():
    """Upload suspicious activity for threat analysis"""
    try:
        if 'file' not in request.files and 'content' not in request.form:
            return jsonify({"error": "No file or content provided"}), 400

        analysis_id = str(uuid.uuid4())[:12]

        # Handle file upload
        if 'file' in request.files:
            file = request.files['file']
            if file.filename == '':
                return jsonify({"error": "No selected file"}), 400

            if not allowed_file(file.filename):
                return jsonify({"error": "File type not allowed"}), 400

            filename = secure_filename(file.filename)
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], f"{analysis_id}_{filename}")
            file.save(file_path)

            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
        else:
            content = request.form.get('content', '')

        # Perform threat analysis
        analysis = threat_analyzer.analyze_activity(content)

        result = {
            "analysis_id": analysis_id,
            "timestamp": datetime.utcnow().isoformat(),
            "threat_type": analysis.threat_type,
            "risk_level": analysis.risk_level,
            "confidence_score": analysis.confidence_score,
            "recommended_action": analysis.recommended_action,
            "detected_indicators": analysis.detected_indicators,
            "content_preview": content[:500] + "..." if len(content) > 500 else content,
        }

        # Store result
        analysis_results[analysis_id] = result

        return jsonify(result), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/threat-analysis/<analysis_id>', methods=['GET'])
def get_threat_analysis(analysis_id):
    """Retrieve threat analysis result"""
    if analysis_id not in analysis_results:
        return jsonify({"error": "Analysis not found"}), 404

    return jsonify(analysis_results[analysis_id]), 200


@app.route('/api/evidence/upload', methods=['POST'])
def upload_evidence():
    """Upload digital evidence for authenticity verification"""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400

        if not allowed_file(file.filename):
            return jsonify({"error": "File type not allowed"}), 400

        # Generate evidence ID
        evidence_id = str(uuid.uuid4())

        # Save file
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], f"{evidence_id}_{filename}")
        file.save(file_path)

        # Calculate hash
        evidence_hash = calculate_file_hash(file_path)

        # Get file type
        file_ext = filename.rsplit('.', 1)[1].lower()
        evidence_type = mimetypes.guess_type(filename)[0] or file_ext

        # Add to blockchain
        metadata = {
            "original_filename": filename,
            "file_size": os.path.getsize(file_path),
            "uploaded_by": request.form.get('uploaded_by', 'unknown'),
            "case_number": request.form.get('case_number', ''),
            "description": request.form.get('description', '')
        }

        block = blockchain.add_evidence(
            evidence_id=evidence_id,
            evidence_hash=evidence_hash,
            evidence_name=filename,
            evidence_type=evidence_type,
            metadata=metadata
        )

        result = {
            "evidence_id": evidence_id,
            "filename": filename,
            "evidence_hash": evidence_hash,
            "timestamp": block.timestamp,
            "status": "AUTHENTIC",
            "verification_status": block.verification_status,
            "integrity_score": block.integrity_score,
            "message": "✔ Evidence Recorded - Integrity Baseline Established",
            "metadata": metadata
        }

        # Store verification result
        verification_results[evidence_id] = result

        return jsonify(result), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/evidence/verify', methods=['POST'])
def verify_evidence():
    """Verify if evidence has been tampered with"""
    try:
        if 'file' not in request.files or 'evidence_id' not in request.form:
            return jsonify({"error": "File and evidence_id required"}), 400

        file = request.files['file']
        evidence_id = request.form.get('evidence_id')

        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400

        # Save uploaded file temporarily
        filename = secure_filename(file.filename)
        temp_path = os.path.join(app.config['UPLOAD_FOLDER'], f"verify_{evidence_id}_{filename}")
        file.save(temp_path)

        # Calculate current hash
        current_hash = calculate_file_hash(temp_path)

        # Verify against blockchain
        verification = blockchain.verify_evidence(evidence_id, current_hash)

        # Clean up temp file
        os.remove(temp_path)

        # Prepare response
        result = {
            "evidence_id": evidence_id,
            "verification_timestamp": datetime.utcnow().isoformat(),
            "verified": verification["verified"],
            "status": verification["status"],
            "message": verification["message"],
            "integrity_score": verification["integrity_score"],
            "tampering_detected": verification["tampering_detected"],
            "original_hash": verification["original_hash"],
            "current_hash": verification["current_hash"],
            "hash_match": verification["verified"],
            "block_timestamp": verification["timestamp"],
            "block_index": verification["block_index"]
        }

        status_code = 200 if verification["verified"] else 200  # Both return 200, different data

        return jsonify(result), status_code

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/ledger/records', methods=['GET'])
def get_ledger_records():
    """Get all blockchain records for ledger display"""
    try:
        records = blockchain.get_blockchain_records()
        return jsonify({
            "records": records,
            "total_records": len(records),
            "blockchain_valid": blockchain.validate_chain()
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/ledger/summary', methods=['GET'])
def get_ledger_summary():
    """Get dashboard summary of blockchain"""
    try:
        summary = blockchain.get_dashboard_summary()
        return jsonify(summary), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/ledger/evidence/<evidence_id>', methods=['GET'])
def get_evidence_history(evidence_id):
    """Get complete history of specific evidence"""
    try:
        history = blockchain.get_evidence_history(evidence_id)
        if not history:
            return jsonify({"error": "Evidence not found"}), 404

        return jsonify(history), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    """Get dashboard data"""
    try:
        summary = blockchain.get_dashboard_summary()
        recent_analyses = list(analysis_results.values())[-5:] if analysis_results else []
        recent_evidence = list(verification_results.values())[-5:] if verification_results else []

        return jsonify({
            "blockchain_summary": summary,
            "recent_analyses": recent_analyses,
            "recent_evidence": recent_evidence,
            "timestamp": datetime.utcnow().isoformat()
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/system/status', methods=['GET'])
def system_status():
    """Get overall system status"""
    try:
        return jsonify({
            "service": "VeriShield",
            "status": "operational",
            "version": "1.0.0",
            "timestamp": datetime.utcnow().isoformat(),
            "blockchain": {
                "chain_length": blockchain.get_chain_length(),
                "is_valid": blockchain.validate_chain(),
                "evidence_count": len([b for b in blockchain.chain if b.evidence_id != "GENESIS"])
            },
            "analyses_performed": len(analysis_results),
            "evidence_verified": len(verification_results)
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/', methods=['GET'])
def root():
    """Root endpoint"""
    return jsonify({
        "service": "VeriShield Backend API",
        "description": "AI-Powered Digital Evidence Integrity Platform",
        "version": "1.0.0",
        "endpoints": {
            "health": "/api/health",
            "threat_analysis": "/api/threat-analysis/upload",
            "evidence_upload": "/api/evidence/upload",
            "evidence_verify": "/api/evidence/verify",
            "ledger": "/api/ledger/records",
            "dashboard": "/api/dashboard",
            "status": "/api/system/status"
        }
    }), 200


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
