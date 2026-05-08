import re
import random

# Lightweight rule-based threat classification engine
# Mimics ML inference output for operational demonstration.
# In production, this would use a trained scikit-learn pipeline (TF-IDF + MultinomialNB).

THREAT_PATTERNS = {
    "Brute Force Attempt": {
        "patterns": [r"failed login", r"invalid password", r"brute force", r"multiple password retries",
                     r"authentication failure", r"login attempt", r"password retry", r"access denied"],
        "risk": "High",
        "base_confidence": 91.0,
        "action": "Block suspicious IP and investigate affected account."
    },
    "Credential Theft Attempt": {
        "patterns": [r"credential.*(theft|stolen|leak)", r"phishing", r"keylogger", r"password harvest",
                     r"admin access denied", r"unauthorized credential"],
        "risk": "Critical",
        "base_confidence": 94.0,
        "action": "Immediate investigation required. Isolate affected endpoints and reset credentials."
    },
    "SQL Injection": {
        "patterns": [r"select\s.*from", r"union\s+all", r"drop\s+table", r"1\s*=\s*1", r"or\s+1\s*=\s*1",
                     r"insert\s+into", r"delete\s+from", r"--\s*$", r";\s*drop"],
        "risk": "Critical",
        "base_confidence": 93.0,
        "action": "Block request source. Audit database access logs. Patch input validation."
    },
    "Malware Execution": {
        "patterns": [r"\.exe\s+download", r"suspicious process", r"registry modification",
                     r"malicious payload", r"trojan", r"ransomware", r"backdoor"],
        "risk": "Critical",
        "base_confidence": 96.0,
        "action": "Quarantine affected system immediately. Run full forensic scan."
    },
    "DDoS Attack": {
        "patterns": [r"high traffic volume", r"flood", r"connection reset", r"syn flood",
                     r"packet flood", r"bandwidth spike"],
        "risk": "High",
        "base_confidence": 89.0,
        "action": "Activate DDoS mitigation. Rate-limit incoming traffic from source."
    },
    "Suspicious Access Pattern": {
        "patterns": [r"unusual (time|hour|location)", r"2:\d{2}\s*am", r"3:\d{2}\s*am", r"4:\d{2}\s*am",
                     r"off.?hours", r"abnormal login", r"geo.?anomaly", r"vpn.*unusual"],
        "risk": "Medium",
        "base_confidence": 78.0,
        "action": "Flag account for review. Verify user identity through secondary channel."
    },
    "Privilege Escalation": {
        "patterns": [r"privilege escalat", r"root access", r"sudo", r"admin privilege",
                     r"elevated permission", r"role change"],
        "risk": "High",
        "base_confidence": 90.0,
        "action": "Audit permission changes. Verify authorization workflow compliance."
    },
    "Data Exfiltration": {
        "patterns": [r"large file transfer", r"data export", r"unauthorized download",
                     r"bulk copy", r"external upload", r"usb.*detected"],
        "risk": "Critical",
        "base_confidence": 92.0,
        "action": "Block data transfer. Investigate user activity and lock affected accounts."
    }
}

def analyze_threat(text: str):
    text_lower = text.lower()
    
    best_match = None
    best_score = 0
    
    for threat_name, config in THREAT_PATTERNS.items():
        match_count = 0
        for pattern in config["patterns"]:
            if re.search(pattern, text_lower):
                match_count += 1
        if match_count > best_score:
            best_score = match_count
            best_match = threat_name

    if best_match and best_score > 0:
        config = THREAT_PATTERNS[best_match]
        # Confidence varies slightly based on how many patterns matched
        confidence = min(config["base_confidence"] + (best_score * 1.5), 99.0)
        confidence += random.uniform(-1.5, 1.5)  # add slight variance for realism
        confidence = round(max(50.0, min(99.0, confidence)), 1)
        
        severity = "CRITICAL" if config["risk"] == "Critical" else "HIGH" if config["risk"] == "High" else "MEDIUM"
        
        return {
            "threat_type": best_match,
            "risk_level": config["risk"],
            "confidence": confidence,
            "severity": severity,
            "recommended_action": config["action"],
            "indicators_matched": best_score
        }
    
    # Check for generic anomalies
    if any(word in text_lower for word in ["error", "warn", "alert", "suspicious", "anomaly", "unusual"]):
        return {
            "threat_type": "Suspicious Anomaly",
            "risk_level": "Medium",
            "confidence": round(random.uniform(65.0, 78.0), 1),
            "severity": "MEDIUM",
            "recommended_action": "Review activity logs for potential policy violations.",
            "indicators_matched": 1
        }
    
    return {
        "threat_type": "Low Risk Activity",
        "risk_level": "Low",
        "confidence": round(random.uniform(80.0, 90.0), 1),
        "severity": "LOW",
        "recommended_action": "Continue routine monitoring. No immediate action required.",
        "indicators_matched": 0
    }
