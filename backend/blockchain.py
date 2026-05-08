"""
VeriShield Blockchain - Evidence Integrity Verification System
Simple blockchain implementation for forensic evidence tracking and tamper detection
"""

import hashlib
import json
import time
from dataclasses import dataclass, asdict
from typing import List, Optional
from datetime import datetime


@dataclass
class Block:
    """Represents a forensic evidence block in the blockchain"""
    index: int
    timestamp: str
    evidence_id: str
    evidence_hash: str
    evidence_name: str
    evidence_type: str
    previous_hash: str
    verification_status: str  # AUTHENTIC, TAMPERED, UNVERIFIED
    integrity_score: float
    metadata: dict

    def to_dict(self) -> dict:
        """Convert block to dictionary"""
        return asdict(self)

    def calculate_hash(self) -> str:
        """Calculate SHA-256 hash of block"""
        block_string = json.dumps(self.to_dict(), sort_keys=True)
        return hashlib.sha256(block_string.encode()).hexdigest()


class EvidenceBlockchain:
    """Blockchain for managing digital evidence integrity"""

    def __init__(self):
        """Initialize blockchain with genesis block"""
        self.chain: List[Block] = []
        self.evidence_hashes: dict = {}  # Store original hashes for verification
        self.create_genesis_block()

    def create_genesis_block(self) -> Block:
        """Create the first block in the blockchain"""
        genesis_block = Block(
            index=0,
            timestamp=datetime.utcnow().isoformat(),
            evidence_id="GENESIS",
            evidence_hash="0" * 64,
            evidence_name="Genesis Block",
            evidence_type="SYSTEM",
            previous_hash="0",
            verification_status="AUTHENTIC",
            integrity_score=100.0,
            metadata={"system": "VeriShield", "version": "1.0"}
        )
        self.chain.append(genesis_block)
        return genesis_block

    def get_previous_hash(self) -> str:
        """Get hash of the last block in chain"""
        if len(self.chain) > 0:
            return self.chain[-1].calculate_hash()
        return "0"

    def add_evidence(
        self,
        evidence_id: str,
        evidence_hash: str,
        evidence_name: str,
        evidence_type: str,
        metadata: Optional[dict] = None
    ) -> Block:
        """
        Add evidence to blockchain with integrity record
        """
        # Store original hash for verification
        self.evidence_hashes[evidence_id] = evidence_hash

        new_block = Block(
            index=len(self.chain),
            timestamp=datetime.utcnow().isoformat(),
            evidence_id=evidence_id,
            evidence_hash=evidence_hash,
            evidence_name=evidence_name,
            evidence_type=evidence_type,
            previous_hash=self.get_previous_hash(),
            verification_status="AUTHENTIC",
            integrity_score=100.0,
            metadata=metadata or {}
        )

        self.chain.append(new_block)
        return new_block

    def verify_evidence(self, evidence_id: str, current_hash: str) -> dict:
        """
        Verify if evidence has been tampered with
        Returns verification status and integrity analysis
        """
        if evidence_id not in self.evidence_hashes:
            return {
                "verified": False,
                "status": "NOT_FOUND",
                "message": "Evidence not found in blockchain records",
                "integrity_score": 0.0,
                "tampering_detected": False
            }

        original_hash = self.evidence_hashes[evidence_id]
        is_authentic = original_hash == current_hash

        # Find the block in chain
        evidence_block = None
        for block in self.chain:
            if block.evidence_id == evidence_id:
                evidence_block = block
                break

        if is_authentic:
            integrity_score = 100.0
            status = "AUTHENTIC"
            message = "Evidence integrity verified. No tampering detected."
            tampering_detected = False
        else:
            integrity_score = 0.0
            status = "TAMPERED"
            message = "⚠ EVIDENCE INTEGRITY FAILURE - Possible modification detected"
            tampering_detected = True

        # Update block status
        if evidence_block:
            evidence_block.verification_status = status
            evidence_block.integrity_score = integrity_score

        return {
            "verified": is_authentic,
            "status": status,
            "message": message,
            "original_hash": original_hash,
            "current_hash": current_hash,
            "integrity_score": integrity_score,
            "tampering_detected": tampering_detected,
            "timestamp": evidence_block.timestamp if evidence_block else None,
            "block_index": evidence_block.index if evidence_block else None
        }

    def get_blockchain_records(self) -> List[dict]:
        """Get all blockchain records formatted for display"""
        records = []
        for block in self.chain:
            if block.evidence_id != "GENESIS":  # Skip genesis block in output
                records.append({
                    "evidence_id": block.evidence_id,
                    "evidence_name": block.evidence_name,
                    "evidence_type": block.evidence_type,
                    "timestamp": block.timestamp,
                    "status": block.verification_status,
                    "integrity_score": block.integrity_score,
                    "evidence_hash": block.evidence_hash[:16] + "..." if len(block.evidence_hash) > 16 else block.evidence_hash,
                    "previous_hash": block.previous_hash[:16] + "..." if len(block.previous_hash) > 16 else block.previous_hash,
                    "metadata": block.metadata
                })
        return records

    def get_chain_length(self) -> int:
        """Get number of blocks in chain"""
        return len(self.chain)

    def validate_chain(self) -> bool:
        """Validate blockchain integrity"""
        for i in range(1, len(self.chain)):
            current_block = self.chain[i]
            previous_block = self.chain[i - 1]

            if current_block.previous_hash != previous_block.calculate_hash():
                return False

        return True

    def get_evidence_history(self, evidence_id: str) -> dict:
        """Get complete history of evidence in blockchain"""
        for block in self.chain:
            if block.evidence_id == evidence_id:
                return block.to_dict()
        return None

    def get_dashboard_summary(self) -> dict:
        """Get summary statistics for dashboard"""
        authentic_count = sum(
            1 for block in self.chain 
            if block.verification_status == "AUTHENTIC" and block.evidence_id != "GENESIS"
        )
        tampered_count = sum(
            1 for block in self.chain 
            if block.verification_status == "TAMPERED"
        )
        total_evidence = len([b for b in self.chain if b.evidence_id != "GENESIS"])

        return {
            "total_evidence": total_evidence,
            "authentic_count": authentic_count,
            "tampered_count": tampered_count,
            "chain_length": len(self.chain),
            "blockchain_valid": self.validate_chain()
        }
