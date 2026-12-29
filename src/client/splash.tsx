import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import type React from 'react';
import { createRoot } from 'react-dom/client';
import type { ListingType, MegathreadConfigResponse } from '../shared/api';

const DEFAULT_CONFIG: Omit<MegathreadConfigResponse, 'type' | 'postId' | 'username'> = {
  listingMode: 'both',
  zones: [],
  enabledTags: [],
  cardDescription: 'Post a formatted comment listing. Edit to mark [FILLED].',
  cardDetails:
    'Listings publish directly under your account. Replies are open for discussion, and DMs go straight to you.',
  seekingButtonLabel: '🔍 Seeking Place/Flatmate',
  offeringButtonLabel: '🔑 Offering Place/Flat',
  cardFooterTip: 'Browse listings through the search option',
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
    <div className="flex flex-col justify-center items-center h-screen overflow-hidden px-3 py-1.5 sm:px-4 bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100">
      <div className="max-w-xl w-full flex flex-col items-center text-center gap-2">
        <p className="text-xs sm:text-sm text-gray-700 dark:text-zinc-200 leading-snug [@media(max-height:220px)]:line-clamp-3">
          {config.cardDescription}
        </p>

        <p className="[@media(max-height:220px)]:hidden text-xs sm:text-sm text-gray-500 dark:text-zinc-400 leading-snug line-clamp-6">
          {config.cardDetails}
        </p>

        {loading ? (
          <div className="h-[40px] flex items-center text-xs sm:text-sm text-gray-500">
            Loading options...
          </div>
        ) : (
          <div
            className={`grid gap-2 sm:gap-3 w-full mt-0.5 ${
              showSeeking && showOffering ? 'grid-cols-2' : 'grid-cols-1 max-w-xs'
            }`}
          >
            {showSeeking && (
              <button
                onClick={(e) => openForm(e, 'SEEKING')}
                className="flex items-center justify-center min-h-[40px] py-2 px-2.5 sm:px-4 rounded-xl font-semibold text-xs sm:text-sm leading-tight bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors cursor-pointer"
              >
                <span className="[@media(max-height:220px)]:line-clamp-2">
                  {config.seekingButtonLabel}
                </span>
              </button>
            )}
            {showOffering && (
              <button
                onClick={(e) => openForm(e, 'OFFERING')}
                className="flex items-center justify-center min-h-[40px] py-2 px-2.5 sm:px-4 rounded-xl font-semibold text-xs sm:text-sm leading-tight bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors cursor-pointer"
              >
                <span className="[@media(max-height:220px)]:line-clamp-2">
                  {config.offeringButtonLabel}
                </span>
              </button>
            )}
          </div>
        )}

        <p className="text-[11px] sm:text-xs text-gray-400 dark:text-zinc-500 leading-tight [@media(max-height:220px)]:line-clamp-2">
          {config.cardFooterTip}
        </p>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);