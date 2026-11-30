import React from 'react';
import {
  ChevronDown,
  Clock3,
  Flame,
  Globe2,
  Grid2X2,
  Heart,
  Languages,
  ListFilter,
  Mic,
  Play,
  Radio,
  Search,
  SlidersHorizontal,
  Star,
  Tv,
} from 'lucide-react';
import { BottomNav, StatusBar } from './_shared/AppChrome';
import './_group.css';

const channels = [
  { name: ':24', meta: 'SK · News', sources: '1 source', quality: '1080p', mark: ':24', style: '' },
  { name: '¡OPA!', meta: 'CR · Entertainment', sources: '2 sources', quality: '720p', mark: '¡OPA!', style: 'op' },
  { name: '¡Viva Latino!', meta: 'UA · Music', sources: '1 source', quality: '1080p', mark: '¡Viva!', style: 'music' },
];

export function LiveTv() {
  return (
    <main className="nw-screen nw-tv-page">
      <StatusBar />
      <header className="nw-tv-heading">
        <div>
          <h1><Play size={25} fill="#ff1744" color="#ff1744" /> <span>Live <b style={{ color: '#ff1744' }}>TV</b></span></h1>
          <p>Watch your favorite channels anytime, anywhere!</p>
        </div>
        <div className="nw-tv-controls">
          <button className="nw-icon-button" aria-label="Search channels"><Search size={19} /></button>
          <button className="nw-icon-button" aria-label="Filter channels"><SlidersHorizontal size={19} /></button>
        </div>
      </header>

      <div className="nw-tv-search">
        <Search size={18} />
        <span>Search channels...</span>
        <span className="nw-mic"><Mic size={16} /></span>
      </div>

      <div className="nw-tv-tabs">
        <span className="nw-tv-chip nw-tv-chip-active"><Grid2X2 size={15} /> All</span>
        <span className="nw-tv-chip"><Star size={15} /> Favorites</span>
        <span className="nw-tv-chip"><Clock3 size={15} /> Recently watched</span>
      </div>

      <div className="nw-filter-row">
        <span className="nw-tv-chip nw-filter-chip"><Globe2 size={14} /> Country <ChevronDown size={13} /></span>
        <span className="nw-tv-chip nw-filter-chip"><Grid2X2 size={14} /> Category <ChevronDown size={13} /></span>
        <span className="nw-tv-chip nw-filter-chip"><Languages size={14} /> Language <ChevronDown size={13} /></span>
      </div>

      <section className="nw-tv-banner">
        <Tv className="nw-tv-banner-icon" size={42} />
        <div>
          <h2>Live <span style={{ color: '#ff3155' }}>TV</span></h2>
          <p>Public channels · Multiple sources</p>
        </div>
        <button>Browse <Play size={11} fill="currentColor" /></button>
      </section>

      <div className="nw-channel-head">
        <span><Radio className="nw-green" size={17} /> Public channels</span>
        <button className="nw-sort"><Flame size={14} color="#ff3155" /> Popular <ChevronDown size={12} /></button>
      </div>

      <section className="nw-channel-list">
        {channels.map((channel) => (
          <article className="nw-channel" key={channel.name}>
            <div className={`nw-channel-logo ${channel.style}`}>{channel.mark}</div>
            <div className="nw-channel-info">
              <strong>{channel.name}</strong>
              <p>{channel.meta}</p>
              <small><Tv size={11} /> {channel.sources} · {channel.quality}</small>
            </div>
            <Heart className="nw-heart" size={20} />
            <button className="nw-play" aria-label={`Play ${channel.name}`}><Play size={15} fill="white" /></button>
          </article>
        ))}
      </section>

      <p className="nw-legal">Only watch streams you are authorized to access. Availability depends on the broadcaster and your region.</p>
      <BottomNav active="Live TV" />
    </main>
  );
}
