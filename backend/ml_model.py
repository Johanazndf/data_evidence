"""
VeriShield Threat Analysis - Lightweight ML-based threat detection
Analyzes suspicious cyber activity and provides threat intelligence
"""

import re
from typing import Tuple, List, Dict
from dataclasses import dataclass
from enum import Enum


class ThreatType(Enum):
    """Classification of threat types"""
    BRUTE_FORCE = "Brute Force Attempt"
    PHISHING = "Phishing Attempt"
    SUSPICIOUS_ACCESS = "Suspicious Access Behavior"
    CREDENTIAL_THEFT = "Credential Theft Attempt"
    ABNORMAL_LOGIN = "Abnormal Login Pattern"
    DATA_EXFILTRATION = "Data Exfiltration Activity"
    MALWARE_SIGNATURE = "Malware Signature Detected"
    UNAUTHORIZED_ACCESS = "Unauthorized Access"
    DDOS_ACTIVITY = "DDoS Activity"
    ANOMALOUS_NETWORK = "Anomalous Network Behavior"
    UNKNOWN = "Unknown Activity"


class RiskLevel(Enum):
    """Risk severity levels"""
    CRITICAL = "Critical"
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"
    INFO = "Informational"


@dataclass
class ThreatAnalysis:
    """Results of threat analysis"""
    threat_type: str
    risk_level: str
    confidence_score: float
    recommended_action: str
    detected_indicators: List[str]
    raw_analysis: str


