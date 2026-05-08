# VeriShield - Complete Full-Stack Build

VeriShield is a professional-grade cyber forensic and digital evidence integrity platform built for real-world investigation workflows.

## Project Structure

```
data_driven_cybercrime-main/
├── backend/                 # Flask API Server
│   ├── main.py             # Flask API endpoints
│   ├── blockchain.py       # Blockchain implementation
│   ├── ml_model.py         # Threat analysis engine
│   ├── requirements.txt    # Python dependencies
│   └── uploads/            # File storage (auto-created)
│
└── frontend/               # Next.js Application
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx          # Root layout
    │   │   ├── page.tsx            # Homepage
    │   │   ├── globals.css         # Global styles
    │   │   ├── dashboard/
    │   │   │   └── page.tsx        # Dashboard
    │   │   ├── threat-analysis/
    │   │   │   └── page.tsx        # Threat analysis
    │   │   ├── evidence/
    │   │   │   └── page.tsx        # Evidence verification
    │   │   └── ledger/
    │   │       └── page.tsx        # Blockchain ledger
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── tailwind.config.ts
    │   ├── next.config.ts
    │   └── postcss.config.mjs
```

## Features Implemented

### 1. **Digital Evidence Authenticity Verification** (Main Feature)
- Upload digital evidence (files, logs, screenshots)
- Generate SHA-256 hashes for cryptographic integrity
- Create immutable blockchain records
- Re-verify evidence for tampering detection
- Display tamper alerts when modifications detected
- Full forensic workflow: Upload → Hash → Verify → Detect

### 2. **Intelligent Threat Analysis**
- ML-powered threat classification
- Analyze suspicious cyber activity
- Detect: Brute force, phishing, credential theft, anomalous behavior
- Risk assessment and confidence scoring
- Recommended actions for each threat type
- Support for TXT, LOG, CSV file formats

### 3. **Blockchain Ledger Viewer**
- Visual timeline of all evidence records
- Forensic integrity history
- Expandable record details
- Hash verification chain
- Dashboard statistics and summaries

### 4. **Professional UI**
- Dark theme with cybersecurity aesthetic
- Glassmorphism effects
- Professional forensic dashboard styling
- Responsive design
- Real-time status indicators

## Setup Instructions

### Backend Setup

1. **Install Python dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Run Flask server:**
   ```bash
   python main.py
   ```
   Server will start on `http://localhost:5000`

### Frontend Setup

1. **Install Node.js dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Run Next.js development server:**
   ```bash
   npm run dev
   ```
   Application will start on `http://localhost:3000`

3. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

### Threat Analysis
- `POST /api/threat-analysis/upload` - Upload activity for threat analysis
- `GET /api/threat-analysis/<analysis_id>` - Get analysis results

### Evidence Management
- `POST /api/evidence/upload` - Upload evidence and create blockchain record
- `POST /api/evidence/verify` - Verify evidence authenticity

### Blockchain Ledger
- `GET /api/ledger/records` - Get all blockchain records
- `GET /api/ledger/summary` - Get blockchain statistics
- `GET /api/ledger/evidence/<evidence_id>` - Get evidence history

### System
- `GET /api/dashboard` - Get dashboard data
- `GET /api/system/status` - Get system status
- `GET /api/health` - Health check

## Usage Workflow

### Tamper Detection Demo (Most Important)

1. **Upload Evidence**
   - Go to Evidence page
   - Upload a file (txt, log, csv, pdf, jpg, png)
   - System creates SHA-256 hash and blockchain record
   - Baseline established with "AUTHENTIC" status

2. **Modify File**
   - Edit the uploaded file (add/remove content, change pixel data, etc.)
   - Save modifications

3. **Re-Upload Modified File**
   - Upload modified file to Verification step
   - System recalculates hash
   - Compares with original hash
   - **Result**: ⚠ TAMPERING DETECTED alert

4. **View Results**
   - Original hash shown
   - Current hash shown
   - Hash mismatch displayed
   - Integrity score reduced to 0%
   - Evidence marked as TAMPERED

5. **Check Ledger**
   - View blockchain records
   - See evidence history with timestamps
   - Verify integrity chain

### Threat Analysis Demo

1. **Upload Activity**
   - Go to Threat Analysis page
   - Upload log file or paste suspicious activity text
   - Example: "Failed login from IP 192.168.1.12 at 2:14 AM"

2. **Get Analysis**
   - System classifies threat type
   - Calculates confidence score
   - Assigns risk level
   - Provides recommended actions

3. **Review Results**
   - Threat type classification
   - Risk level (Critical, High, Medium, Low)
   - Confidence score
   - Detected indicators (IPs, timestamps, etc.)

## Technology Stack

### Backend
- **Flask** - Python web framework
- **Python 3.8+** - Programming language
- **Blockchain** - Custom implementation for evidence tracking
- **ML Model** - Lightweight threat analysis (regex-based patterns + scoring)

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Icon library
- **Axios** - HTTP client

## Key Design Decisions

1. **Blockchain Implementation**
   - Simplified design focused on evidence integrity (not cryptocurrency)
   - SHA-256 hashing for forensic authenticity
   - Linear chain structure for tamper detection
   - No mining or consensus - forensic use case only

2. **ML Threat Analysis**
   - Lightweight regex-based patterns (not heavy ML)
   - Focuses on operational reality, not research complexity
   - Pattern matching for common cyber threats
   - Confidence scoring based on indicator frequency

3. **Professional UI**
   - Dark theme for investigation console aesthetic
   - Glassmorphism for modern cybersecurity feel
   - Clear forensic workflow visualization
   - Responsive design for all screen sizes

## Performance Notes

- Backend handles multiple file uploads simultaneously
- Blockchain operations are O(1) for new evidence, O(n) for verification
- Frontend uses client-side state for responsiveness
- Real-time dashboard updates every 30 seconds

## Production Deployment

### Backend (Production)
```bash
# Use gunicorn for production
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 main:app
```

### Frontend (Production)
```bash
npm run build
npm start
```

Or use Vercel, Netlify, or any Node.js hosting service.

## Security Considerations

- File uploads are stored with unique IDs
- No sensitive data stored in plaintext
- CORS enabled for frontend-backend communication
- SHA-256 hashing prevents collision attacks
- Blockchain records are immutable once created

## Troubleshooting

**Backend connection error:**
- Ensure Flask is running on `http://localhost:5000`
- Check firewall settings
- Verify CORS is enabled

**File upload errors:**
- Check file size limits (50MB max)
- Verify file format is supported
- Ensure uploads folder has write permissions

**Tamper detection not working:**
- Verify backend is running
- Check Evidence ID is correct
- Ensure file modifications are saved before re-upload

## Future Enhancements

- Database integration for persistent storage
- Multi-user authentication and audit logs
- Advanced ML models for threat detection
- Distributed blockchain for multi-node verification
- Advanced reporting and export features
- Integration with SIEM systems

---

**VeriShield** - Protecting Digital Truth Through Intelligent Threat Analysis and Blockchain-Based Evidence Verification
