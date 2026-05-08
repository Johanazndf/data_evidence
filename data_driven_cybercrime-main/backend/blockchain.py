import hashlib
import json
import time

class Block:
    def __init__(self, index, timestamp, evidence_id, evidence_hash, previous_hash, verification_status="Authentic"):
        self.index = index
        self.timestamp = timestamp
        self.evidence_id = evidence_id
        self.evidence_hash = evidence_hash
        self.previous_hash = previous_hash
        self.verification_status = verification_status
        self.hash = self.calculate_hash()

    def calculate_hash(self):
        block_string = json.dumps({
            "index": self.index,
            "timestamp": self.timestamp,
            "evidence_id": self.evidence_id,
            "evidence_hash": self.evidence_hash,
            "previous_hash": self.previous_hash,
            "verification_status": self.verification_status
        }, sort_keys=True)
        return hashlib.sha256(block_string.encode()).hexdigest()

    def to_dict(self):
        return {
            "index": self.index,
            "timestamp": self.timestamp,
            "evidence_id": self.evidence_id,
            "evidence_hash": self.evidence_hash,
            "previous_hash": self.previous_hash,
            "verification_status": self.verification_status,
            "hash": self.hash
        }

class Blockchain:
    def __init__(self):
        self.chain = [self.create_genesis_block()]

    def create_genesis_block(self):
        return Block(0, time.time(), "GENESIS", "0", "0", "System Start")

    def get_latest_block(self):
        return self.chain[-1]

    def add_block(self, evidence_id, evidence_hash, verification_status="Authentic"):
        previous_block = self.get_latest_block()
        new_block = Block(
            index=previous_block.index + 1,
            timestamp=time.time(),
            evidence_id=evidence_id,
            evidence_hash=evidence_hash,
            previous_hash=previous_block.hash,
            verification_status=verification_status
        )
        self.chain.append(new_block)
        return new_block

    def get_evidence_record(self, evidence_id):
        # Return the latest record for a given evidence_id
        for block in reversed(self.chain):
            if block.evidence_id == evidence_id:
                return block
        return None

    def is_chain_valid(self):
        for i in range(1, len(self.chain)):
            current_block = self.chain[i]
            previous_block = self.chain[i - 1]

            if current_block.hash != current_block.calculate_hash():
                return False
            if current_block.previous_hash != previous_block.hash:
                return False
        return True

# Initialize a global blockchain instance for the mock DB
ledger = Blockchain()
