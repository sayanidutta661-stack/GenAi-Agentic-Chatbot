import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { apiClient } from '../../services/apiClient';
import {
  ShieldCheck,
  Search,
  CheckCircle,
  XCircle,
  QrCode,
  Download,
  AlertTriangle
} from 'lucide-react';

interface VerifiedCert {
  token: string;
  certificateNumber: string;
  studentName: string;
  domain: string;
  role: string;
  issueDate: string;
  grade: string;
  status: 'VERIFIED' | 'INVALID';
  cohort: string;
  issuer: string;
}

export const CertificateVerifyPage: React.FC = () => {
  const { token: routeToken } = useParams<{ token?: string }>();
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get('id') || '';

  const [inputToken, setInputToken] = useState(routeToken || queryToken || '');
  const [searchedRecord, setSearchedRecord] = useState<VerifiedCert | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serviceError, setServiceError] = useState('');

  const performSearch = async (tokenToSearch: string) => {
    const clean = tokenToSearch.trim();
    if (!clean || loading) return;

    setLoading(true);
    setServiceError('');
    setSearchedRecord(null);

    const res = await apiClient.verifyCertificate(clean);
    setLoading(false);
    setHasSearched(true);

    if (res.success && res.data) {
      setSearchedRecord({
        token: String(res.data.token ?? clean),
        certificateNumber: String(res.data.certificateNumber ?? res.data.certificate_number ?? clean),
        studentName: String(res.data.studentName ?? res.data.student_name ?? 'Verified Recipient'),
        domain: String(res.data.domain ?? 'Technology Cohort'),
        role: String(res.data.role ?? 'Intern'),
        issueDate: String(res.data.issueDate ?? res.data.issue_date ?? ''),
        grade: String(res.data.grade ?? 'Verified'),
        status: 'VERIFIED',
        cohort: String(res.data.cohort ?? ''),
        issuer: String(res.data.issuer ?? 'UpToSkills Certification Board')
      });
      return;
    }

    if (res.code === 'offline' || res.code === 'timeout' || res.code === 'endpoint_unavailable' || res.code === 'server_error') {
      setServiceError(res.error || 'Certificate verification service is currently unavailable.');
    }
  };

  useEffect(() => {
    if (routeToken || queryToken) {
      void performSearch(routeToken || queryToken);
    }
  }, [routeToken, queryToken]);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main id="main-content" className="flex-1 max-w-4xl mx-auto px-4 pt-24 pb-12 w-full">
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">
            Verify Certificate Credential
          </h1>
          <p className="text-xs md:text-sm text-slate-300">
            Official verification portal for UpToSkills internship & league certificates.
          </p>
        </div>

        <Card className="p-4 bg-slate-900 border border-slate-800 rounded-2xl mb-8">
          <form
            onSubmit={e => {
              e.preventDefault();
              void performSearch(inputToken);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <label htmlFor="cert-token-input" className="sr-only">Certificate verification ID</label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" aria-hidden="true" />
              <input
                id="cert-token-input"
                type="text"
                required
                placeholder="Enter Certificate ID (e.g. CERT-2026-ML902)"
                value={inputToken}
                onChange={e => setInputToken(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
            <Button variant="primary" type="submit" disabled={loading || !inputToken.trim()} className="text-xs py-2.5 px-6">
              {loading ? 'Verifying...' : 'Verify Credential'}
            </Button>
          </form>
        </Card>

        {hasSearched && (
          <div aria-live="polite">
            {serviceError ? (
              <Card className="p-8 bg-slate-900 border border-amber-500/40 rounded-2xl text-center space-y-3">
                <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" aria-hidden="true" />
                <h2 className="text-lg font-bold text-white">Verification Service Unavailable</h2>
                <p className="text-xs text-slate-300 max-w-lg mx-auto">{serviceError}</p>
                <Button variant="dark" size="sm" onClick={() => void performSearch(inputToken)}>
                  Retry Verification
                </Button>
              </Card>
            ) : searchedRecord ? (
              <Card className="p-8 bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/40 rounded-3xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-emerald-500/10 text-emerald-400 px-6 py-2 rounded-bl-2xl border-l border-b border-emerald-500/30 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                  <CheckCircle className="w-4 h-4" aria-hidden="true" />
                  Authentic Credential Verified
                </div>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800 mb-6">
                  <div>
                    <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest block mb-1">
                      {searchedRecord.certificateNumber}
                    </span>
                    <h2 className="text-2xl font-black text-white">{searchedRecord.studentName}</h2>
                    <p className="text-xs text-slate-300 mt-1">{searchedRecord.role} • {searchedRecord.domain}</p>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-center">
                    <QrCode className="w-16 h-16 text-white mx-auto mb-1 opacity-90" aria-hidden="true" />
                    <span className="text-[9px] font-mono text-slate-400">REGISTRY VERIFIED</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs mb-6">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Issue Date</span>
                    <span className="text-slate-200 font-semibold">{searchedRecord.issueDate || 'Issued'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Grade / Performance</span>
                    <span className="text-emerald-400 font-bold">{searchedRecord.grade}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Cohort Batch</span>
                    <span className="text-slate-200 font-semibold">{searchedRecord.cohort || 'Verified Cohort'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Issuing Authority</span>
                    <span className="text-slate-200 font-semibold">{searchedRecord.issuer}</span>
                  </div>
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-800/30 rounded-xl flex items-center justify-between gap-4">
                  <p className="text-xs text-emerald-300">
                    This credential was validated against the UpToSkills credential registry API.
                  </p>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => window.print()}
                    className="text-xs py-1.5 px-3 flex items-center gap-1 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Print / Save PDF
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-8 bg-slate-900 border border-red-500/40 rounded-2xl text-center">
                <XCircle className="w-12 h-12 text-red-400 mx-auto mb-3" aria-hidden="true" />
                <h2 className="text-lg font-bold text-white mb-1">Credential Not Found</h2>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  We could not find an issued certificate matching ID &ldquo;{inputToken}&rdquo;. Please verify the certificate ID printed on your official certificate.
                </p>
              </Card>
            )}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
};