class CyberThreatAnalyzer:
    """Analyzes logs and activity for cyber threats"""

    def __init__(self):
        """Initialize threat analyzer with patterns"""
        self.threat_patterns = self._initialize_patterns()

    def _initialize_patterns(self) -> dict:
        """Initialize regex patterns for threat detection"""
        return {
            "failed_login": [
                r"(?i)(failed.*login|login.*failed|authentication.*failed|denied)",
                r"(?i)(invalid.*password|wrong.*password|incorrect.*password)",
                r"(?i)(access.*denied|permission.*denied)",
            ],
            "multiple_attempts": [
                r"(?i)(multiple.*attempt|retry|retries)",
                r"(?i)(repeated.*login|login.*retry)",
                r"(?i)(\d+.*(?:attempt|retry|try))",
            ],
            "suspicious_ip": [
                r"(?i)(suspicious.*ip|unknown.*ip|foreign.*ip)",
                r"(?i)(ip\s*[:\s=]*\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})",
            ],
            "brute_force_indicators": [
                r"(?i)(brute.*force|password.*attack|dictionary.*attack)",
            ],
            "phishing_indicators": [
                r"(?i)(phishing|suspicious.*link|malicious.*link)",
                r"(?i)(credential.*harvest|fake.*login)",
            ],
            "credential_indicators": [
                r"(?i)(credential|password|secret|token|api.*key)",
            ],
            "anomalous_time": [
                r"(?i)(unusual.*time|odd.*hour|2:1[0-4]\s*(?:am|AM)|3:\d+\s*(?:am|AM)|4:\d+\s*(?:am|AM))",
            ],
            "data_access": [
                r"(?i)(download|export|copy|exfiltrat|data.*access)",
            ],
            "admin_activity": [
                r"(?i)(admin|root|sudo|privilege|elevation)",
            ],
            "network_scanning": [
                r"(?i)(scan|port.*scan|network.*scan|reconnaissance)",
            ],
        }

    def analyze_activity(self, content: str) -> ThreatAnalysis:
        """
        Analyze suspicious activity log/content
        Returns threat classification and recommendations
        """
        content_lower = content.lower()
        content_length = len(content)

        # Initialize detection scores
        threat_scores = {}

        # Check for brute force indicators
        brute_force_score = self._calculate_indicator_score(
            content_lower, "failed_login", weight=3
        ) + self._calculate_indicator_score(content_lower, "multiple_attempts", weight=2)

        if self._has_pattern_match(content_lower, "brute_force_indicators"):
            brute_force_score += 2

        if brute_force_score > 0:
            threat_scores["brute_force"] = brute_force_score

        # Check for phishing indicators
        phishing_score = self._calculate_indicator_score(
            content_lower, "phishing_indicators", weight=2
        )
        if "click" in content_lower or "link" in content_lower:
            phishing_score += 1

        if phishing_score > 0:
            threat_scores["phishing"] = phishing_score

        # Check for suspicious access patterns
        suspicious_access_score = self._calculate_indicator_score(
            content_lower, "anomalous_time", weight=2
        ) + self._calculate_indicator_score(
            content_lower, "suspicious_ip", weight=2
        )

        if suspicious_access_score > 0:
            threat_scores["suspicious_access"] = suspicious_access_score

        # Check for credential theft
        credential_score = self._calculate_indicator_score(
            content_lower, "credential_indicators", weight=1
        )
        if "theft" in content_lower or "stolen" in content_lower:
            credential_score += 2

        if credential_score > 0:
            threat_scores["credential_theft"] = credential_score

        # Check for data exfiltration
        exfil_score = self._calculate_indicator_score(
            content_lower, "data_access", weight=2
        )
        if "gigabyte" in content_lower or "gb" in content_lower or "large" in content_lower:
            exfil_score += 1

        if exfil_score > 0:
            threat_scores["data_exfiltration"] = exfil_score

        # Check for network reconnaissance
        network_score = self._calculate_indicator_score(
            content_lower, "network_scanning", weight=2
        )

        if network_score > 0:
            threat_scores["anomalous_network"] = network_score

        # Check for admin privilege escalation
        if self._has_pattern_match(content_lower, "admin_activity"):
            threat_scores["privilege_escalation"] = 2

        # Determine primary threat
        if not threat_scores:
            return ThreatAnalysis(
                threat_type=ThreatType.UNKNOWN.value,
                risk_level=RiskLevel.INFO.value,
                confidence_score=15.0,
                recommended_action="Monitor for additional indicators. No immediate action required.",
                detected_indicators=[],
                raw_analysis=f"Analyzed {content_length} characters of activity. No known threat patterns detected."
            )

        primary_threat_key = max(threat_scores, key=threat_scores.get)
        threat_score = threat_scores[primary_threat_key]

        # Map threat key to ThreatType
        threat_mapping = {
            "brute_force": ThreatType.BRUTE_FORCE,
            "phishing": ThreatType.PHISHING,
            "suspicious_access": ThreatType.SUSPICIOUS_ACCESS,
            "credential_theft": ThreatType.CREDENTIAL_THEFT,
            "data_exfiltration": ThreatType.DATA_EXFILTRATION,
            "anomalous_network": ThreatType.ANOMALOUS_NETWORK,
            "privilege_escalation": ThreatType.UNAUTHORIZED_ACCESS,
        }

        threat_type = threat_mapping.get(primary_threat_key, ThreatType.UNKNOWN)

        # Calculate confidence and risk
        confidence = min(95.0, 30.0 + (threat_score * 15))
        risk_level = self._calculate_risk_level(threat_type, confidence)

        # Generate recommended actions
        recommended_action = self._get_recommended_action(threat_type, confidence)

        # Extract detected indicators
        detected_indicators = self._extract_indicators(content)

        return ThreatAnalysis(
            threat_type=threat_type.value,
            risk_level=risk_level.value,
            confidence_score=round(confidence, 1),
            recommended_action=recommended_action,
            detected_indicators=detected_indicators,
            raw_analysis=f"Threat score: {threat_score}. Analyzed for {len(threat_scores)} threat categories."
        )

    def _calculate_indicator_score(self, text: str, pattern_key: str, weight: float = 1.0) -> float:
        """Calculate score based on pattern matches"""
        patterns = self.threat_patterns.get(pattern_key, [])
        match_count = 0

        for pattern in patterns:
            matches = len(re.findall(pattern, text))
            match_count += matches

        return min(match_count * weight, 5.0)

    def _has_pattern_match(self, text: str, pattern_key: str) -> bool:
        """Check if text matches any pattern in category"""
        patterns = self.threat_patterns.get(pattern_key, [])
        for pattern in patterns:
            if re.search(pattern, text):
                return True
        return False

    def _calculate_risk_level(self, threat_type: ThreatType, confidence: float) -> RiskLevel:
        """Determine risk level based on threat type and confidence"""
        critical_threats = [
            ThreatType.MALWARE_SIGNATURE,
            ThreatType.DATA_EXFILTRATION,
            ThreatType.DDOS_ACTIVITY,
        ]

        high_threats = [
            ThreatType.BRUTE_FORCE,
            ThreatType.CREDENTIAL_THEFT,
            ThreatType.UNAUTHORIZED_ACCESS,
        ]

        if threat_type in critical_threats:
            return RiskLevel.CRITICAL if confidence > 70 else RiskLevel.HIGH
        elif threat_type in high_threats:
            return RiskLevel.HIGH if confidence > 65 else RiskLevel.MEDIUM
        elif threat_type in [ThreatType.SUSPICIOUS_ACCESS, ThreatType.PHISHING, ThreatType.ANOMALOUS_NETWORK]:
            return RiskLevel.MEDIUM if confidence > 60 else RiskLevel.LOW
        else:
            return RiskLevel.LOW

    def _get_recommended_action(self, threat_type: ThreatType, confidence: float) -> str:
        """Get recommended action based on threat type"""
        actions = {
            ThreatType.BRUTE_FORCE: "Block suspicious IP immediately and enforce account lockout. Investigate affected accounts for unauthorized access.",
            ThreatType.PHISHING: "Alert users immediately. Do not click suspicious links. Report phishing attempt to security team.",
            ThreatType.SUSPICIOUS_ACCESS: "Verify access legitimacy. Review user activity and enable additional monitoring.",
            ThreatType.CREDENTIAL_THEFT: "Reset compromised credentials immediately. Force re-authentication for all active sessions.",
            ThreatType.ABNORMAL_LOGIN: "Verify user identity and enable MFA if not already active.",
            ThreatType.DATA_EXFILTRATION: "Isolate affected systems immediately. Begin forensic investigation.",
            ThreatType.UNAUTHORIZED_ACCESS: "Revoke access permissions immediately. Begin incident response procedures.",
            ThreatType.DDOS_ACTIVITY: "Activate DDoS mitigation. Contact ISP if needed. Monitor system resources.",
            ThreatType.MALWARE_SIGNATURE: "Isolate system immediately. Run full system scan. Do not execute suspicious files.",
            ThreatType.ANOMALOUS_NETWORK: "Review network logs. Check for data exfiltration. Monitor bandwidth.",
            ThreatType.UNKNOWN: "Review logs manually. Continue monitoring for additional indicators.",
        }

        action = actions.get(threat_type, "Monitor for additional suspicious activity.")

        if confidence > 85:
            action = "🔴 URGENT: " + action
        elif confidence > 70:
            action = "🟠 IMPORTANT: " + action

        return action

    def _extract_indicators(self, content: str) -> List[str]:
        """Extract IoCs (Indicators of Compromise) from content"""
        indicators = []

        # Extract IPs
        ips = re.findall(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', content)
        for ip in set(ips):
            if not ip.startswith("192.168") and ip != "127.0.0.1":
                indicators.append(f"IP: {ip}")

        # Extract suspicious keywords
        keywords = re.findall(r'(?i)(failed|denied|error|warning|alert|suspicious)', content)
        if len(keywords) > 5:
            indicators.append(f"Multiple anomalies detected ({len(keywords)} instances)")

        # Extract timestamps
        timestamps = re.findall(r'\d{1,2}:\d{2}\s*(?:AM|PM|am|pm|UTC)', content)
        if len(timestamps) > 0:
            indicators.append(f"Activity at: {timestamps[0]}")

        return indicators[:5]  # Return top 5 indicators

    def batch_analyze(self, contents: List[str]) -> List[ThreatAnalysis]:
        """Analyze multiple activity logs"""
        return [self.analyze_activity(content) for content in contents]
