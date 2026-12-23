import React from 'react';
import { ArrowUpRight, ClipboardCheck, ExternalLink, Globe2, Trophy, UsersRound } from 'lucide-react';

export const officialResources = [
  {
    title: 'UpToSkills Official Website',
    description: 'Explore the official UpToSkills platform and opportunities.',
    action: 'Open Website',
    href: 'https://uptoskills.com',
    icon: Globe2,
    color: 'text-blue-300 bg-blue-500/10 border-blue-500/20'
  },
  {
    title: 'Interns OS Official Portal',
    description: 'Visit the official Interns OS portal.',
    action: 'Open Website',
    href: 'https://internops.uptoskills.com/',
    icon: UsersRound,
    color: 'text-orange-300 bg-orange-500/10 border-orange-500/20'
  },
  {
    title: 'Leagues Registration',
    description: 'Register for UpToSkills leagues and competitions.',
    action: 'Open Form',
    href: 'https://forms.gle/HAtt99ujxEHPcW2V8',
    icon: Trophy,
    color: 'text-amber-300 bg-amber-500/10 border-amber-500/20'
  },
  {
    title: 'AI Assessment',
    description: 'Open the official AI assessment form.',
    action: 'Open Form',
    href: 'https://forms.gle/3F8YNCdVxeRc1AuF6',
    icon: ClipboardCheck,
    color: 'text-teal-300 bg-teal-500/10 border-teal-500/20'
  }
] as const;

interface OfficialResourcesSectionProps {
  variant?: 'upskills' | 'interns';
}

export const OfficialResourcesSection: React.FC<OfficialResourcesSectionProps> = ({ variant = 'upskills' }) => (
  <section aria-labelledby="official-resources-heading" className={`rounded-xl border p-4 ${variant === 'interns' ? 'border-[#30343a] bg-[#090909]' : 'border-gray-800 bg-gray-900/70'}`}>
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 id="official-resources-heading" className="text-sm font-bold text-white">Official UpToSkills Resources</h2>
        <p className="mt-1 text-xs text-gray-400">Direct links to UpToSkills portals and forms.</p>
      </div>
    </div>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
      {officialResources.map(resource => {
        const Icon = resource.icon;
        return (
          <a
            key={resource.href}
            href={resource.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex min-w-0 items-center gap-3 rounded-lg border p-3 transition-colors hover:border-white/20 ${variant === 'interns' ? 'border-[#30343a] bg-[#101010] hover:bg-[#171717]' : 'border-gray-800 bg-[#0d131f]/80 hover:bg-gray-800/80'}`}
          >
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${resource.color}`}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-white" title={resource.title}>{resource.title}</span>
              <span className="mt-0.5 block line-clamp-1 text-[10px] text-gray-400">{resource.description}</span>
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-teal-300">{resource.action} <ExternalLink className="h-3 w-3" aria-hidden="true" /></span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-gray-500 transition-colors group-hover:text-white" aria-hidden="true" />
          </a>
        );
      })}
    </div>
  </section>
);
