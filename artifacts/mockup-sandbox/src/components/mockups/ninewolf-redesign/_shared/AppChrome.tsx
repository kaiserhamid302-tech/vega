import React from 'react';
import {
  Bookmark,
  Clapperboard,
  Download,
  Home,
  Menu,
  Search,
  Tv,
  UserRound,
} from 'lucide-react';
import '../_group.css';

const tabs = [
  { label: 'Home', icon: Home },
  { label: 'Movies', icon: Clapperboard },
  { label: 'Series', icon: Tv },
  { label: 'Anime', icon: UserRound },
  { label: 'Live TV', icon: Tv, live: true },
  { label: 'Search', icon: Search },
  { label: 'Download', icon: Download },
];

export function StatusBar() {
  return (
    <div className="nw-status">
      <span>5:27 · 4G</span>
      <span>▮▮ ▴ Wi-Fi · 78%</span>
    </div>
  );
}

export function HomeHeader() {
  return (
    <div className="nw-header">
      <div className="nw-brand">
        <span className="nw-brand-mark">9</span>
        <span>9Wolf</span>
      </div>
      <div className="nw-search">
        <Search size={16} />
        <span>Search titles</span>
      </div>
      <button className="nw-icon-button" aria-label="Open menu">
        <Menu size={19} />
      </button>
    </div>
  );
}

export function BottomNav({ active }: { active: string }) {
  return (
    <nav className="nw-bottom-nav" aria-label="Main navigation">
      {tabs.map(({ label, icon: Icon, live }) => (
        <div
          className={`nw-tab ${active === label ? 'nw-tab-active' : ''} ${live ? 'nw-tab-live' : ''}`}
          key={label}
        >
          <Icon size={20} strokeWidth={2.2} />
          <span>{label}</span>
        </div>
      ))}
    </nav>
  );
}

export function CurrentNavigation() {
  const current = [
    { label: 'Home', icon: Home, active: true },
    { label: 'Search', icon: Search },
    { label: 'Library', icon: Bookmark },
    { label: 'Downloads', icon: Download },
    { label: 'Settings', icon: UserRound },
  ];
  return (
    <div className="nw-current-nav">
      <nav className="nw-current-bar">
        {current.map(({ label, icon: Icon, active }) => (
          <div
            className={`nw-current-tab ${active ? 'nw-current-tab-active' : ''}`}
            key={label}
          >
            <Icon size={22} />
            <span>{label}</span>
          </div>
        ))}
      </nav>
    </div>
  );
}
