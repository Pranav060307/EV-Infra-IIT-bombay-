import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Compass,
  Crosshair,
  Milestone,
  TrendingUp,
  Sparkles,
  Database,
  BookOpen,
  FileText,
  Navigation,
  Sun,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

const SIDEBAR_COLLAPSE_KEY = 'chargeatlas_sidebar_collapsed';

export const Sidebar = ({ mobileMenuOpen = false, onCloseMobileMenu }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Phase 10 Part 4: Structured 4-Group Information Architecture
  const navigationGroups = [
    {
      group: 'Overview',
      items: [
        {
          path: '/',
          matchPaths: ['/'],
          label: 'Overview Dashboard',
          icon: LayoutDashboard,
          badge: null,
        },
      ],
    },
    {
      group: 'Geospatial Intelligence',
      items: [
        {
          path: '/national-map',
          matchPaths: ['/national-map'],
          label: 'National Map',
          icon: Map,
          badge: 'Level 1',
        },
        {
          path: '/maharashtra',
          matchPaths: ['/maharashtra', '/districts'],
          label: 'Maharashtra (36 Dist.)',
          icon: Compass,
          badge: 'CGI',
        },
        {
          path: '/pune-grid',
          matchPaths: ['/pune-grid', '/pune'],
          label: 'Pune 1 km² Grid',
          icon: Crosshair,
          badge: 'UTM 43N',
        },
        {
          path: '/samruddhi-corridor',
          matchPaths: ['/samruddhi-corridor', '/samruddhi'],
          label: 'Samruddhi Corridor',
          icon: Milestone,
          badge: '701 km',
        },
      ],
    },
    {
      group: 'Analytics & Planning',
      items: [
        {
          path: '/forecasting',
          matchPaths: ['/forecasting'],
          label: 'EV Demand Forecasting',
          icon: TrendingUp,
          badge: '2027/30',
        },
        {
          path: '/site-recommendations',
          matchPaths: ['/site-recommendations', '/recommendations'],
          label: 'Site Recommendations',
          icon: Sparkles,
          badge: 'MCDA',
        },
        {
          path: '/route-planner',
          matchPaths: ['/route-planner', '/simulator'],
          label: 'Highway Trip Simulator',
          icon: Navigation,
          badge: 'Physics',
        },
        {
          path: '/grid-and-clean-energy',
          matchPaths: ['/grid-and-clean-energy', '/clean-energy'],
          label: 'Grid & Clean Energy',
          icon: Sun,
          badge: 'Queueing',
        },
      ],
    },
    {
      group: 'Data & Transparency',
      items: [
        {
          path: '/data-management',
          matchPaths: ['/data-management'],
          label: 'Data Management',
          icon: Database,
          badge: 'Register',
        },
        {
          path: '/methodology',
          matchPaths: ['/methodology'],
          label: 'Methodology & Specs',
          icon: BookOpen,
          badge: 'MoP 2024',
        },
      ],
    },
  ];

  const currentPath = location.pathname;

  const isItemActive = (item) => {
    if (item.path === '/') return currentPath === '/';
    return item.matchPaths.some((mp) => currentPath === mp || currentPath.startsWith(`${mp}/`));
  };

  const handleNavigate = (path) => {
    navigate(path);
    if (onCloseMobileMenu) onCloseMobileMenu();
  };

  return (
    <>
      {/* Mobile Off-Canvas Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={onCloseMobileMenu}
          className="lg:hidden fixed inset-0 bg-[#0B1624]/70 z-40 transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Primary Sidebar Rail */}
      <aside
        className={`fixed lg:sticky top-14 bottom-0 left-0 z-40 h-[calc(100vh-3.5rem)] bg-gov-navy border-r border-gov-navy-sec flex flex-col justify-between shrink-0 transition-all duration-200 ease-in-out print:hidden ${
          collapsed ? 'w-64 lg:w-[68px]' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <nav aria-label="Primary module navigation" className="py-3 overflow-y-auto px-2 space-y-4">
          {navigationGroups.map((grp, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {!collapsed ? (
                <div className="px-2.5 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8BA2BC] font-mono">
                    {grp.group}
                  </span>
                </div>
              ) : (
                <div className="hidden lg:block border-t border-gov-navy-sec mx-2 my-2" />
              )}

              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);

                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigate(item.path)}
                    title={collapsed ? `${item.label}${item.badge ? ` (${item.badge})` : ''}` : item.label}
                    className={`w-full flex items-center ${
                      collapsed ? 'lg:justify-center lg:px-2 px-2.5 justify-between' : 'justify-between px-2.5'
                    } py-2 rounded text-xs font-medium transition-colors border-l-2 ${
                      active
                        ? 'bg-gov-blue text-white border-gov-saffron'
                        : 'text-[#C8D6E5] hover:text-white hover:bg-gov-navy-sec border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-gov-saffron' : 'text-[#9FB3C8]'
                        }`}
                      />
                      <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                        {item.label}
                      </span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-mono shrink-0 ${
                          collapsed ? 'lg:hidden' : ''
                        } ${
                          active
                            ? 'bg-gov-navy/60 text-white border border-white/15'
                            : 'bg-[#0F243F] text-[#9FB3C8] border border-gov-navy-sec'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Reference Card & Desktop Collapse Toggle */}
        <div className="p-2.5 border-t border-gov-navy-sec bg-[#0F243F] space-y-2">
          {!collapsed && (
            <div className="p-2.5 rounded bg-gov-navy-sec border border-[#2D5580] text-[#DCE6F2] text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-white">
                <FileText className="w-3.5 h-3.5 text-gov-saffron shrink-0" />
                <span className="truncate">MoP Sept 2024 Norms</span>
              </div>
              <div className="text-[10px] text-[#B3C2D1] leading-relaxed space-y-0.5 font-mono">
                <p>&bull; Urban: 1x1 km grid (by 2030)</p>
                <p>&bull; Highway: 20 km both sides</p>
                <p>&bull; Heavy Duty: 100 km (&ge;240 kW)</p>
              </div>
            </div>
          )}

          <button
            onClick={toggleCollapsed}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-2.5 py-1.5 rounded bg-gov-navy-sec hover:bg-gov-blue border border-[#2D5580] text-[11px] font-medium text-[#DCE6F2] hover:text-white transition-colors"
            title={collapsed ? 'Expand sidebar navigation' : 'Collapse sidebar to icon rail'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>Collapse Rail</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
