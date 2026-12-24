import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { RouteTitleSync } from './hooks/usePageTitle';
import { LoadingFallback } from './components/common/LoadingFallback';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Resilient dynamic import helper for chunk hash rotation across deployments
function retryChunk<T>(factory: () => Promise<T>, retriesLeft = 1): Promise<T> {
  return factory().catch((error) => {
    if (retriesLeft <= 0) throw error;
    return new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        retryChunk(factory, retriesLeft - 1).then(resolve, reject);
      }, 300);
    });
  });
}

// Helper for code-splitting named exports
function lazyNamed<T extends Record<string, any>>(
  factory: () => Promise<T>,
  name: keyof T
) {
  return React.lazy(() => retryChunk(factory).then((mod) => ({ default: mod[name] })));
}

const InternsOSAccessRoute: React.FC = () => {
  const location = useLocation();
  const publicAuthPaths = ['/interns-os/forgot-password', '/interns-os/reset-password', '/interns-os/verify-email'];
  const isPublicAuthPath = publicAuthPaths.includes(location.pathname);
  const layout = <InternsOSLayout />;
  return isPublicAuthPath ? layout : <ProtectedRoute requiredRole="intern">{layout}</ProtectedRoute>;
};

const InternsOSLayout = React.lazy(() => import('./components/interns-os/InternsOSLayout').then(m => ({ default: m.InternsOSLayout })));

// ============================================================================
// Lazy-Loaded Page Components (Code-Splitting)
// ============================================================================

// Public Core Pages
const HomePage = React.lazy(() => import('./pages/public/HomePage').then(m => ({ default: m.HomePage })));
const InternshipsPage = React.lazy(() => import('./pages/public/InternshipsPage').then(m => ({ default: m.InternshipsPage })));
const UserDashboardPage = React.lazy(() => import('./pages/public/UserDashboardPage').then(m => ({ default: m.UserDashboardPage })));
const PublicAssistantPage = React.lazy(() => import('./pages/public/PublicAssistantPage').then(m => ({ default: m.PublicAssistantPage })));
const AdminKnowledgeBasePage = React.lazy(() => import('./pages/admin/AdminKnowledgeBasePage').then(m => ({ default: m.AdminKnowledgeBasePage })));
const JobDetailPage = React.lazy(() => import('./pages/public/JobDetailPage').then(m => ({ default: m.JobDetailPage })));
const HomeJobsPage = React.lazy(() => import('./pages/public/HomeJobsPage').then(m => ({ default: m.HomeJobsPage })));
const JobFlowPage = React.lazy(() => import('./pages/public/JobFlowPage').then(m => ({ default: m.JobFlowPage })));
const JobFairsPage = React.lazy(() => import('./pages/public/JobFairsPage').then(m => ({ default: m.JobFairsPage })));
const AIInterviewPage = React.lazy(() => import('./pages/public/AIInterviewPage').then(m => ({ default: m.AIInterviewPage })));
const AIAssessmentPage = React.lazy(() => import('./pages/public/AIAssessmentPage').then(m => ({ default: m.AIAssessmentPage })));
const AIResumeBuilderPage = React.lazy(() => import('./pages/public/AIResumeBuilderPage').then(m => ({ default: m.AIResumeBuilderPage })));
const LeaguesPage = React.lazy(() => import('./pages/public/LeaguesPage').then(m => ({ default: m.LeaguesPage })));
const ArenaPage = React.lazy(() => import('./pages/public/ArenaPage').then(m => ({ default: m.ArenaPage })));
const StartupthonPage = React.lazy(() => import('./pages/public/StartupthonPage').then(m => ({ default: m.StartupthonPage })));
const RssFeedsPage = React.lazy(() => import('./pages/public/RssFeedsPage').then(m => ({ default: m.RssFeedsPage })));
const CertificateVerifyPage = React.lazy(() => import('./pages/public/CertificateVerifyPage').then(m => ({ default: m.CertificateVerifyPage })));
const LoginPage = lazyNamed(() => import('./pages/public/AuthPages'), 'LoginPage');
const RegisterPage = lazyNamed(() => import('./pages/public/AuthPages'), 'RegisterPage');
const NotFoundPage = lazyNamed(() => import('./pages/public/NotFoundPage'), 'NotFoundPage');
const AccessDeniedPage = lazyNamed(() => import('./pages/public/AccessDeniedPage'), 'AccessDeniedPage');

