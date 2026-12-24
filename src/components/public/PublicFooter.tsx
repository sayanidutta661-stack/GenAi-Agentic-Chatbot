import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Search,
  Moon,
  Sun,
  Smartphone,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useTheme } from '../../context/ThemeContext';
import { BrandLogo } from '../common/BrandLogo';

const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.uptoskills.app';

export const PublicFooter: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [copiedAppLink, setCopiedAppLink] = useState(false);

  const handleCopyAppLink = async () => {
    try {
      await navigator.clipboard.writeText(PLAY_STORE_URL);
      setCopiedAppLink(true);
      setTimeout(() => setCopiedAppLink(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = PLAY_STORE_URL;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedAppLink(true);
      setTimeout(() => setCopiedAppLink(false), 2000);
    }
  };

  return (
    <footer className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] border-t border-gray-800 text-gray-400 pt-16 pb-20 sm:pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-gray-800">
          {/* Column 1: Brand, Preferred Source & Mobile App */}
          <div className="lg:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <BrandLogo className="w-[154px]" />
            </Link>
            <p className="text-sm text-gray-300 leading-relaxed font-medium">
              Connecting Colleges, Candidates, and Corporates through innovative AI learning ecosystems.
            </p>
            <p className="text-xs text-gray-400">
              Empowering the next generation through AI-powered mock interviews, assessments, and real-world leagues.
            </p>

            {/* Google Search Preferred Source Badge */}
            <div className="pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-900/80 border border-gray-700/80 text-xs text-gray-200">
                <Search className="w-4 h-4 text-blue-400" />
                <div>
                  <div className="text-[10px] text-gray-400 uppercase font-semibold">Prefer us on</div>
                  <div className="font-bold text-white">Google Search</div>
                </div>
              </div>
            </div>

            {/* Android App QR & Copy Link Card */}
            <div className="p-3 rounded-xl bg-gray-900/90 border border-gray-700/80 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="p-2 rounded-lg bg-white shadow-sm shrink-0"
                  title="Scan QR code to download UpToSkills Android app on Google Play"
                >
                  <QRCodeSVG
                    value={PLAY_STORE_URL}
                    size={56}
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                    level="M"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>UpToSkills Android App</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-snug mt-0.5">
                    Scan QR or open on Google Play
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors"
                >
                  <span>Google Play</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyAppLink}
                  aria-label="Copy Google Play Store link"
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 hover:text-white border border-gray-700 text-[11px] font-medium transition-colors shrink-0"
                >
                  {copiedAppLink ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: Our Products */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-orange-500 pl-2">
              Our Products
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/forcollege" className="hover:text-white transition-colors">For Colleges</Link></li>
              <li><Link to="/forcorporate" className="hover:text-white transition-colors">For Companies</Link></li>
              <li><Link to="/ai-interview" className="hover:text-white transition-colors">AI Interview</Link></li>
              <li><Link to="/ai-assessment" className="hover:text-white transition-colors">AI Assessment</Link></li>
              <li><Link to="/ai-resume-builder" className="hover:text-white transition-colors">AI Resume Builder</Link></li>
              <li><Link to="/campus-collaboration" className="hover:text-white transition-colors">Campus Collaboration</Link></li>
              <li><Link to="/hire-better" className="hover:text-white transition-colors">Hire Better with Us</Link></li>
              <li><Link to="/college-services" className="hover:text-white transition-colors">College Services</Link></li>
              <li><Link to="/partner-with-us" className="hover:text-white transition-colors">Partner With Us</Link></li>
              <li><Link to="/thrill" className="hover:text-white transition-colors">Thrill Hackathons</Link></li>
            </ul>
          </div>

          {/* Column 3: Jobs & Internships */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-blue-500 pl-2">
              Jobs & Internships
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/homejobs" className="hover:text-white transition-colors">Browse Jobs</Link></li>
              <li><Link to="/intern-with-uptoskills" className="hover:text-white transition-colors">Internships</Link></li>
              <li><Link to="/homejobs?cat=it" className="hover:text-white transition-colors">IT & CS Jobs</Link></li>
              <li><Link to="/homejobs?cat=tech" className="hover:text-white transition-colors">Technical Jobs</Link></li>
              <li><Link to="/homejobs?cat=sales" className="hover:text-white transition-colors">Sales & Marketing</Link></li>
              <li><Link to="/homejobs?cat=finance" className="hover:text-white transition-colors">Banking & E-Com Jobs</Link></li>
              <li><Link to="/job-fairs" className="hover:text-white transition-colors">Job Fairs</Link></li>
              <li><Link to="/intern-with-uptoskills" className="hover:text-white transition-colors">Intern with Uptoskills</Link></li>
              <li><Link to="/forcorporate" className="hover:text-white transition-colors">Recruit With Us</Link></li>
            </ul>
          </div>

          {/* Column 4: Leagues & Events */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-purple-500 pl-2">
              Leagues & Events
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/leagues" className="hover:text-white transition-colors">My Leagues</Link></li>
              <li><Link to="/arena" className="hover:text-white transition-colors">Arena Coding</Link></li>
              <li><Link to="/subscription" className="hover:text-white transition-colors">Subscription & Pro</Link></li>
              <li><Link to="/events" className="hover:text-white transition-colors">Events & Webinars</Link></li>
              <li><Link to="/hackathons" className="hover:text-white transition-colors">Hackathons</Link></li>
              <li><Link to="/awards" className="hover:text-white transition-colors">Annual Awards</Link></li>
              <li><Link to="/startupthon" className="hover:text-white transition-colors">Startupthon</Link></li>
            </ul>
          </div>

          {/* Column 5: Legal & Contact */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-teal-500 pl-2">
              Support & Contact
            </h4>
            <ul className="space-y-2 text-sm mb-6">
              <li><Link to="/help" className="hover:text-white transition-colors">Guides & FAQ</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link to="/cancellation-refunds" className="hover:text-white transition-colors">Cancellation & Refunds</Link></li>
            </ul>

            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                <span>Palam, New Delhi, India</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <a href="mailto:info@uptoskills.com" className="hover:text-white">info@uptoskills.com</a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <a href="tel:+919319772294" className="hover:text-white">+91-9319772294</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright & Theme Control */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <div>
            © 2026 UptoSkills. All rights reserved. Career & Internship Workforce Platform.
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <Link to="/privacy-policy" className="hover:text-gray-300">Privacy</Link>
            <Link to="/terms" className="hover:text-gray-300">Terms</Link>
            <Link to="/help" className="hover:text-gray-300">Security</Link>
            <Link to="/interns-os/dashboard" className="text-orange-400 hover:text-orange-300 font-semibold">Interns OS Portal</Link>

            {/* Evidenced NAV-009 Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700/80 text-xs font-semibold transition-all shadow-sm"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-400" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};