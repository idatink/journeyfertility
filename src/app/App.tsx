import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { ScrollToTop, SiteFooter, SiteHeader, TabBar } from './components/SiteChrome';
import { HomePage } from './pages/HomePage';

// Only the home page ships in the first bundle; every other page loads when visited.
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const TestingPage = lazy(() => import('./pages/TestingPage').then((m) => ({ default: m.TestingPage })));
const About = lazy(() => import('./components/About').then((m) => ({ default: m.About })));
const Resources = lazy(() => import('./components/Resources').then((m) => ({ default: m.Resources })));
const GuideArticle = lazy(() => import('./components/Resources').then((m) => ({ default: m.GuideArticle })));
const PrivacyNotice = lazy(() => import('./components/PrivacyNotice').then((m) => ({ default: m.PrivacyNotice })));
const info = () => import('./pages/InfoPages');
const TermsPage = lazy(() => info().then((m) => ({ default: m.TermsPage })));
const CompanyPage = lazy(() => info().then((m) => ({ default: m.CompanyPage })));
const ContactPage = lazy(() => info().then((m) => ({ default: m.ContactPage })));
const DonatePage = lazy(() => info().then((m) => ({ default: m.DonatePage })));
const FaqsPage = lazy(() => info().then((m) => ({ default: m.FaqsPage })));
const ForClinicsPage = lazy(() => info().then((m) => ({ default: m.ForClinicsPage })));
const WhichPathPage = lazy(() => info().then((m) => ({ default: m.WhichPathPage })));
const NhsPage = lazy(() => info().then((m) => ({ default: m.NhsPage })));
const NotFoundPage = lazy(() => info().then((m) => ({ default: m.NotFoundPage })));
const SelfAssessmentPage = lazy(() => info().then((m) => ({ default: m.SelfAssessmentPage })));
export default function App() {
  return (
    <div className="min-h-screen text-ink pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a
        href="#main"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:w-auto focus:h-auto focus:m-0 focus:[clip:auto] focus:overflow-visible focus:whitespace-normal focus:px-4 focus:py-3 focus:rounded-md focus:bg-ink focus:text-white focus:font-bold"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <SiteHeader />

      <main id="main" tabIndex={-1} className="max-w-7xl mx-auto px-6 pt-6 pb-12 md:py-16 focus:outline-none">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/testing" element={<TestingPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/resources/which-path" element={<WhichPathPage />} />
          <Route path="/for-clinics" element={<ForClinicsPage />} />
          <Route path="/guides/:category" element={<Resources />} />
          <Route path="/guides/:category/:articleId" element={<GuideArticle />} />
          <Route path="/self-assessment" element={<SelfAssessmentPage />} />
          <Route path="/privacy" element={<PrivacyNotice />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/company" element={<CompanyPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/nhs" element={<NhsPage />} />
          <Route path="/donate" element={<DonatePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </Suspense>
      </main>

      <SiteFooter />
      <TabBar />
    </div>
  );
}