// Leagues Sub-Pages
const LeaguesAllPage = lazyNamed(() => import('./pages/public/LeaguesSubPages'), 'LeaguesAllPage');
const LeaguesHallOfFamePage = lazyNamed(() => import('./pages/public/LeaguesSubPages'), 'LeaguesHallOfFamePage');
const LeaguesHowItWorksPage = lazyNamed(() => import('./pages/public/LeaguesSubPages'), 'LeaguesHowItWorksPage');
const LeaguesClaimPage = lazyNamed(() => import('./pages/public/LeaguesSubPages'), 'LeaguesClaimPage');
const LeaguesProRewardsPage = lazyNamed(() => import('./pages/public/LeaguesSubPages'), 'LeaguesProRewardsPage');
const LeaguesCommunityPage = lazyNamed(() => import('./pages/public/LeaguesSubPages'), 'LeaguesCommunityPage');
const LeagueDetailViewPage = lazyNamed(() => import('./pages/public/LeaguesSubPages'), 'LeagueDetailViewPage');

// Arena Sub-Pages
const ArenaTopicsPage = lazyNamed(() => import('./pages/public/ArenaSubPages'), 'ArenaTopicsPage');
const ArenaLeetCodeAlternativePage = lazyNamed(() => import('./pages/public/ArenaSubPages'), 'ArenaLeetCodeAlternativePage');
const ArenaProblemWorkspacePage = lazyNamed(() => import('./pages/public/ArenaSubPages'), 'ArenaProblemWorkspacePage');

// Corporate & College Pages
const ForCollegePage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'ForCollegePage');
const ForCorporatePage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'ForCorporatePage');
const HireBetterPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'HireBetterPage');
const CampusCollaborationPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'CampusCollaborationPage');
const CollegeServicesPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'CollegeServicesPage');
const PartnerWithUsPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'PartnerWithUsPage');
const CampusAmbassadorPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'CampusAmbassadorPage');
const ReferAndEarnPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'ReferAndEarnPage');
const SubscriptionPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'SubscriptionPage');
const EventsPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'EventsPage');
const HackathonsPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'HackathonsPage');
const AwardsPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'AwardsPage');
const ThrillPage = lazyNamed(() => import('./pages/public/CorporateCollegePages'), 'ThrillPage');

// Events Sub-Pages
const EventCommunityPage = lazyNamed(() => import('./pages/public/EventSubPages'), 'EventCommunityPage');
const EventDetailPage = lazyNamed(() => import('./pages/public/EventSubPages'), 'EventDetailPage');

// Content & Editorial Pages
const BlogPage = lazyNamed(() => import('./pages/public/ContentPages'), 'BlogPage');
const BlogPostPage = lazyNamed(() => import('./pages/public/ContentPages'), 'BlogPostPage');
const BlogShortsPage = lazyNamed(() => import('./pages/public/ContentPages'), 'BlogShortsPage');
const HelpCenterPage = lazyNamed(() => import('./pages/public/ContentPages'), 'HelpCenterPage');
const SupportPage = lazyNamed(() => import('./pages/public/ContentPages'), 'SupportPage');
const LegalPage = lazyNamed(() => import('./pages/public/ContentPages'), 'LegalPage');

// Help Sub-Pages
const HelpSearchPage = lazyNamed(() => import('./pages/public/HelpSubPages'), 'HelpSearchPage');
const HelpGuidesPage = lazyNamed(() => import('./pages/public/HelpSubPages'), 'HelpGuidesPage');
const HelpFaqsPage = lazyNamed(() => import('./pages/public/HelpSubPages'), 'HelpFaqsPage');

// Interns OS Core Pages
const InternsDashboardPage = React.lazy(() => import('./pages/interns-os/InternsDashboardPage').then(m => ({ default: m.InternsDashboardPage })));
const InternsTasksPage = React.lazy(() => import('./pages/interns-os/InternsTasksPage').then(m => ({ default: m.InternsTasksPage })));
const InternsAttendancePage = React.lazy(() => import('./pages/interns-os/InternsAttendancePage').then(m => ({ default: m.InternsAttendancePage })));
const InternsRatingsPage = React.lazy(() => import('./pages/interns-os/InternsRatingsPage').then(m => ({ default: m.InternsRatingsPage })));
const InternsCertificatesPage = React.lazy(() => import('./pages/interns-os/InternsCertificatesPage').then(m => ({ default: m.InternsCertificatesPage })));
const InternsTeamPage = React.lazy(() => import('./pages/interns-os/InternsTeamPage').then(m => ({ default: m.InternsTeamPage })));
const InternsNoticesPage = React.lazy(() => import('./pages/interns-os/InternsNoticesPage').then(m => ({ default: m.InternsNoticesPage })));
const InternsProfilePage = React.lazy(() => import('./pages/interns-os/InternsProfilePage').then(m => ({ default: m.InternsProfilePage })));
const InternsAssistantPage = React.lazy(() => import('./pages/interns-os/InternsAssistantPage').then(m => ({ default: m.InternsAssistantPage })));

