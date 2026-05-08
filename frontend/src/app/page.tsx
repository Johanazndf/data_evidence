'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, ArrowRight, Lock, Search, CheckCircle } from 'lucide-react';

export default function HomePage() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed w-full top-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
            <Shield size={28} className="text-cyan-400" />
            VeriShield
          </div>
          <div className="hidden md:flex gap-8">
            <Link href="/dashboard" className="text-gray-400 hover:text-cyan-400 transition">Dashboard</Link>
            <Link href="/threat-analysis" className="text-gray-400 hover:text-cyan-400 transition">Threat Analysis</Link>
            <Link href="/evidence" className="text-gray-400 hover:text-cyan-400 transition">Evidence</Link>
            <Link href="/ledger" className="text-gray-400 hover:text-cyan-400 transition">Ledger</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Animated background */}
        <div className="absolute inset-0 forensic-grid opacity-20"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-10 left-1/3 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className={`transition-all duration-1000 ${isLoaded ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-10'}`}>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 mb-8 badge badge-info">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
              Cyber Forensic Investigation Platform
            </div>

            {/* Main Title */}
            <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
              <span className="text-white">Verify </span>
              <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 bg-clip-text text-transparent">Digital Truth</span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              AI-Powered Digital Evidence Integrity Platform for organizations that demand forensic precision and absolute authentication verification.
            </p>

            {/* Tagline */}
            <p className="text-gray-400 italic mb-12 text-lg">
              "Future cybercrime is not only about attacking systems — it is also about manipulating digital truth."
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link href="/evidence" className="btn btn-primary flex items-center justify-center gap-2 group">
                Start Verification
                <ArrowRight size={18} className="group-hover:translate-x-1 transition" />
              </Link>
              <Link href="/dashboard" className="btn btn-secondary">
                View Dashboard
              </Link>
            </div>

            {/* Feature Highlights */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="card glow-cyan">
                <Lock size={28} className="mx-auto mb-3 text-cyan-400" />
                <h3 className="font-bold mb-2">Evidence Verification</h3>
                <p className="text-sm text-gray-400">Verify evidence authenticity with SHA-256 hashing and blockchain integrity records</p>
              </div>
              <div className="card glow-indigo">
                <Search size={28} className="mx-auto mb-3 text-indigo-400" />
                <h3 className="font-bold mb-2">Threat Analysis</h3>
                <p className="text-sm text-gray-400">Intelligent analysis of suspicious cyber activity with risk assessment</p>
              </div>
              <div className="card glow-pink">
                <CheckCircle size={28} className="mx-auto mb-3 text-pink-400" />
                <h3 className="font-bold mb-2">Tamper Detection</h3>
                <p className="text-sm text-gray-400">Detect evidence modification with forensic integrity validation</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-cyan-400 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center mb-16">
          <span className="bg-gradient-to-r from-cyan-400 to-indigo-600 bg-clip-text text-transparent">Complete Forensic Solution</span>
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Feature 1 */}
          <div className="card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                <Lock className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold">Digital Evidence Authenticity</h3>
            </div>
            <p className="text-gray-400">Upload evidence, generate immutable SHA-256 hashes, and verify integrity through blockchain records. Detect any modification with pinpoint accuracy.</p>
          </div>

          {/* Feature 2 */}
          <div className="card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg flex items-center justify-center">
                <Search className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold">Intelligent Threat Detection</h3>
            </div>
            <p className="text-gray-400">Analyze suspicious logs and activity. ML-powered detection identifies brute force, phishing, credential theft, and anomalous behavior patterns.</p>
          </div>

          {/* Feature 3 */}
          <div className="card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-rose-500 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold">Blockchain Ledger</h3>
            </div>
            <p className="text-gray-400">Maintain trusted forensic records with immutable blockchain ledger. Track evidence integrity history and verify previous verification records.</p>
          </div>

          {/* Feature 4 */}
          <div className="card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                <Shield className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold">Forensic Integrity Validation</h3>
            </div>
            <p className="text-gray-400">Professional-grade forensic analysis designed for real investigations. Enterprise-ready integrity validation and evidence authentication.</p>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-16">
          How VeriShield Works
        </h2>

        <div className="space-y-6">
          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 flex items-center justify-center font-bold text-white">1</div>
            <div className="card flex-1">
              <h3 className="font-bold mb-2">Upload Evidence</h3>
              <p className="text-gray-400">Submit digital evidence (logs, screenshots, reports, documents) for verification</p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 flex items-center justify-center font-bold text-white">2</div>
            <div className="card flex-1">
              <h3 className="font-bold mb-2">Generate Hash & Blockchain Record</h3>
              <p className="text-gray-400">System creates SHA-256 hash and immutable blockchain record for forensic integrity</p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 flex items-center justify-center font-bold text-white">3</div>
            <div className="card flex-1">
              <h3 className="font-bold mb-2">Verify Authenticity</h3>
              <p className="text-gray-400">Re-upload evidence for verification. System detects any modifications or tampering</p>
            </div>
          </div>

          <div className="flex gap-6 items-start">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 flex items-center justify-center font-bold text-white">4</div>
            <div className="card flex-1">
              <h3 className="font-bold mb-2">Get Results</h3>
              <p className="text-gray-400">Receive integrity analysis, tamper alerts, and forensic investigation recommendations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-700 mt-20 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-gray-400">
          <p>VeriShield © 2024 - AI-Powered Digital Evidence Integrity Platform</p>
          <p className="text-sm mt-2">Protecting digital truth through intelligent threat analysis and blockchain-based evidence verification</p>
        </div>
      </footer>
    </div>
  );
}
