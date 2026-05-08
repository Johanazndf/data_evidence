'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, ArrowLeft, BarChart3, Lock, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';

interface DashboardSummary {
  blockchain_summary: {
    total_evidence: number;
    authentic_count: number;
    tampered_count: number;
    chain_length: number;
    blockchain_valid: boolean;
  };
  recent_analyses: any[];
  recent_evidence: any[];
  timestamp: string;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/dashboard');
      setData(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Backend may not be running.');
    } finally {
      setLoading(false);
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
            <Link href="/dashboard" className="text-cyan-400 border-b-2 border-cyan-400">Dashboard</Link>
            <Link href="/threat-analysis" className="text-gray-400 hover:text-cyan-400 transition">Threat Analysis</Link>
            <Link href="/evidence" className="text-gray-400 hover:text-cyan-400 transition">Evidence</Link>
            <Link href="/ledger" className="text-gray-400 hover:text-cyan-400 transition">Ledger</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 pt-24">
        {/* Header */}
        <div className="mb-12">
          <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition mb-4">
            <ArrowLeft size={18} /> Back to Home
          </Link>
          <h1 className="text-4xl font-bold mb-2">
            <span className="bg-gradient-to-r from-cyan-400 to-indigo-600 bg-clip-text text-transparent">Investigation Dashboard</span>
          </h1>
          <p className="text-gray-400">Real-time forensic investigation overview and integrity analytics</p>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex gap-3 items-start">
            <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="font-bold text-red-300">Connection Error</p>
              <p className="text-red-200 text-sm">{error}</p>
              <p className="text-red-200 text-sm mt-2">Make sure the Flask backend is running on <code>http://localhost:5000</code></p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 card shimmer"></div>
            ))}
          </div>
        )}

        {/* Dashboard Content */}
        {!loading && data && (
          <>
            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-6 mb-12">
              {/* Total Evidence */}
              <div className="card glow-cyan">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-400 text-sm font-medium">Total Evidence</h3>
                  <Lock size={20} className="text-cyan-400" />
                </div>
                <p className="text-3xl font-bold text-cyan-400">{data.blockchain_summary.total_evidence}</p>
                <p className="text-xs text-gray-500 mt-2">Uploaded & Verified</p>
              </div>

              {/* Authentic Evidence */}
              <div className="card glow-indigo">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-400 text-sm font-medium">Authentic</h3>
                  <CheckCircle size={20} className="text-green-400" />
                </div>
                <p className="text-3xl font-bold text-green-400">{data.blockchain_summary.authentic_count}</p>
                <p className="text-xs text-gray-500 mt-2">No Tampering Detected</p>
              </div>

              {/* Tampered Evidence */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-400 text-sm font-medium">Tampering Alerts</h3>
                  <AlertCircle size={20} className="text-red-400" />
                </div>
                <p className="text-3xl font-bold text-red-400">{data.blockchain_summary.tampered_count}</p>
                <p className="text-xs text-gray-500 mt-2">Modification Detected</p>
              </div>

              {/* Blockchain Status */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-400 text-sm font-medium">Blockchain</h3>
                  <BarChart3 size={20} className={data.blockchain_summary.blockchain_valid ? 'text-green-400' : 'text-yellow-400'} />
                </div>
                <p className="text-2xl font-bold">{data.blockchain_summary.chain_length}</p>
                <p className={`text-xs mt-2 ${data.blockchain_summary.blockchain_valid ? 'text-green-400' : 'text-yellow-400'}`}>
                  {data.blockchain_summary.blockchain_valid ? '✓ Valid Chain' : '⚠ Anomaly'}
                </p>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Recent Evidence Uploads */}
              <div>
                <h2 className="text-xl font-bold mb-4">Recent Evidence</h2>
                <div className="space-y-3">
                  {data.recent_evidence && data.recent_evidence.length > 0 ? (
                    data.recent_evidence.map((evidence, idx) => (
                      <div key={idx} className="card">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-sm">{evidence.filename || evidence.evidence_id}</p>
                            <p className="text-xs text-gray-500 mt-1">{evidence.status}</p>
                          </div>
                          <div className={`badge ${evidence.status === 'AUTHENTIC' ? 'badge-success' : 'badge-danger'}`}>
                            {evidence.status}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="card text-gray-400 text-sm text-center py-6">
                      No evidence uploaded yet
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Threat Analyses */}
              <div>
                <h2 className="text-xl font-bold mb-4">Recent Threat Analysis</h2>
                <div className="space-y-3">
                  {data.recent_analyses && data.recent_analyses.length > 0 ? (
                    data.recent_analyses.map((analysis, idx) => (
                      <div key={idx} className="card">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-sm">{analysis.threat_type}</p>
                            <p className="text-xs text-gray-500 mt-1">Confidence: {analysis.confidence_score}%</p>
                          </div>
                          <div className={`badge ${
                            analysis.risk_level === 'Critical' ? 'badge-danger' : 
                            analysis.risk_level === 'High' ? 'badge-warning' : 
                            'badge-info'
                          }`}>
                            {analysis.risk_level}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="card text-gray-400 text-sm text-center py-6">
                      No threat analyses yet
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-12 flex gap-4 justify-center">
              <Link href="/evidence" className="btn btn-primary">
                Upload Evidence
              </Link>
              <Link href="/threat-analysis" className="btn btn-secondary">
                Analyze Activity
              </Link>
              <Link href="/ledger" className="btn btn-secondary">
                View Ledger
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