// Interns OS Additional Workspace & Staff Pages
const InternsMeetingsPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsMeetingsPage');
const InternsRequestsPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsRequestsPage');
const InternsNotificationsPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsNotificationsPage');
const InternsSocialPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsSocialPage');
const InternsKnowledgePage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsKnowledgePage');
const InternsDiscussionsPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsDiscussionsPage');
const InternsSuggestionsPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsSuggestionsPage');
const InternsNewsPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsNewsPage');
const InternsInterviewPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsInterviewPage');
const InternsOpportunitiesPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsOpportunitiesPage');
const InternsForgotPasswordPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsForgotPasswordPage');
const InternsResetPasswordPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsResetPasswordPage');
const InternsVerifyEmailPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsVerifyEmailPage');
const InternsClientErrorPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsClientErrorPage');
const InternsStaffRestrictedPage = lazyNamed(() => import('./pages/interns-os/InternsOSAdditionalPages'), 'InternsStaffRestrictedPage');

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          {/* Synchronizes canonical document.title across all SPA route transitions */}
          <RouteTitleSync />

          <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* ============================================================= */}
            {/* 1. Public Website Core Routes (All 45 Static Routes)          */}
            {/* ============================================================= */}
            <Route path="/" element={<HomePage />} />
            <Route path="/forcorporate" element={<ForCorporatePage />} />
            <Route path="/forcollege" element={<ForCollegePage />} />
            <Route path="/homejobs" element={<HomeJobsPage />} />
            <Route path="/jobflow" element={<JobFlowPage />} />
            <Route path="/intern-with-uptoskills" element={<InternshipsPage />} />
            <Route path="/job-fairs" element={<JobFairsPage />} />
            <Route path="/partner-with-us" element={<PartnerWithUsPage />} />
            <Route path="/refer-and-earn" element={<ReferAndEarnPage />} />
            <Route path="/campus-ambassador" element={<CampusAmbassadorPage />} />

            {/* Leagues Ecosystem */}
            <Route path="/leagues" element={<LeaguesPage />} />
            <Route path="/leagues/all" element={<LeaguesAllPage />} />
            <Route path="/leagues/hall-of-fame" element={<LeaguesHallOfFamePage />} />
            <Route path="/leagues/how-it-works" element={<LeaguesHowItWorksPage />} />
            <Route path="/leagues/claim" element={<LeaguesClaimPage />} />
            <Route path="/leagues/pro-rewards" element={<LeaguesProRewardsPage />} />
            <Route path="/leagues/community" element={<LeaguesCommunityPage />} />
            <Route path="/leagues/:leagueId/view" element={<LeagueDetailViewPage />} />
            <Route path="/leagues/:leagueId" element={<LeagueDetailViewPage />} />

            {/* Subscription & Arena Ecosystem */}
            <Route path="/subscription" element={<SubscriptionPage />} />
            <Route path="/arena" element={<ArenaPage />} />
            <Route path="/arena/topics" element={<ArenaTopicsPage />} />
            <Route path="/arena/topics/:slug" element={<ArenaTopicsPage />} />
            <Route path="/arena/leetcode-alternative" element={<ArenaLeetCodeAlternativePage />} />
            <Route path="/arena/:slug" element={<ArenaProblemWorkspacePage />} />
            <Route path="/arena/problem/:slug" element={<ArenaProblemWorkspacePage />} />

            {/* Events & Competitions */}
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/community" element={<EventCommunityPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/hackathons" element={<HackathonsPage />} />
            <Route path="/startupthon" element={<StartupthonPage />} />
            <Route path="/thrill" element={<ThrillPage />} />

            {/* AI Solutions */}
            <Route path="/ai-interview" element={<AIInterviewPage />} />
            <Route path="/ai-assessment" element={<AIAssessmentPage />} />
            <Route path="/ai-resume-builder" element={<AIResumeBuilderPage />} />

            {/* Corporate & Campus Solutions */}
            <Route path="/campus-collaboration" element={<CampusCollaborationPage />} />
            <Route path="/hire-better" element={<HireBetterPage />} />
            <Route path="/college-services" element={<CollegeServicesPage />} />
            <Route path="/awards" element={<AwardsPage />} />

            {/* Help & Support Ecosystem */}
            <Route path="/help" element={<HelpCenterPage />} />
            <Route path="/help/search" element={<HelpSearchPage />} />
            <Route path="/help/guides" element={<HelpGuidesPage />} />
            <Route path="/help/faqs" element={<HelpFaqsPage />} />
            <Route path="/help/category/:id" element={<HelpCenterPage />} />
            <Route path="/support" element={<SupportPage />} />

            {/* Editorial & Feeds */}
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/blog-shorts" element={<BlogShortsPage />} />
            <Route path="/blog-shorts/:id" element={<BlogShortsPage />} />
            <Route path="/rss" element={<RssFeedsPage />} />

            {/* Legal Policies */}
            <Route path="/privacy-policy" element={<LegalPage policyType="privacy" />} />
            <Route path="/terms" element={<LegalPage policyType="terms" />} />
            <Route path="/shipping-policy" element={<LegalPage policyType="shipping" />} />
            <Route path="/cancellation-refunds" element={<LegalPage policyType="cancellation" />} />

            {/* Verification & Dynamic Previews */}
            <Route path="/verify" element={<CertificateVerifyPage />} />
            <Route path="/verify/certificate/:token" element={<CertificateVerifyPage />} />
            <Route path="/jobdetail/:jobId" element={<JobDetailPage />} />
            <Route path="/profile/:slug" element={<NotFoundPage isUnknownProtected />} />

            {/* Authentication Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<InternsForgotPasswordPage />} />
            <Route path="/reset-password" element={<InternsResetPasswordPage />} />
            <Route path="/verify-email" element={<InternsVerifyEmailPage />} />
            <Route path="/access-denied" element={<AccessDeniedPage />} />

            {/* ============================================================= */}
            {/* 2. UpToSkills Interns OS Platform (All 47 IOS Routes Mapped)  */}
            {/* ============================================================= */}
            <Route path="/interns-os" element={<InternsOSAccessRoute />}>
              <Route index element={<Navigate to="/interns-os/dashboard" replace />} />

              {/* Core Intern Workspace (IOS-20, 23, 28, 29, 27, 31, 24, 32, 39) */}
              <Route path="dashboard" element={<InternsDashboardPage />} />
              <Route path="tasks" element={<InternsTasksPage />} />
              <Route path="attendance" element={<InternsAttendancePage />} />
              <Route path="ratings" element={<InternsRatingsPage />} />
              <Route path="certificates" element={<InternsCertificatesPage />} />
              <Route path="my-certificates" element={<Navigate to="/interns-os/certificates" replace />} />
              <Route path="team" element={<InternsTeamPage />} />
              <Route path="notices" element={<InternsNoticesPage />} />
              <Route path="notices/public" element={<Navigate to="/interns-os/notices" replace />} />
              <Route path="profile" element={<InternsProfilePage />} />
              <Route path="assistant" element={<InternsAssistantPage />} />

              {/* Extended Workspace Features (IOS-30, 33, 38, 21, 22, 09, 08, 06, 07, 05, 13) */}
              <Route path="meetings" element={<InternsMeetingsPage />} />
              <Route path="requests" element={<InternsRequestsPage />} />
              <Route path="notifications" element={<InternsNotificationsPage />} />
              <Route path="social" element={<InternsSocialPage />} />
              <Route path="social/:tab" element={<InternsSocialPage />} />
              <Route path="knowledge" element={<InternsKnowledgePage />} />
              <Route path="discussions" element={<InternsDiscussionsPage />} />
              <Route path="suggestions" element={<InternsSuggestionsPage />} />
              <Route path="news" element={<InternsNewsPage />} />
              <Route path="interview" element={<InternsInterviewPage />} />
              <Route path="opportunities" element={<InternsOpportunitiesPage />} />

              {/* Public/Content Aliases within InternOps */}
              <Route path="communities" element={<Navigate to="/leagues/community" replace />} />
              <Route path="leagues" element={<Navigate to="/leagues" replace />} />
              <Route path="league" element={<Navigate to="/leagues" replace />} />
              <Route path="events" element={<Navigate to="/events" replace />} />
              <Route path="media" element={<Navigate to="/blog" replace />} />
              <Route path="privacy" element={<Navigate to="/privacy-policy" replace />} />
              <Route path="terms" element={<Navigate to="/terms" replace />} />
              <Route path="contact" element={<Navigate to="/support" replace />} />

              {/* Authentication & Verification on InternOps */}
              <Route path="login" element={<Navigate to="/login" replace />} />
              <Route path="register" element={<Navigate to="/register" replace />} />
              <Route path="auth/login" element={<Navigate to="/login" replace />} />
              <Route path="forgot-password" element={<InternsForgotPasswordPage />} />
              <Route path="reset-password" element={<InternsResetPasswordPage />} />
              <Route path="verify-email" element={<InternsVerifyEmailPage />} />
              <Route path="client-error" element={<InternsClientErrorPage />} />

              {/* Staff / Admin Protected Boundary Shells (IOS-25, 26, 34, 35, 36, 37, 40, 41, 43, 44) */}
              <Route
                path="intern-data"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-25"
                    routeName="Intern Workforce Analytics & Cohort Records"
                    requiredRole="STAFF / TL"
                  />
                }
              />
              <Route
                path="smart-import"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-26"
                    routeName="Smart CSV/JSON Cohort Importer"
                    requiredRole="ADMIN / HR"
                  />
                }
              />
              <Route
                path="registrations"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-34"
                    routeName="Candidate Registrations Management"
                    requiredRole="ADMIN / HR"
                  />
                }
              />
              <Route
                path="email-integration"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-35"
                    routeName="Corporate Email Integration Service"
                    requiredRole="ADMIN"
                  />
                }
              />
              <Route
                path="email-categories"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-36"
                    routeName="Email Template & Category Engine"
                    requiredRole="ADMIN"
                  />
                }
              />
              <Route
                path="sessions"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-37"
                    routeName="Staff Session Ledger & Telemetry"
                    requiredRole="STAFF"
                  />
                }
              />
              <Route
                path="hr-management"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-40"
                    routeName="HR Operations & Performance Management"
                    requiredRole="HR_MANAGEMENT"
                  />
                }
              />
              <Route
                path="senior-tl/portal"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-41"
                    routeName="Senior Tech Lead Review Portal"
                    requiredRole="SENIOR_TL"
                  />
                }
              />
              <Route
                path="auth/impersonation/redeem"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-43"
                    routeName="Audit Impersonation Session Validator"
                    requiredRole="SECURITY_ADMIN"
                  />
                }
              />
              <Route
                path="feature-flags"
                element={
                  <InternsStaffRestrictedPage
                    routeId="IOS-44"
                    routeName="Cohort Feature Flags & Experimentation"
                    requiredRole="ADMIN"
                  />
                }
              />
            </Route>

            {/* User Dashboard & Admin Knowledge Base — Auth Required */}
            <Route path="/dashboard" element={<ProtectedRoute><UserDashboardPage /></ProtectedRoute>} />
            <Route path="/assistant" element={<ProtectedRoute><PublicAssistantPage /></ProtectedRoute>} />
            <Route path="/my-competitions" element={<ProtectedRoute><UserDashboardPage /></ProtectedRoute>} />
            <Route path="/competitions" element={<ProtectedRoute><UserDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/knowledge-base" element={<ProtectedRoute requiredRole="admin"><AdminKnowledgeBasePage /></ProtectedRoute>} />
            <Route path="/my-internships" element={<Navigate to="/interns-os/tasks" replace />} />
            <Route path="/profile" element={<Navigate to="/interns-os/profile" replace />} />
            <Route path="/meetings" element={<Navigate to="/interns-os/meetings" replace />} />
            <Route path="/requests" element={<Navigate to="/interns-os/requests" replace />} />
            <Route path="/notifications" element={<Navigate to="/interns-os/notifications" replace />} />
            <Route path="/admin" element={<NotFoundPage isUnknownProtected />} />
            <Route path="/recruiter" element={<NotFoundPage isUnknownProtected />} />
            <Route path="/messages" element={<NotFoundPage isUnknownProtected />} />
            <Route path="/linkedin-callback" element={<NotFoundPage isUnknownProtected />} />

            {/* Global 404 Catch-All */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
