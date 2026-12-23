import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { JobCard } from '../../components/public/JobCard';
import { SAMPLE_JOBS } from '../../data/mockData';

const CATEGORY_QUERY_MAP: Record<string, string> = {
  it: 'SQL',
  tech: 'Python',
  sales: 'Sales',
  finance: 'Financial'
};

export const HomeJobsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const urlCat = searchParams.get('cat') || '';
  const initialQuery = urlSearch || CATEGORY_QUERY_MAP[urlCat.toLowerCase()] || '';
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState<'All' | 'Job' | 'Internship'>('All');

  useEffect(() => {
    const next = urlSearch || CATEGORY_QUERY_MAP[urlCat.toLowerCase()] || '';
    if (next) setSearchTerm(next);
  }, [urlSearch, urlCat]);

  const filtered = SAMPLE_JOBS.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'All' || job.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[65px]">
        {/* Hero */}
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Explore Verified <span className="text-blue-500">Jobs & Internships</span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              Direct recruitment drives from Amazon, Adecco, KLA, and high-growth technology companies. Apply with your verified assessment credentials.
            </p>

            {/* Search Bar */}
            <div className="max-w-3xl mx-auto mt-8 flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-xl px-4 py-2.5 shadow-md">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search jobs by keyword, company or skills..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 w-full"
                />
              </div>

              <div className="flex items-center gap-2">
                {(['All', 'Job', 'Internship'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setTypeFilter(f)}
                    className={`text-xs font-semibold px-4 py-2.5 rounded-xl border transition-all ${
                      typeFilter === f
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                    }`}
                  >
                    {f === 'All' ? 'All' : `${f}s`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Listings Section */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="text-sm text-gray-400">
              Showing <span className="text-white font-bold">{filtered.length}</span> verified postings
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};
