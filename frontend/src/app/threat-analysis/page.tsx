'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Shield, ArrowLeft, Upload, AlertTriangle, Zap } from 'lucide-react';
import axios from 'axios';

interface ThreatAnalysisResult {
  analysis_id: string;
  threat_type: string;
  risk_level: string;
  confidence_score: number;
  recommended_action: string;
  detected_indicators: string[];
  timestamp: string;
}

export default function ThreatAnalysisPage() {
  const [file, setFile] = useState<File | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ThreatAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
      setContent('');
    }
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setFile(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file && !content) {
      setError('Please upload a file or enter activity content');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      if (file) {
        formData.append('file', file);
      } else {
        formData.append('content', content);
      }

      const response = await axios.post('/api/threat-analysis/upload', formData, {
        headers: file ? { 'Content-Type': 'multipart/form-data' } : {}
      });

      setResult(response.data);
      setContent('');
      setFile(null);
    } catch (err) {
      setError('Failed to analyze activity. Make sure the backend is running.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Critical': return 'text-red-400';
      case 'High': return 'text-orange-400';
      case 'Medium': return 'text-yellow-400';
      case 'Low': return 'text-green-400';
      default: return 'text-blue-400';
    }
  };

  const getRiskBadgeClass = (level: string) => {
    switch (level) {
      case 'Critical': return 'badge-danger';
      case 'High': return 'badge-warning';
      case 'Medium': return 'badge-info';
      case 'Low': return 'badge-success';
      default: return 'badge-info';
    }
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
            <Link href="/threat-analysis" className="text-cyan-400 border-b-2 border-cyan-400">Threat Analysis</Link>
            <Link href="/evidence" className="text-gray-400 hover:text-cyan-400 transition">Evidence</Link>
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
            <span className="bg-gradient-to-r from-cyan-400 to-indigo-600 bg-clip-text text-transparent">Threat Analysis</span>
          </h1>
          <p className="text-gray-400">Analyze suspicious cyber activity for threat detection and risk assessment</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {/* Info Cards */}
          <div className="card glow-cyan">
            <Upload size={24} className="text-cyan-400 mb-3" />
            <h3 className="font-bold mb-2">Upload Activity</h3>
            <p className="text-sm text-gray-400">Upload logs in TXT, LOG, or CSV format</p>
          </div>
          <div className="card glow-indigo">
            <Zap size={24} className="text-indigo-400 mb-3" />
            <h3 className="font-bold mb-2">ML Analysis</h3>
            <p className="text-sm text-gray-400">AI-powered threat classification and detection</p>
          </div>
          <div className="card glow-pink">
            <AlertTriangle size={24} className="text-pink-400 mb-3" />
            <h3 className="font-bold mb-2">Risk Assessment</h3>
            <p className="text-sm text-gray-400">Get confidence scores and recommended actions</p>
          </div>
        </div>

        {/* Upload Form */}
        <div className="card mb-12">
          <h2 className="text-2xl font-bold mb-6">Upload Activity for Analysis</h2>

          <form onSubmit={handleAnalyze} className="space-y-6">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-bold mb-3 text-gray-300">Upload Activity Log</label>
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-cyan-400 transition">
                <input
                  type="file"
                  accept=".txt,.log,.csv"
                  onChange={handleFileChange}
                  disabled={content.length > 0}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer block">
                  <Upload className="mx-auto mb-3 text-gray-400" size={32} />
                  <p className="text-gray-300 font-bold">Drop file here or click to upload</p>
                  <p className="text-gray-500 text-sm mt-1">Supported: TXT, LOG, CSV (Max 50MB)</p>
                  {file && <p className="text-cyan-400 font-bold mt-2">✓ {file.name}</p>}
                </label>
              </div>
            </div>

            {/* Or Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-600"></div>
              <span className="text-gray-500 text-sm">OR</span>
              <div className="flex-1 h-px bg-gray-600"></div>
            </div>

            {/* Text Input */}
            <div>
              <label className="block text-sm font-bold mb-3 text-gray-300">Paste Activity Content</label>
              <textarea
                value={content}
                onChange={handleContentChange}
                disabled={file !== null}
                placeholder="Paste suspicious activity, logs, or text content here...&#10;&#10;Example:&#10;Failed login attempt detected from IP 192.168.1.12&#10;Multiple password retries observed&#10;Login activity occurred at 2:14 AM"
                className="w-full h-48 p-4 bg-gray-900 border border-gray-600 rounded-lg text-gray-200 focus:border-cyan-400 transition"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || (!file && !content)}
              className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Analyzing Activity...' : 'Analyze for Threats'}
            </button>
          </form>
        </div>

        {/* Analysis Result */}
        {result && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Analysis Results</h2>

            {/* Main Result Card */}
            <div className="card border-2 border-cyan-400/30">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-cyan-400 mb-2">{result.threat_type}</h3>
                  <p className="text-gray-400">{result.timestamp}</p>
                </div>
                <div className={`badge ${getRiskBadgeClass(result.risk_level)} text-lg px-4 py-2`}>
                  {result.risk_level}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-6 pb-6 border-b border-gray-700">
                <div>
                  <p className="text-gray-400 text-sm mb-2">Confidence Score</p>
                  <p className={`text-3xl font-bold ${getRiskColor(result.risk_level)}`}>{result.confidence_score}%</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-2">Risk Level</p>
                  <p className={`text-2xl font-bold ${getRiskColor(result.risk_level)}`}>{result.risk_level}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-2">Analysis ID</p>
                  <p className="text-sm font-mono text-gray-300">{result.analysis_id}</p>
                </div>
              </div>

              <div>
                <h4 className="font-bold mb-3">Recommended Action</h4>
                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-gray-200">{result.recommended_action}</p>
                </div>
              </div>

              {result.detected_indicators.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-700">
                  <h4 className="font-bold mb-3">Detected Indicators</h4>
                  <div className="space-y-2">
                    {result.detected_indicators.map((indicator, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-2 bg-gray-900 rounded">
                        <span className="text-cyan-400 font-bold">→</span>
                        <span className="text-gray-300">{indicator}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setResult(null);
                  setContent('');
                  setFile(null);
                }}
                className="btn btn-secondary"
              >
                Analyze Another Activity
              </button>
              <Link href="/evidence" className="btn btn-primary">
                Verify Evidence
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
