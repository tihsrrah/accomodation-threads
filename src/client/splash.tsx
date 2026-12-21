import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import type React from 'react';
import { createRoot } from 'react-dom/client';
import type { ListingType, MegathreadConfigResponse } from '../shared/api';

const DEFAULT_CONFIG: Omit<MegathreadConfigResponse, 'type' | 'postId' | 'username'> = {
  listingMode: 'both',
  zones: [],
  enabledTags: [],
  cardBadge: '🏠 Structured Megathread',
  cardTitle: 'Accommodation & Flatmate Finder',
  cardDescription:
    'Post a standardized listing below. It will publish directly in the comments under your account. Edit your comment anytime to mark it [FILLED].',
  seekingButtonLabel: "🔍 I'm Seeking a Place / Flatmate",
  offeringButtonLabel: "🔑 I'm Offering a Room / Flat",
  cardFooterTip:
    'Tip: Sort comments by New to browse latest listings • Replies are open for discussion',
};

export const Splash = () => {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => res.json())
      .then((data: MegathreadConfigResponse) => {
        if (active && data.type === 'config') {
          setConfig(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openForm = (e: React.MouseEvent<HTMLButtonElement>, type: ListingType) => {
    try {
      sessionStorage.setItem('selectedListingType', type);
    } catch {
      // Ignore storage errors in restricted webviews
    }
    requestExpandedMode(e.nativeEvent, 'form');
  };

  const showSeeking = config.listingMode === 'both' || config.listingMode === 'seeking_only';
  const showOffering = config.listingMode === 'both' || config.listingMode === 'offering_only';

  return (
    <div className="flex flex-col justify-center items-center min-h-screen px-4 py-6 bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100">
      <div className="max-w-md w-full flex flex-col items-center text-center gap-3">
        {config.cardBadge && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
            {config.cardBadge}
          </div>
        )}

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{config.cardTitle}</h1>

        <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed">
          {config.cardDescription}{' '}
          {context.username && (
            <span className="font-medium text-gray-800 dark:text-zinc-200">
              (Posting as u/{context.username})
            </span>
          )}
        </p>

        {loading ? (
          <div className="h-11 flex items-center text-sm text-gray-500">Loading options...</div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3 w-full mt-2">
            {showSeeking && (
              <button
                onClick={(e) => openForm(e, 'SEEKING')}
                className="flex-1 py-2.5 px-4 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors cursor-pointer"
              >
                {config.seekingButtonLabel}
              </button>
            )}
            {showOffering && (
              <button
                onClick={(e) => openForm(e, 'OFFERING')}
                className="flex-1 py-2.5 px-4 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors cursor-pointer"
              >
                {config.offeringButtonLabel}
              </button>
            )}
          </div>
        )}

        {config.cardFooterTip && (
          <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1">{config.cardFooterTip}</p>
        )}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);