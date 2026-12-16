import { BookOpen, Bookmark, Columns2, Search, User } from 'lucide-react';
import { Link, Router, useRouter } from './router';
import { toggleMotion, useMotionOff } from './motion';
import { useSaved } from './saved';
import { guide } from './data/guides';
import { Home } from './pages/Home';
import { Testing } from './pages/Testing';
import { Treatment } from './pages/Treatment';
import { ComparePage, SavedPage, SearchPage, YouPage } from './pages/Find';
import { ArticlePage, GuidesPage, NhsPage } from './pages/Learn';
import { IuiPage, TryingPage } from './pages/Routes';
import { AboutPage, FaqsPage, NotFound, PrivacyPage, StartPage } from './pages/Info';

const TREATMENT_PATHS = ['/fertility-testing', '/egg-freezing', '/ivf', '/embryo-freezing', '/iui', '/compare', '/start'];

function Page() {
  const { path } = useRouter().place;
  if (path.startsWith('/guides/')) {
    const id = path.slice(8);
    return guide(id) ? <ArticlePage key={id} id={id} /> : <NotFound />;
  }
  switch (path) {
    case '/': return <Home />;
    case '/fertility-testing': return <Testing />;
    case '/egg-freezing': return <Treatment key={path} service="egg-freezing" />;
    case '/ivf': return <Treatment key={path} service="ivf" />;
    case '/embryo-freezing': return <Treatment key={path} service="embryo" />;
    case '/iui': return <IuiPage />;
    case '/trying': return <TryingPage />;
    case '/search': return <SearchPage />;
    case '/compare': return <ComparePage />;
    case '/saved': return <SavedPage />;
    case '/you': return <YouPage />;
    case '/guides': return <GuidesPage />;
    case '/nhs': return <NhsPage />;
    case '/about': return <AboutPage />;
    case '/faqs': return <FaqsPage />;
    case '/privacy': return <PrivacyPage />;
    case '/start': return <StartPage />;
    default: return <NotFound />;
  }
}

function Header() {
  const { path } = useRouter().place;
  const saved = useSaved().length;
  const links: [string, string, boolean][] = [
    ['/compare', 'Compare', TREATMENT_PATHS.includes(path)],
    ['/guides', 'Learn', path.startsWith('/guides')],
    ['/nhs', 'Using the NHS', path === '/nhs' || path === '/trying'],
    ['/about', 'About', path === '/about'],
  ];
  return (
    <header className="site-head">
      <div className="site-head__in">
        <Link to="/" className="wordmark">JourneyFertility</Link>
        <nav aria-label="Main">
          {links.map(([to, label, on]) => <Link key={to} to={to} aria-current={on ? 'page' : undefined}>{label}</Link>)}
          <Link to="/saved" aria-current={path === '/saved' ? 'page' : undefined}><Bookmark size={19} strokeWidth={1.75} aria-hidden="true" /> Saved{saved > 0 && ` (${saved})`}</Link>
          <Link to="/search" className="site-head__search" aria-label="Search"><Search size={20} strokeWidth={2} /></Link>
        </nav>
      </div>
    </header>
  );
}

function BottomNav() {
  const { path } = useRouter().place;
  const tabs = [
    ['/search', 'Search', Search, path === '/search'],
    ['/compare', 'Compare', Columns2, TREATMENT_PATHS.includes(path)],
    ['/saved', 'Saved', Bookmark, path === '/saved'],
    ['/guides', 'Learn', BookOpen, path.startsWith('/guides') || path === '/nhs' || path === '/trying'],
    ['/you', 'You', User, ['/you', '/about', '/privacy', '/faqs'].includes(path)],
  ] as const;
  return (
    <nav className="jf-nav" aria-label="Main">
      {tabs.map(([to, label, Icon, on]) => <Link key={to} to={to} className="app-tab" aria-current={on ? 'page' : undefined}><Icon size={23} strokeWidth={on ? 2.3 : 1.75} aria-hidden="true" />{label}</Link>)}
    </nav>
  );
}

const FOOT: [string, [string, string][]][] = [
  ['Compare', [['/fertility-testing', 'Fertility testing'], ['/egg-freezing', 'Egg freezing'], ['/ivf', 'IVF'], ['/embryo-freezing', 'Embryo freezing'], ['/iui', 'IUI']]],
  ['Learn', [['/guides', 'Guides'], ['/trying', 'Trying without success'], ['/nhs', 'Using the NHS'], ['/start', 'Self-assessment']]],
  ['About', [['/about', 'About us'], ['/privacy', 'Privacy'], ['/faqs', 'Questions']]],
];

function Footer() {
  const still = useMotionOff();
  return (
    <footer className="site-foot">
      <div className="site-foot__in">
        <div><p className="wordmark">JourneyFertility</p><p className="small">A non-profit comparison service, not a clinic. Nothing here is medical advice.</p></div>
        {FOOT.map(([h, links]) => <div key={h} className={`foot-${h.toLowerCase()}`}><h2 className="action">{h}</h2><ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul></div>)}
        <p className="small site-foot__end">© 2026 JourneyFertility. Founded by Ida Tinker.</p>
        <button type="button" className="motion small" onClick={toggleMotion}>{still ? 'Play motion' : 'Pause motion'}</button>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <Router>
      <div className="jf site">
        <a className="skip action" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1} className="site-main"><Page /></main>
        <Footer />
        <BottomNav />
      </div>
    </Router>
  );
}
