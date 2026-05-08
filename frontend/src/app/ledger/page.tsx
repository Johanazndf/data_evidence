'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, ArrowLeft, RefreshCw, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface BlockchainRecord {
  evidence_id: string;
  evidence_name: string;
  evidence_type: string;
  timestamp: string;
  status: string;
  integrity_score: number;
  evidence_hash: string;
  previous_hash: string;
  metadata: any;
}

export default function LedgerPage() {
  const [records, setRecords] = useState<BlockchainRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchLedgerRecords();
    const interval = setInterval(fetchLedgerRecords, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchLedgerRecords = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/ledger/records');
      setRecords(response.data.records || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching ledger records:', err);
      setError('Failed to load blockchain ledger. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AUTHENTIC':
        return 'text-green-400';
      case 'TAMPERED':
        return 'text-red-400';
      default:
        return 'text-blue-400';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'AUTHENTIC':
        return 'badge-success';
      case 'TAMPERED':
        return 'badge-danger';
      default:
        return 'badge-info';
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
            <Link href="/threat-analysis" className="text-gray-400 hover:text-cyan-400 transition">Threat Analysis</Link>
            <Link href="/evidence" className="text-gray-400 hover:text-cyan-400 transition">Evidence</Link>
            <Link href="/ledger" className="text-cyan-400 border-b-2 border-cyan-400">Ledger</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 pt-24">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition mb-4">
              <ArrowLeft size={18} /> Back to Home
            </Link>
            <h1 className="text-4xl font-bold mb-2">
              <span className="bg-gradient-to-r from-cyan-400 to-indigo-600 bg-clip-text text-transparent">Blockchain Ledger</span>
            </h1>
            <p className="text-gray-400">Immutable forensic records of all verified evidence</p>
          </div>
          <button
            onClick={fetchLedgerRecords}
            disabled={loading}
            className="btn btn-secondary flex items-center gap-2"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex gap-3 items-start">
            <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="font-bold text-red-300">Connection Error</p>
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 card shimmer"></div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && records.length === 0 && (
          <div className="card text-center py-16">
            <Lock className="mx-auto text-gray-500 mb-4" size={48} />
            <h3 className="text-xl font-bold text-gray-300 mb-2">No Evidence Recorded Yet</h3>
            <p className="text-gray-400 mb-6">Upload evidence to create blockchain records</p>
            <Link href="/evidence" className="btn btn-primary inline-block">
              Upload Evidence
            </Link>
          </div>
        )}

        {/* Ledger Records - Timeline View */}
        {!loading && records.length > 0 && (
          <>
            <div className="mb-8 flex items-center gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <CheckCircle className="text-blue-400 flex-shrink-0" size={20} />
              <p className="text-blue-200">
                <span className="font-bold">{records.length}</span> forensic records on blockchain
              </p>
            </div>

            <div className="space-y-4">
              {records.map((record, idx) => (
                <div
                  key={record.evidence_id}
                  className={`card cursor-pointer transition-all ${expandedId === record.evidence_id ? 'border-cyan-400/50' : 'border-gray-600/30'}`}
                  onClick={() => setExpandedId(expandedId === record.evidence_id ? null : record.evidence_id)}
                >
                  {/* Timeline Indicator */}
                  <div className="flex gap-4">
                    {/* Timeline Line */}
                    <div className="flex flex-col items-center flex-shrink-0">
                      <div className="w-3 h-3 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 glow-cyan"></div>
                      {idx < records.length - 1 && (
                        <div className="w-0.5 h-16 bg-gradient-to-b from-cyan-400/30 to-transparent mt-2"></div>
                      )}
                    </div>

                    {/* Record Content */}
                    <div className="flex-1 py-2">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-200 mb-1">{record.evidence_name}</h3>
                          <p className="text-sm text-gray-500">{new Date(record.timestamp).toLocaleString()}</p>
                        </div>
                        <div className={`badge ${getStatusBadgeClass(record.status)}`}>
                          {record.status}
                        </div>
                      </div>

                      {/* Summary Row */}
                      <div className="flex gap-6 items-center mb-3 pb-3 border-b border-gray-700">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Evidence ID</p>
                          <p className="text-xs font-mono text-cyan-400">{record.evidence_id.substring(0, 12)}...</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Type</p>
                          <p className="text-xs text-gray-300">{record.evidence_type}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Integrity</p>
                          <p className={`text-xs font-bold ${record.integrity_score === 100 ? 'text-green-400' : 'text-red-400'}`}>
                            {record.integrity_score}%
                          </p>
                        </div>
                      </div>

                      {/* Expandable Details */}
                      {expandedId === record.evidence_id && (
                        <div className="space-y-4 pt-3 border-t border-gray-700">
                          <div>
                            <p className="text-xs text-gray-500 mb-2">Evidence Hash</p>
                            <p className="text-xs font-mono text-cyan-400 break-all bg-black/30 p-2 rounded">
                              {record.evidence_hash}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-gray-500 mb-2">Previous Block Hash</p>
                            <p className="text-xs font-mono text-gray-400 break-all bg-black/30 p-2 rounded">
                              {record.previous_hash}
                            </p>
                          </div>

                          {record.metadata && (
                            <div>
                              <p className="text-xs text-gray-500 mb-2">Metadata</p>
                              <div className="text-xs bg-black/30 p-2 rounded space-y-1">
                                {Object.entries(record.metadata).map(([key, value]) => (
                                  <div key={key} className="text-gray-300">
                                    <span className="text-gray-500">{key}:</span> {JSON.stringify(value)}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="pt-3 border-t border-gray-700 text-xs">
                            <p className="text-gray-400">
                              ℹ Click to collapse details
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Ledger Stats */}
            <div className="mt-12 grid md:grid-cols-3 gap-6">
              <div className="card">
                <p className="text-gray-400 text-sm mb-2">Total Records</p>
                <p className="text-3xl font-bold text-cyan-400">{records.length}</p>
              </div>
              <div className="card">
                <p className="text-gray-400 text-sm mb-2">Authentic Records</p>
                <p className="text-3xl font-bold text-green-400">
                  {records.filter(r => r.status === 'AUTHENTIC').length}
                </p>
              </div>
              <div className="card">
                <p className="text-gray-400 text-sm mb-2">Tamper Alerts</p>
                <p className="text-3xl font-bold text-red-400">
                  {records.filter(r => r.status === 'TAMPERED').length}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex gap-4 justify-center">
              <Link href="/evidence" className="btn btn-primary">
                Upload More Evidence
              </Link>
              <Link href="/dashboard" className="btn btn-secondary">
                Back to Dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
