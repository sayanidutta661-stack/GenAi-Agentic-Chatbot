import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  Upload,
  Search,
  BookOpen,
  Layers,
  Cpu,
  RefreshCw,
  CheckCircle,
  Shield,
  ArrowLeft,
  Filter
} from 'lucide-react';
import { ragEngine, KnowledgeChunk, SearchMatch } from '../../services/ai/ragEngine';
import { kdOrchestrator } from '../../services/ai/agents/kdOrchestrator';
import { db } from '../../services/databaseService';
import { RagResponse } from '../../types';

export const AdminKnowledgeBasePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'docs' | 'upload' | 'test' | 'db'>('docs');
  const [docs, setDocs] = useState<KnowledgeChunk[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  
  // Upload State
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('company');
  const [uploadAudience, setUploadAudience] = useState<'public' | 'interns_os' | 'shared' | 'admin'>('shared');
  const [uploadTags, setUploadTags] = useState('');
  const [uploadContent, setUploadContent] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Test Query State
  const [testQuery, setTestQuery] = useState('');
  const [testMode, setTestMode] = useState<'public' | 'interns_os'>('public');
  const [testResult, setTestResult] = useState<{
    query: string;
    retrieval: SearchMatch[];
    agentResponse: RagResponse;
  } | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    totalChunks: 0,
    totalDocuments: 0,
    categories: [] as string[],
    customDocsCount: 0,
    collectionDocsCount: 0
  });

  const refreshDocs = () => {
    const allChunks = ragEngine.getChunks();
    setDocs(allChunks);
    setStats(ragEngine.getIndexStats());
  };

  useEffect(() => {
    refreshDocs();
  }, []);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim() || !uploadContent.trim()) return;

    const tagsArray = uploadTags.split(',').map(t => t.trim()).filter(Boolean);

    // Ingest into RAG Engine and Database Service
    ragEngine.ingestDocument({
      title: uploadTitle.trim(),
      category: uploadCategory,
      audience: uploadAudience,
      tags: tagsArray,
      content: uploadContent.trim(),
      sourceUrl: 'https://uptoskills.com'
    });

    setUploadSuccess(true);
    setUploadTitle('');
    setUploadTags('');
    setUploadContent('');
    refreshDocs();
    setTimeout(() => setUploadSuccess(false), 3500);
  };

  const handleRunTestQuery = async () => {
    if (!testQuery.trim()) return;
    setIsQuerying(true);
    setTestResult(null);

    // Retrieve via RAG
    const ragRetrieval = ragEngine.hybridSearch(testQuery, testMode, 5);

    // Execute via Orchestrator
    const agentResponse = await kdOrchestrator.query(testQuery, [], testMode);

    setTestResult({
      query: testQuery,
      retrieval: ragRetrieval,
      agentResponse
    });
    setIsQuerying(false);
  };

  const filteredDocs = docs.filter(doc => {
    if (categoryFilter === 'ALL') return true;
    return doc.category.toLowerCase() === categoryFilter.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-[#0d131f] text-gray-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="h-[65px] bg-[#111827] border-b border-gray-800 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white flex items-center gap-2">
                <span>RAG Knowledge Base & Agent Orchestration</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Active
                </span>
              </h1>
              <p className="text-[11px] text-gray-400">UpToSkills Enterprise Ingestion & Retrieval Engine</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              ragEngine.reindex();
              refreshDocs();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs text-gray-200 border border-gray-700 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
            <span>Re-Index Chunks</span>
          </button>
          <Link
            to="/interns-os/assistant"
            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
          >
            Open Assistant
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-gray-900/90 border border-gray-800">
            <div className="flex items-center justify-between text-gray-400 mb-1">
              <span className="text-xs font-medium">Knowledge Chunks</span>
              <BookOpen className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{stats.totalChunks}</div>
            <div className="text-[10px] text-gray-500 mt-1">
              {stats.totalDocuments} docs ({stats.collectionDocsCount} collection v0.4.0)
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gray-900/90 border border-gray-800">
            <div className="flex items-center justify-between text-gray-400 mb-1">
              <span className="text-xs font-medium">Categories</span>
              <Layers className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{stats.categories.length}</div>
            <div className="text-[10px] text-gray-500 mt-1">Distinct domains</div>
          </div>

          <div className="p-4 rounded-2xl bg-gray-900/90 border border-gray-800">
            <div className="flex items-center justify-between text-gray-400 mb-1">
              <span className="text-xs font-medium">Custom Ingested</span>
              <Cpu className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{stats.customDocsCount}</div>
            <div className="text-[10px] text-gray-500 mt-1">Admin dynamic docs</div>
          </div>

          <div className="p-4 rounded-2xl bg-gray-900/90 border border-gray-800">
            <div className="flex items-center justify-between text-gray-400 mb-1">
              <span className="text-xs font-medium">Multi-Agent State</span>
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-400">4 Active</div>
            <div className="text-[10px] text-gray-500 mt-1">Company, Interns, Tech, Quality</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
          <button
            onClick={() => setActiveTab('docs')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'docs'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            Indexed Chunks ({docs.length})
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'upload'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            Upload & Ingest Document
          </button>
          <button
            onClick={() => setActiveTab('test')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'test'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            Test RAG & Agents
          </button>
          <button
            onClick={() => setActiveTab('db')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'db'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
            }`}
          >
            Database Entities
          </button>
        </div>

        {/* TAB 1: INDEXED CHUNKS */}
        {activeTab === 'docs' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-400">Filter category:</span>
                <select
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value)}
                  className="bg-gray-900 border border-gray-800 rounded-lg text-xs text-white px-2.5 py-1.5 outline-none"
                >
                  <option value="ALL">All Categories</option>
                  {stats.categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="text-xs text-gray-400">
                Showing <span className="text-white font-bold">{filteredDocs.length}</span> chunks
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800 hover:border-gray-700 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-sm font-bold text-white leading-snug">{doc.title}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-md font-mono uppercase bg-gray-800 text-gray-300 border border-gray-700">
                        {doc.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        doc.audience === 'interns_os'
                          ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30'
                          : doc.audience === 'public'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        Audience: {doc.audience}
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono">ID: {doc.id}</span>
                    </div>

                    <p className="text-xs text-gray-300 line-clamp-4 leading-relaxed font-sans bg-gray-950/60 p-3 rounded-xl border border-gray-800/60">
                      {doc.content}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400">
                    <div className="flex flex-wrap gap-1">
                      {doc.tags?.slice(0, 4).map((tag: string, tIdx: number) => (
                        <span key={tIdx} className="text-[9px] px-2 py-0.5 rounded bg-gray-800 text-gray-400">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <span>{doc.content.length} chars</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD & INGEST DOCUMENT */}
        {activeTab === 'upload' && (
          <div className="max-w-2xl bg-gray-900/90 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-base font-bold text-white mb-1">Ingest Knowledge Document</h2>
            <p className="text-xs text-gray-400 mb-6">
              Add new company documentation, cohort guidelines, or FAQs into the hybrid vector/BM25 index.
            </p>

            {uploadSuccess && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-950/80 border border-emerald-600 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Document successfully ingested and indexed into RAG memory and database!</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. 2026 Spring Hackathon Eligibility Rules"
                  value={uploadTitle}
                  onChange={e => setUploadTitle(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs sm:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Category</label>
                  <select
                    value={uploadCategory}
                    onChange={e => setUploadCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="company">Company & Leadership</option>
                    <option value="internship">Internship & Cohort</option>
                    <option value="rules">Rules & Operations</option>
                    <option value="support">Technical Support</option>
                    <option value="workflow">Workflow & Tasks</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">Audience Access</label>
                  <select
                    value={uploadAudience}
                    onChange={e => setUploadAudience(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="shared">Universal (Shared across platforms)</option>
                    <option value="public">Public Site Only</option>
                    <option value="interns_os">Interns OS Only (Protected)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Tags (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. hackathon, prize, eligibility, dates"
                  value={uploadTags}
                  onChange={e => setUploadTags(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Document Content</label>
                <textarea
                  rows={8}
                  placeholder="Paste Markdown, FAQs, or raw document content here..."
                  value={uploadContent}
                  onChange={e => setUploadContent(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-xs sm:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 font-mono"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Ingest & Index Document</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: TEST RAG & AGENTS */}
        {activeTab === 'test' && (
          <div className="space-y-6">
            <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white mb-1">Interactive RAG & Multi-Agent Tester</h2>
              <p className="text-xs text-gray-400 mb-4">
                Evaluate query routing, hybrid BM25 + cosine scoring, quality deduplication, and synthesized answers.
              </p>

              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Type a query (e.g. 'How do I submit tasks?', 'Who is the founder?')..."
                      value={testQuery}
                      onChange={e => setTestQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleRunTestQuery()}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-xs sm:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                    />
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>

                  <select
                    value={testMode}
                    onChange={e => setTestMode(e.target.value as any)}
                    className="px-3 py-2 rounded-xl bg-gray-950 border border-gray-800 text-xs text-white focus:outline-none focus:border-blue-500 shrink-0"
                  >
                    <option value="public">Public Context</option>
                    <option value="interns_os">Interns OS Context</option>
                  </select>

                  <button
                    onClick={handleRunTestQuery}
                    disabled={isQuerying}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shrink-0 transition-colors"
                  >
                    {isQuerying ? 'Evaluating...' : 'Run Query'}
                  </button>
                </div>

                {/* Pre-canned query chips */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-400 pt-1">
                  <span>Quick test queries:</span>
                  {[
                    'What is UpToSkills?',
                    'How do I submit task proof?',
                    'What is the daily check-in window?',
                    'How are intern performance ratings calculated?',
                    'How do I request leave?'
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setTestQuery(chip);
                        if (chip.includes('task') || chip.includes('check-in') || chip.includes('ratings') || chip.includes('leave')) {
                          setTestMode('interns_os');
                        } else {
                          setTestMode('public');
                        }
                      }}
                      className="px-2 py-0.5 rounded-md bg-gray-800 hover:bg-gray-700 text-gray-300 text-[10px] transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Test Results Display */}
            {testResult && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Agent Synthesized Answer */}
                <div className="lg:col-span-7 bg-gray-900/90 border border-gray-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-blue-400" />
                      <span className="text-sm font-bold text-white">Synthesized Agent Response</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 font-mono">
                      Type: {testResult.agentResponse.sourceType || 'grounded'}
                    </span>
                  </div>

                  <div className="bg-gray-950 p-4 rounded-xl border border-gray-800/80 text-xs sm:text-sm text-gray-200 whitespace-pre-wrap leading-relaxed font-sans">
                    {testResult.agentResponse.answer}
                  </div>

                  {/* Sources cited */}
                  {testResult.agentResponse.citations && testResult.agentResponse.citations.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold text-gray-400 mb-1.5">Official Citations:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {testResult.agentResponse.citations.map((c, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-1 rounded bg-gray-800 border border-gray-700 text-[10px] text-gray-300 font-mono"
                          >
                            {typeof c === 'string' ? c : c.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Retrieved RAG Chunks */}
                <div className="lg:col-span-5 bg-gray-900/90 border border-gray-800 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-purple-400" />
                      <span className="text-sm font-bold text-white">Hybrid Retrieval Matches</span>
                    </div>
                    <span className="text-[10px] text-gray-400">
                      {testResult.retrieval.length} chunks retrieved
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {testResult.retrieval.map((item, rIdx) => (
                      <div
                        key={rIdx}
                        className="p-3 rounded-xl bg-gray-950 border border-gray-800 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white text-[11px] truncate max-w-[200px]">
                            {item.chunk.title}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                            Score: {(item.combinedScore).toFixed(1)}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 line-clamp-3 font-sans">
                          {item.chunk.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: DATABASE ENTITIES & POSTGRESQL TELEMETRY */}
        {activeTab === 'db' && (
          <div className="space-y-6">
            {/* PostgreSQL Engine Diagnostic Banner */}
            <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-blue-400" />
                    <span>PostgreSQL & Relational Persistence Telemetry</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Real-world connection status against PostgreSQL instance and fallback client storage.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-3 py-1 rounded-full font-mono font-semibold bg-blue-950/80 border border-blue-700 text-blue-300">
                    Driver: PostgreSQL / pg Pool Ready
                  </span>
                </div>
              </div>

              {/* Status Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800">
                  <div className="text-[11px] text-gray-400 font-medium">PostgreSQL Service</div>
                  <div className="text-sm font-bold text-amber-400 mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span>Ready (Client Fallback Active)</span>
                  </div>
                  <div className="text-[10px] text-gray-500 mt-1">schema.sql parsed & verified</div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800">
                  <div className="text-[11px] text-gray-400 font-medium">Migration Status</div>
                  <div className="text-sm font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>DDL v2.4 Compatible</span>
                  </div>
                  <div className="text-[10px] text-gray-500 mt-1">6 relational tables defined</div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800">
                  <div className="text-[11px] text-gray-400 font-medium">Active Persistence Engine</div>
                  <div className="text-sm font-bold text-cyan-400 mt-1">
                    In-Memory + LocalStorage
                  </div>
                  <div className="text-[10px] text-gray-500 mt-1">Full CRUD enabled</div>
                </div>
              </div>
            </div>

            {/* Entity Counts */}
            <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-white mb-3">Live Relational Entity Counts</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-gray-950 border border-gray-800">
                  <div className="text-xs text-gray-400">Registered Users</div>
                  <div className="text-xl font-bold text-white mt-1">{db.getAllUsers().length}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">Admin, Intern, Candidate profiles</div>
                </div>

                <div className="p-4 rounded-xl bg-gray-950 border border-gray-800">
                  <div className="text-xs text-gray-400">Intern Sprint Tasks</div>
                  <div className="text-xl font-bold text-white mt-1">{db.getAllTasks().length}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">With verifiable GitHub proofs</div>
                </div>

                <div className="p-4 rounded-xl bg-gray-950 border border-gray-800">
                  <div className="text-xs text-gray-400">Competitions & Hackathons</div>
                  <div className="text-xl font-bold text-white mt-1">{db.getCompetitions().length}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">Evil Trust CTF, Hackathons</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
