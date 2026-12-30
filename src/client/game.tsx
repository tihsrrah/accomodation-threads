import './index.css';

import { navigateTo } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import type React from 'react';
import { createRoot } from 'react-dom/client';
import type {
  ApiErrorResponse,
  ListingType,
  MegathreadConfigResponse,
  SubmitListingResponse,
} from '../shared/api';

const RENT_NOTE_MAX_LENGTH = 60;
const AMOUNT_REGEX = /^(?:\d+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)$/;

function parseAmountInput(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned || !AMOUNT_REGEX.test(cleaned)) return null;
  const amount = Number(cleaned.replace(/,/g, ''));
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

function formatAmountOnBlur(raw: string): string {
  const parsed = parseAmountInput(raw);
  return parsed === null ? raw : parsed.toLocaleString('en-IN');
}

export const App = () => {
  const [config, setConfig] = useState<MegathreadConfigResponse | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);

  const [listingType, setListingType] = useState<ListingType>(() => {
    try {
      const saved = sessionStorage.getItem('selectedListingType');
      if (saved === 'OFFERING' || saved === 'SEEKING') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'SEEKING';
  });

  const [selectedZones, setSelectedZones] = useState<string[]>([]);
  const [locality, setLocality] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [sharingType, setSharingType] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [rentNote, setRentNote] = useState('');
  const [moveIn, setMoveIn] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [details, setDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<SubmitListingResponse | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => res.json())
      .then((data: MegathreadConfigResponse) => {
        if (!active) return;
        setConfig(data);
        if (data.listingMode === 'seeking_only') setListingType('SEEKING');
        if (data.listingMode === 'offering_only') setListingType('OFFERING');
      })
      .catch(() => {
        if (active) setErrorMsg('Failed to load subreddit settings.');
      })
      .finally(() => {
        if (active) setLoadingConfig(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isOffering = listingType === 'OFFERING';
  const seekingLabel = config?.seekingButtonLabel || '🔍 Seeking Place/Flatmate';
  const offeringLabel = config?.offeringButtonLabel || '🔑 Offering Place/Flat';

  const toggleZone = (zone: string) => {
    if (isOffering) {
      setSelectedZones((prev) => (prev.includes(zone) ? [] : [zone]));
    } else {
      setSelectedZones((prev) =>
        prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
      );
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isOffering) {
      if (!locality.trim() || !monthlyRent.trim() || !moveIn.trim() || !details.trim()) {
        setErrorMsg('Please fill in Locality, Monthly Rent, Available From, and Details.');
        return;
      }
      if (parseAmountInput(monthlyRent) === null) {
        setErrorMsg(
          "Monthly Rent: enter a valid whole amount using digits only (e.g., 12000 or 12,000). Avoid 'k', decimals, ₹, or text."
        );
        return;
      }
    } else {
      if (!locality.trim() || !maxBudget.trim() || !moveIn.trim() || !details.trim()) {
        setErrorMsg('Please fill in Locality, Max Budget, Target Move-in Date, and Details.');
        return;
      }
      const parsedMax = parseAmountInput(maxBudget);
      if (parsedMax === null) {
        setErrorMsg(
          "Max Budget: enter a valid whole amount using digits only (e.g., 15000 or 15,000). Avoid 'k', decimals, ₹, or text."
        );
        return;
      }
      if (minBudget.trim()) {
        const parsedMin = parseAmountInput(minBudget);
        if (parsedMin === null) {
          setErrorMsg(
            "Min Budget: enter a valid whole amount using digits only (e.g., 10000 or 10,000). Avoid 'k', decimals, ₹, or text."
          );
          return;
        }
        if (parsedMin > parsedMax) {
          setErrorMsg('Min Budget cannot be greater than Max Budget.');
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/submit-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingType,
          zones: selectedZones,
          locality: locality.trim(),
          propertyType: propertyType.trim(),
          sharingType: sharingType.trim(),
          ...(isOffering
            ? { monthlyRent: monthlyRent.trim() }
            : {
                maxBudget: maxBudget.trim(),
                minBudget: minBudget.trim(),
              }),
          rentNote: rentNote.trim(),
          moveIn: moveIn.trim(),
          tags: selectedTags,
          details: details.trim(),
        }),
      });

      const data = (await res.json()) as SubmitListingResponse | ApiErrorResponse;
      if (!res.ok || data.status === 'error') {
        setErrorMsg(data.status === 'error' ? data.message : 'Failed to post listing.');
      } else {
        setSubmittedResult(data);
      }
    } catch {
      setErrorMsg('Network error while posting listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingConfig) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white dark:bg-zinc-900 text-gray-600 dark:text-zinc-300 text-sm">
        Loading form...
      </div>
    );
  }

  if (config?.username === 'anonymous') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-white dark:bg-zinc-900 text-center gap-2">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Login Required</h2>
        <p className="text-sm text-gray-600 dark:text-zinc-400">
          Please log in to Reddit to submit an accommodation listing under your account.
        </p>
      </div>
    );
  }

  if (submittedResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-white dark:bg-zinc-900 text-center gap-4">
        <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-2xl">
          ✅
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Listing Posted!</h2>
        <p className="text-sm text-gray-600 dark:text-zinc-400 max-w-sm">
          Your formatted listing is now live in the comments under{' '}
          <strong>u/{config?.username}</strong>. Remember to edit your comment to{' '}
          <code>[FILLED]</code> once you find a match!
        </p>
        {submittedResult.permalink && (
          <button
            onClick={() => navigateTo(`https://www.reddit.com${submittedResult.permalink}`)}
            className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold cursor-pointer"
          >
            View My Comment
          </button>
        )}
      </div>
    );
  }

  const canSwitchMode = !config || config.listingMode === 'both';

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 px-4 py-5">
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-lg font-bold">{isOffering ? offeringLabel : seekingLabel}</h1>

          {canSwitchMode && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-gray-100 dark:bg-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setListingType('SEEKING');
                  setErrorMsg(null);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer truncate ${
                  !isOffering
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-zinc-400 hover:text-gray-900'
                }`}
              >
                {seekingLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setListingType('OFFERING');
                  setSelectedZones((prev) => prev.slice(0, 1));
                  setErrorMsg(null);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer truncate ${
                  isOffering
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-zinc-400 hover:text-gray-900'
                }`}
              >
                {offeringLabel}
              </button>
            </div>
          )}
        </div>

        {config && config.zones.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
              {isOffering ? 'Zone / Area (Select 1)' : 'Preferred Zones (Select all that work)'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {config.zones.map((zone) => {
                const active = selectedZones.includes(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => toggleZone(zone)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-orange-600 border-orange-600 text-white'
                        : 'bg-gray-50 dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-zinc-300'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
            Exact Locality / Landmark / Transit *
          </label>
          <input
            type="text"
            required
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder={
              isOffering
                ? 'e.g., Street, landmark, or nearest station'
                : 'e.g., Area, landmark, or nearest station'
            }
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
              Property / Accommodation Type
            </label>
            <input
              type="text"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              placeholder="e.g., Flat / Apartment, House / Floor, PG, Hostel, 1RK"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
              Sharing / Room Setup
            </label>
            <input
              type="text"
              value={sharingType}
              onChange={(e) => setSharingType(e.target.value)}
              placeholder="e.g., Private Room, Shared Room, Entire Place"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
            {isOffering ? 'Monthly Rent *' : 'Monthly Budget *'}
          </label>

          {isOffering ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                required
                aria-label="Monthly rent"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                onBlur={() => setMonthlyRent((v) => formatAmountOnBlur(v))}
                placeholder="e.g. 12,000"
                className="w-full sm:flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
              />
              <div className="flex items-center gap-1.5 min-w-0 sm:flex-[1.5]">
                <span
                  aria-hidden="true"
                  className="text-gray-400 dark:text-zinc-500 font-semibold shrink-0 select-none"
                >
                  +
                </span>
                <input
                  type="text"
                  maxLength={RENT_NOTE_MAX_LENGTH}
                  aria-label="Optional rent note"
                  value={rentNote}
                  onChange={(e) => setRentNote(e.target.value)}
                  placeholder="Optional note: deposit, other charges"
                  className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0 sm:flex-[1.9]">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Minimum budget"
                  value={minBudget}
                  onChange={(e) => setMinBudget(e.target.value)}
                  onBlur={() => setMinBudget((v) => formatAmountOnBlur(v))}
                  placeholder="Min (default: Up to)"
                  className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
                />
                <span
                  aria-hidden="true"
                  className="text-gray-400 dark:text-zinc-500 font-semibold shrink-0 select-none"
                >
                  -
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  aria-label="Maximum budget"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  onBlur={() => setMaxBudget((v) => formatAmountOnBlur(v))}
                  placeholder="Max (e.g. 10,000)"
                  className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex items-center gap-1.5 min-w-0 sm:flex-[1.7]">
                <span
                  aria-hidden="true"
                  className="text-gray-400 dark:text-zinc-500 font-semibold shrink-0 select-none"
                >
                  +
                </span>
                <input
                  type="text"
                  maxLength={RENT_NOTE_MAX_LENGTH}
                  aria-label="Optional rent note"
                  value={rentNote}
                  onChange={(e) => setRentNote(e.target.value)}
                  placeholder="Optional note: deposit, other charges"
                  className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
            {isOffering ? 'Available From *' : 'Target Move-in Date *'}
          </label>
          <input
            type="text"
            required
            value={moveIn}
            onChange={(e) => setMoveIn(e.target.value)}
            placeholder="e.g., Immediate / 1st Jan"
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>

        {config && config.enabledTags.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
              {isOffering ? 'Policies / Friendly For' : 'Preferences / Policies'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {config.enabledTags.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-white dark:text-zinc-900'
                        : 'bg-gray-50 dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-zinc-300'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-zinc-400">
            Details, Amenities &amp; Contact *
          </label>
          <textarea
            required
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={
              isOffering
                ? 'Include furnished status, amenities (AC, Wi-Fi, attached washroom, kitchen, parking, power backup), brokerage/utilities split, house rules (e.g., quiet hours, guest policy), and how to reach you (Reddit Chat/DM). Please keep listings inclusive and free of discriminatory criteria.'
                : 'Share a bit about yourself, your preferred living setup (e.g., move-in ready, replacement flatmate, quiet hours, utilities split), must-have amenities, and how to reach you (Reddit Chat/DM). Please keep requests respectful and free of discriminatory criteria.'
            }
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <p className="text-[11px] text-gray-500 dark:text-zinc-400">
            By clicking Post Listing, you authorize this app to publish the formatted comment above
            directly from <strong>u/{config?.username}</strong>.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Posting to Thread...' : 'Post Listing Under My Account'}
          </button>
        </div>
      </form>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);