import React from 'react';
import { ArrowRight, CirclePlay, Play, Search } from 'lucide-react';
import { BottomNav, HomeHeader, StatusBar } from './_shared/AppChrome';
import './_group.css';

export function Home() {
  return (
    <main className="nw-screen">
      <StatusBar />
      <HomeHeader />
      <section className="nw-hero">
        <span className="nw-featured"><CirclePlay size={13} /> FEATURED</span>
        <h1>New worlds.<br />One screen.</h1>
        <p>Movies, series and anime from the providers you already use.</p>
        <div className="nw-pill-row">
          <span className="nw-pill">Action</span>
          <span className="nw-pill">Adventure</span>
          <span className="nw-pill">Drama</span>
        </div>
        <button className="nw-cta">
          <Play size={16} fill="currentColor" /> Watch now <ArrowRight size={15} />
        </button>
      </section>
      <section className="nw-section">
        <div className="nw-section-title"><span>Continue watching</span><small>View all</small></div>
        <div className="nw-poster-row">
          <div className="nw-poster">The Last Horizon</div>
          <div className="nw-poster">City of Shadows</div>
          <div className="nw-poster">Beyond the Stars</div>
        </div>
      </section>
      <section className="nw-section">
        <div className="nw-section-title"><span>Popular now</span><small>Updated today</small></div>
        <div className="nw-poster-row">
          <div className="nw-poster">Redline</div>
          <div className="nw-poster">Blue Hour</div>
          <div className="nw-poster">Night Shift</div>
        </div>
      </section>
      <BottomNav active="Home" />
    </main>
  );
}
