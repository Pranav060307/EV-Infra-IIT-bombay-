import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Zap,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Presentation,
  FileText,
  BookOpen,
} from 'lucide-react';
import DataStatusBadge from '../common/DataStatusBadge';
import { useTheme } from '../../context/ThemeContext';
import { usePresentation } from '../../context/PresentationContext';
import JuryPitchModal from '../modals/JuryPitchModal';
import ExecutiveDossierModal from '../modals/ExecutiveDossierModal';

export const Navbar = ({
  backendStatus,
  isSynthetic = false,
  onToggleMobileMenu,
  mobileMenuOpen,
}) => {
  const { toggleTheme, isDark } = useTheme();
  const { isActive: presentationActive, startPresentation, stopPresentation } = usePresentation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [juryPitchOpen, setJuryPitchOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const searchContainerRef = useRef(null);

  const isDemo = backendStatus?.data_mode?.is_synthetic_demo ?? isSynthetic;

  const quickTargets = [
    { label: 'Overview Dashboard', path: '/', type: 'Overview' },
    { label: 'National EV Map (India)', path: '/national-map', type: 'National' },
    { label: 'Maharashtra Analysis (36 Districts)', path: '/maharashtra', type: 'State' },
    { label: 'Pune District Analysis', path: '/districts/Pune', type: 'District' },
    { label: 'Mumbai Suburban Analysis', path: '/districts/Mumbai Suburban', type: 'District' },
    { label: 'Thane District Analysis', path: '/districts/Thane', type: 'District' },
    { label: 'Nagpur District Analysis', path: '/districts/Nagpur', type: 'District' },
    { label: 'Nashik District Analysis', path: '/districts/Nashik', type: 'District' },
    { label: 'Chhatrapati Sambhajinagar', path: '/districts/Chhatrapati Sambhajinagar', type: 'District' },
    { label: 'Gadchiroli Zero-Charger District', path: '/districts/Gadchiroli', type: 'District' },
    { label: 'Pune Urban 1 km² Micro-Grid', path: '/pune-grid', type: 'Urban Grid' },
    { label: 'Samruddhi Mahamarg 701 km Corridor', path: '/samruddhi-corridor', type: 'Expressway' },
    { label: 'Highway EV Trip & Elevation Simulator', path: '/route-planner', type: 'Simulator' },
    { label: '2027/2030 EV Demand Forecasting', path: '/forecasting', type: 'Forecasting' },
    { label: 'Smart Site Recommender (MCDA / MCLP)', path: '/site-recommendations', type: 'Optimization' },
    { label: 'Grid Stress, Clean Energy & Queueing', path: '/grid-and-clean-energy', type: 'Grid Analysis' },
    { label: 'Data Management & Provenance Register', path: '/data-management', type: 'Governance' },
    { label: 'Scientific Methodology & MoP Standards', path: '/methodology', type: 'Methodology' },
  ];

  const filteredTargets = searchQuery.trim()
    ? quickTargets.filter(
        (t) =>
          t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.type.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSelectTarget = (path) => {
    navigate(path);
    setSearchQuery('');
    setSearchOpen(false);
  };

  const getBreadcrumb = () => {
    const p = location.pathname;
    if (p === '/') return 'Overview Dashboard';
    if (p.startsWith('/national-map')) return 'National EV Map';
    if (p.startsWith('/districts/') || p.startsWith('/maharashtra/districts/')) {
      const dist = decodeURIComponent(p.split('/').pop()).replace(/-/g, ' ');
      return `Maharashtra / ${dist}`;
    }
    if (p.startsWith('/maharashtra') || p.startsWith('/districts')) return 'Maharashtra (36 Districts)';
    if (p.startsWith('/pune')) return 'Pune 1 km² Micro-Grid';
    if (p.startsWith('/samruddhi')) return 'Samruddhi Corridor';
    if (p.startsWith('/route-planner') || p.startsWith('/simulator')) return 'Highway Trip Simulator';
    if (p.startsWith('/grid-and-clean-energy') || p.startsWith('/clean-energy')) return 'Grid & Clean Energy';
    if (p.startsWith('/forecasting')) return 'EV Demand Forecasting';
    if (p.startsWith('/site-recommendations') || p.startsWith('/recommendations')) return 'Site Recommender';
    if (p.startsWith('/data-management')) return 'Data & Provenance';
    if (p.startsWith('/methodology')) return 'Methodology & Standards';
    return 'Decision Support';
  };

  return (
    <header className="h-14 border-b border-gov-navy-sec bg-gov-navy text-white sticky top-0 z-50 px-3 md:px-5 flex items-center justify-between gap-2 print:hidden">
      {/* Brand Identity & Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-1.5 rounded border border-[#2D5580] text-[#DCE6F2] hover:text-white hover:bg-gov-navy-sec shrink-0"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        <Link to="/" className="flex items-center gap-2.5 min-w-0 hover:opacity-95 transition-opacity">
          <div className="w-8 h-8 rounded bg-gov-blue border border-[#3C7FB1] flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-gov-saffron fill-gov-saffron" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-white whitespace-nowrap">
                CHARGEATLAS <span className="text-gov-saffron">INDIA</span>
              </span>
              <span className="hidden xl:inline-block text-[10px] font-medium text-[#B9CCE0] border-l border-[#2D5580] pl-2 truncate">
                National EV Infrastructure Intelligence &amp; Planning Platform
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-[#9FB3C8] font-mono truncate">
              <span className="hidden sm:inline">Active:</span>
              <span className="text-[#DCE6F2] truncate">{getBreadcrumb()}</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Global Search Bar */}
      <div ref={searchContainerRef} className="relative hidden lg:block max-w-xs w-full mx-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#9FB3C8] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Jump to district, corridor, model..."
            aria-label="Quick module navigation search"
            className="w-full bg-[#0E223D] border border-[#2D5580] rounded pl-8 pr-7 py-1.5 text-xs text-white placeholder-[#8996A5] focus:outline-none focus:border-gov-saffron transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(false);
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9FB3C8] hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {searchOpen && filteredTargets.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-surface border border-line rounded-md shadow-panel py-1 z-50 max-h-64 overflow-y-auto text-ink">
            {filteredTargets.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectTarget(item.path)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-surface-muted flex items-center justify-between gap-2 transition-colors"
              >
                <span className="font-medium truncate">{item.label}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-elevated text-ink-secondary shrink-0">
                  {item.type}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Utility & Competition Controls */}
      <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
        {/* Interactive Live Presentation Tour */}
        <button
          onClick={presentationActive ? stopPresentation : startPresentation}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold border transition-colors ${
            presentationActive
              ? 'bg-gov-saffron text-gov-navy border-gov-saffron'
              : 'bg-gov-navy-sec hover:bg-gov-blue text-white border-[#34618F]'
          }`}
          title="Start synchronized 5-minute competition jury tour"
        >
          <Presentation className={`w-3.5 h-3.5 ${presentationActive ? 'text-gov-navy' : 'text-gov-saffron'}`} />
          <span className="hidden sm:inline">{presentationActive ? 'Exit Tour' : 'Jury Tour'}</span>
        </button>

        {/* Pitch Script Reference Modal */}
        <button
          onClick={() => setJuryPitchOpen(true)}
          className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-gov-navy-sec hover:bg-gov-blue text-[#DCE6F2] border border-[#2D5580] text-xs font-medium transition-colors"
          title="Open 5-minute script cards & slide reference"
        >
          <BookOpen className="w-3.5 h-3.5 text-gov-saffron" />
          <span>Brief</span>
        </button>

        {/* Printable Executive Dossier */}
        <button
          onClick={() => setDossierOpen(true)}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-gov-navy-sec hover:bg-gov-blue text-[#DCE6F2] border border-[#2D5580] text-xs font-medium transition-colors"
          title="Generate printable district feasibility dossier"
        >
          <FileText className="w-3.5 h-3.5 text-[#7EC2EB]" />
          <span>Dossier</span>
        </button>

        {/* Environment / Data Source Status */}
        <DataStatusBadge isSynthetic={isDemo} backendStatus={backendStatus} />

        {/* Light / Dark Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded border border-[#2D5580] bg-gov-navy-sec text-[#DCE6F2] hover:text-white hover:bg-gov-blue transition-colors"
          title={isDark ? 'Switch to Government Light Workspace' : 'Switch to Dark Workspace'}
          aria-label="Toggle visual theme"
        >
          {isDark ? <Sun className="w-4 h-4 text-gov-saffron" /> : <Moon className="w-4 h-4 text-[#DCE6F2]" />}
        </button>
      </div>

      {/* Reference Modals */}
      <JuryPitchModal isOpen={juryPitchOpen} onClose={() => setJuryPitchOpen(false)} />
      <ExecutiveDossierModal isOpen={dossierOpen} onClose={() => setDossierOpen(false)} />
    </header>
  );
};

export default Navbar;
