'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Shield, ArrowLeft, Upload, CheckCircle, AlertCircle, Lock } from 'lucide-react';
import axios from 'axios';

interface VerificationResult {
  evidence_id: string;
  filename?: string;
  evidence_hash?: string;
  status?: string;
  verification_status?: string;
  integrity_score?: number;
  message?: string;
  timestamp?: string;
  metadata?: any;
  verified?: boolean;
  original_hash?: string;
  current_hash?: string;
  tampering_detected?: boolean;
  hash_match?: boolean;
  block_timestamp?: string;
  block_index?: number;
}

export default function EvidencePage() {
  const [uploadPhase, setUploadPhase] = useState<'initial' | 'uploaded' | 'verify'>('initial');
  const [file, setFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<VerificationResult | null>(null);
  const [verifyFile, setVerifyFile] = useState<File | null>(null);
  const [verifyResult, setVerifyResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleInitialUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('uploaded_by', 'forensic-investigator');
      formData.append('case_number', 'CASE-' + Date.now());
      formData.append('description', 'Digital evidence for integrity verification');

      const response = await axios.post('/api/evidence/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUploadResult(response.data);
      setUploadPhase('uploaded');
      setFile(null);
    } catch (err) {
      setError('Failed to upload evidence. Make sure the backend is running.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setVerifyFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleVerifyEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!verifyFile || !uploadResult?.evidence_id) {
      setError('Please select a file to verify');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', verifyFile);
      formData.append('evidence_id', uploadResult.evidence_id);

      const response = await axios.post('/api/evidence/verify', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setVerifyResult(response.data);
      setUploadPhase('verify');
      setVerifyFile(null);
    } catch (err) {
      setError('Failed to verify evidence. Check that the backend is running.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetFlow = () => {
    setUploadPhase('initial');
    setFile(null);
    setUploadResult(null);
    setVerifyFile(null);
    setVerifyResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Navigation Bar */}
      <nav className="fixed w-full top-0 z-50 glass border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-cyan-400 hover:text-cyan-300 transition">
            <Shield size={24} />
            VeriShield
          </Link>
          <div className="flex gap-6">
            <Link href="/dashboard" className="text-gray-400 hover:text-cyan-400 transition">Dashboard</Link>
            <Link href="/threat-analysis" className="text-gray-400 hover:text-cyan-400 transition">Threat Analysis</Link>
            <Link href="/evidence" className="text-cyan-400 border-b-2 border-cyan-400">Evidence</Link>
            <Link href="/ledger" className="text-gray-400 hover:text-cyan-400 transition">Ledger</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-24">
        {/* Header */}
        <div className="mb-12">
          <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition mb-4">
            <ArrowLeft size={18} /> Back to Home
          </Link>
          <h1 className="text-4xl font-bold mb-2">
            <span className="bg-gradient-to-r from-cyan-400 to-indigo-600 bg-clip-text text-transparent">Evidence Verification</span>
          </h1>
          <p className="text-gray-400">Upload evidence and verify authenticity with blockchain-backed integrity checking</p>
        </div>

        {/* Demo Workflow Steps */}
        <div className="mb-12 flex justify-between items-center">
          <div className="flex-1 text-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 font-bold ${uploadPhase === 'initial' || uploadPhase === 'uploaded' || uploadPhase === 'verify' ? 'bg-cyan-400/30 text-cyan-400 border-2 border-cyan-400' : 'bg-gray-700/30 text-gray-500'}`}>
              1
            </div>
            <p className={uploadPhase === 'initial' || uploadPhase === 'uploaded' || uploadPhase === 'verify' ? 'text-cyan-400 font-bold' : 'text-gray-500'}>Upload</p>
          </div>
          <div className="flex-1 h-0.5 bg-gray-700"></div>
          <div className="flex-1 text-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 font-bold ${uploadPhase === 'uploaded' || uploadPhase === 'verify' ? 'bg-cyan-400/30 text-cyan-400 border-2 border-cyan-400' : 'bg-gray-700/30 text-gray-500'}`}>
              2
            </div>
            <p className={uploadPhase === 'uploaded' || uploadPhase === 'verify' ? 'text-cyan-400 font-bold' : 'text-gray-500'}>Baseline</p>
          </div>
          <div className="flex-1 h-0.5 bg-gray-700"></div>
          <div className="flex-1 text-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 font-bold ${uploadPhase === 'verify' ? 'bg-cyan-400/30 text-cyan-400 border-2 border-cyan-400' : 'bg-gray-700/30 text-gray-500'}`}>
              3
            </div>
            <p className={uploadPhase === 'verify' ? 'text-cyan-400 font-bold' : 'text-gray-500'}>Verify</p>
          </div>
        </div>

        {/* Phase 1: Initial Upload */}
        {uploadPhase === 'initial' && (
          <div className="card mb-12">
            <h2 className="text-2xl font-bold mb-6">Step 1: Upload Evidence</h2>
            <p className="text-gray-400 mb-6">Upload digital evidence to establish forensic baseline and generate SHA-256 hash</p>

            <form onSubmit={handleInitialUpload} className="space-y-6">
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-12 text-center hover:border-cyan-400 transition">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="initial-upload"
                  accept=".txt,.log,.csv,.pdf,.jpg,.jpeg,.png"
                />
                <label htmlFor="initial-upload" className="cursor-pointer block">
                  <Lock className="mx-auto mb-4 text-gray-400" size={48} />
                  <p className="text-gray-300 font-bold text-lg">Drop evidence here or click to upload</p>
                  <p className="text-gray-500 text-sm mt-2">Supported: TXT, LOG, CSV, PDF, JPG, PNG (Max 50MB)</p>
                  {file && <p className="text-cyan-400 font-bold mt-3">✓ {file.name}</p>}
                </label>
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-sm flex gap-3">
                  <AlertCircle size={18} className="flex-shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !file}
                className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Evidence Baseline...' : 'Upload & Create Baseline'}
              </button>
            </form>
          </div>
        )}

        {/* Phase 2: Baseline Established */}
        {(uploadPhase === 'uploaded' || uploadPhase === 'verify') && uploadResult && (
          <div className="card mb-12 border-2 border-green-500/30 glow-cyan">
            <div className="flex items-start gap-4 mb-6">
              <CheckCircle size={32} className="text-green-400 flex-shrink-0" />
              <div>
                <h2 className="text-2xl font-bold text-green-400 mb-1">✔ Evidence Baseline Established</h2>
                <p className="text-gray-400">Forensic integrity record created on blockchain</p>
              </div>
            </div>

            <div className="bg-gray-900/50 p-6 rounded-lg space-y-4 mb-6 border border-gray-700">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Evidence ID</p>
                  <p className="font-mono text-cyan-400 text-sm break-all">{uploadResult.evidence_id}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Upload Timestamp</p>
                  <p className="font-mono text-cyan-400 text-sm">{uploadResult.timestamp}</p>
                </div>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">SHA-256 Hash (Baseline)</p>
                <p className="font-mono text-cyan-400 text-xs break-all">{uploadResult.evidence_hash}</p>
              </div>
              <div className="flex gap-4">
                <div className="badge badge-success">Original Hash Recorded</div>
                <div className="badge badge-success">Blockchain Entry Created</div>
              </div>
            </div>

            {uploadPhase === 'uploaded' && (
              <div className="pt-6 border-t border-gray-700">
                <p className="text-gray-400 mb-4">Now re-upload the evidence to verify authenticity. To test tampering detection, modify the file before re-uploading.</p>
                <button
                  onClick={() => setUploadPhase('verify')}
                  className="btn btn-primary w-full"
                >
                  Proceed to Verification
                </button>
              </div>
            )}
          </div>
        )}

        {/* Phase 3: Verification */}
        {uploadPhase === 'verify' && uploadResult && (
          <div className="card mb-12">
            <h2 className="text-2xl font-bold mb-6">Step 2: Re-upload & Verify Evidence</h2>
            <p className="text-gray-400 mb-6">Upload the evidence again to verify authenticity and detect any modifications</p>

            <form onSubmit={handleVerifyEvidence} className="space-y-6">
              <div>
                <p className="text-sm text-gray-400 mb-3 bg-blue-500/10 border border-blue-500/30 p-3 rounded">
                  💡 Tip: To test tampering detection, edit the file before uploading. The system will detect the hash mismatch and alert you.
                </p>
              </div>

              <div className="border-2 border-dashed border-gray-600 rounded-lg p-12 text-center hover:border-cyan-400 transition">
                <input
                  type="file"
                  onChange={handleVerifyFile}
                  className="hidden"
                  id="verify-upload"
                  accept=".txt,.log,.csv,.pdf,.jpg,.jpeg,.png"
                />
                <label htmlFor="verify-upload" className="cursor-pointer block">
                  <Upload className="mx-auto mb-4 text-gray-400" size={48} />
                  <p className="text-gray-300 font-bold text-lg">Drop verified evidence here or click to upload</p>
                  <p className="text-gray-500 text-sm mt-2">Upload the same or modified file for verification</p>
                  {verifyFile && <p className="text-cyan-400 font-bold mt-3">✓ {verifyFile.name}</p>}
                </label>
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-sm flex gap-3">
                  <AlertCircle size={18} className="flex-shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !verifyFile}
                className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Verifying Evidence Integrity...' : 'Verify Evidence'}
              </button>
            </form>
          </div>
        )}

        {/* Verification Results */}
        {verifyResult && (
          <div className="space-y-6">
            <div className={`card border-2 ${verifyResult.verified ? 'border-green-500/50 glow-cyan' : 'border-red-500/50'}`}>
              <div className="flex items-start gap-4 mb-6">
                {verifyResult.verified ? (
                  <>
                    <CheckCircle size={36} className="text-green-400 flex-shrink-0" />
                    <div>
                      <h2 className="text-2xl font-bold text-green-400">✔ Evidence Authentic</h2>
                      <p className="text-gray-400">Integrity verified - no tampering detected</p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertCircle size={36} className="text-red-400 flex-shrink-0" />
                    <div>
                      <h2 className="text-2xl font-bold text-red-400">⚠ Evidence Tampering Detected</h2>
                      <p className="text-gray-400">Integrity verification failed - possible modification detected</p>
                    </div>
                  </>
                )}
              </div>

              <div className="bg-gray-900/50 p-6 rounded-lg space-y-4 border border-gray-700">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Verification Status</p>
                    <div className={`font-bold text-lg ${verifyResult.verified ? 'text-green-400' : 'text-red-400'}`}>
                      {verifyResult.verified ? 'AUTHENTIC' : 'TAMPERED'}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Integrity Score</p>
                    <div className={`font-bold text-lg ${verifyResult.integrity_score === 100 ? 'text-green-400' : 'text-red-400'}`}>
                      {verifyResult.integrity_score}%
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-2">Original Hash (Baseline)</p>
                  <p className="font-mono text-cyan-400 text-xs break-all bg-black/30 p-3 rounded">{verifyResult.original_hash}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-2">Current Hash (Verification)</p>
                  <p className={`font-mono text-xs break-all p-3 rounded ${verifyResult.hash_match ? 'text-green-400 bg-black/30' : 'text-red-400 bg-red-950/20'}`}>
                    {verifyResult.current_hash}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-700">
                  <p className="text-gray-400 text-sm mb-2">Hash Match</p>
                  <div className={`badge ${verifyResult.hash_match ? 'badge-success' : 'badge-danger'} text-base px-4 py-2`}>
                    {verifyResult.hash_match ? '✓ Hashes Match' : '✗ Hashes Do Not Match'}
                  </div>
                </div>
              </div>

              {!verifyResult.verified && (
                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <p className="text-red-300 font-bold mb-2">Tampering Alert Details:</p>
                  <ul className="text-red-200 text-sm space-y-1">
                    <li>• Original and current hashes do not match</li>
                    <li>• File has been modified since baseline was established</li>
                    <li>• Integrity verification failed</li>
                    <li>• Evidence tampering probability: 99%+</li>
                  </ul>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-4 justify-center">
              <button
                onClick={resetFlow}
                className="btn btn-secondary"
              >
                Verify Another File
              </button>
              <Link href="/ledger" className="btn btn-primary">
                View Blockchain Ledger
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
