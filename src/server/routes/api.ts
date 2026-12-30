import { Hono } from 'hono';
import { context, reddit, settings } from '@devvit/web/server';
import {
  ALLOWED_TAGS,
  type ApiErrorResponse,
  type ListingModeSetting,
  type MegathreadConfigResponse,
  type SubmitListingRequest,
  type SubmitListingResponse,
} from '../../shared/api';

export const api = new Hono();

export const FORM_SIGNATURE = 'Posted via Accommodation Form';
const RENT_NOTE_MAX_LENGTH = 60;
const AMOUNT_REGEX = /^(?:\d+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)$/;

function parseCommaList(raw: unknown): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function getStringSetting(raw: unknown, fallback: string): string {
  return typeof raw === 'string' && raw.trim() ? raw.trim() : fallback;
}

function getEnabledTags(raw: unknown): string[] {
  const allowedSet = new Set<string>(ALLOWED_TAGS);
  if (Array.isArray(raw)) {
    return raw.filter((t): t is string => typeof t === 'string' && allowedSet.has(t));
  }
  return [...ALLOWED_TAGS];
}

function isRentRange(raw: string): boolean {
  return /\d[\d,]*\s*k?\s*[-–—]\s*\d|\bto\b/i.test(raw.trim());
}

export function parseRentAmount(raw: string): number | null {
  const cleaned = raw.trim();
  if (!cleaned || !AMOUNT_REGEX.test(cleaned)) return null;

  const amount = Number(cleaned.replace(/,/g, ''));
  if (!Number.isSafeInteger(amount) || amount <= 0) return null;

  return amount;
}

function validateRentField(
  raw: string,
  fieldLabel: string,
  allowRangeHint: boolean
): { value?: number; error?: string } {
  if (isRentRange(raw)) {
    return {
      error: allowRangeHint
        ? `${fieldLabel}: please enter a single amount instead of a range (use Min and Max Budget for a range).`
        : `${fieldLabel}: please enter a single amount instead of a range (e.g., 12,000).`,
    };
  }
  const parsed = parseRentAmount(raw);
  if (parsed === null) {
    return {
      error: `${fieldLabel}: enter a valid whole amount using digits only (e.g., 10000, 10,000, or 1,20,000). Avoid 'k', decimals, ₹, or text.`,
    };
  }
  return { value: parsed };
}

function sanitizeRentNote(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

api.get('/config', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ApiErrorResponse>({ status: 'error', message: 'Missing postId' }, 400);
  }

  try {
    const [
      username,
      rawMode,
      rawZones,
      rawEnabledTags,
      rawDesc,
      rawDetails,
      rawSeekingLabel,
      rawOfferingLabel,
      rawFooterTip,
    ] = await Promise.all([
      reddit.getCurrentUsername(),
      settings.get<string | string[]>('listingMode'),
      settings.get<string>('zones'),
      settings.get<string[]>('enabledTags'),
      settings.get<string>('cardDescription'),
      settings.get<string>('cardDetails'),
      settings.get<string>('seekingButtonLabel'),
      settings.get<string>('offeringButtonLabel'),
      settings.get<string>('cardFooterTip'),
    ]);

    const resolvedMode = Array.isArray(rawMode) ? rawMode[0] : rawMode;
    const listingMode: ListingModeSetting =
      resolvedMode === 'seeking_only' || resolvedMode === 'offering_only'
        ? resolvedMode
        : 'both';

    return c.json<MegathreadConfigResponse>({
      type: 'config',
      postId,
      username: username ?? 'anonymous',
      listingMode,
      zones: parseCommaList(rawZones),
      enabledTags: getEnabledTags(rawEnabledTags),
      cardDescription: getStringSetting(
        rawDesc,
        'Post a formatted comment listing. Edit to mark [FILLED].'
      ),
      cardDetails: getStringSetting(
        rawDetails,
        'Listings publish directly under your account. Replies are open for discussion, and DMs go straight to you.'
      ),
      seekingButtonLabel: getStringSetting(rawSeekingLabel, '🔍 Seeking Place/Flatmate'),
      offeringButtonLabel: getStringSetting(rawOfferingLabel, '🔑 Offering Place/Flat'),
      cardFooterTip: getStringSetting(rawFooterTip, 'Browse listings through the search option'),
    });
  } catch (error) {
    console.error('Error loading megathread config:', error);
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'Failed to load megathread settings' },
      500
    );
  }
});

api.post('/submit-listing', async (c) => {
  const { postId, userId } = context;
  if (!postId || !userId) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: 'You must be logged in to submit a listing.' },
      401
    );
  }

  try {
    const body = await c.req.json<SubmitListingRequest>();

    if (!body.locality?.trim() || !body.moveIn?.trim() || !body.details?.trim()) {
      return c.json<ApiErrorResponse>(
        { status: 'error', message: 'Please fill in all required fields.' },
        400
      );
    }

    const isOffering = body.listingType === 'OFFERING';

    const rentNote = sanitizeRentNote(body.rentNote);
    const rentNoteCount = [...rentNote].length;
    if (rentNoteCount > RENT_NOTE_MAX_LENGTH) {
      return c.json<ApiErrorResponse>(
        {
          status: 'error',
          message: `Rent note max is ${RENT_NOTE_MAX_LENGTH} characters (currently ${rentNoteCount}).`,
        },
        400
      );
    }
    const noteSuffix = rentNote ? ` (${rentNote})` : '';

    let rentOrBudgetLine: string;

    if (isOffering) {
      const rawRent = typeof body.monthlyRent === 'string' ? body.monthlyRent.trim() : '';
      if (!rawRent) {
        return c.json<ApiErrorResponse>(
          { status: 'error', message: 'Please enter a Monthly Rent amount.' },
          400
        );
      }
      const rentCheck = validateRentField(rawRent, 'Monthly Rent', false);
      if (rentCheck.error !== undefined || rentCheck.value === undefined) {
        return c.json<ApiErrorResponse>(
          { status: 'error', message: rentCheck.error ?? 'Invalid Monthly Rent amount.' },
          400
        );
      }
      rentOrBudgetLine = `* **Rent:** ${formatINR(rentCheck.value)}/mo${noteSuffix}`;
    } else {
      const rawMax = typeof body.maxBudget === 'string' ? body.maxBudget.trim() : '';
      const rawMin = typeof body.minBudget === 'string' ? body.minBudget.trim() : '';
      if (!rawMax) {
        return c.json<ApiErrorResponse>(
          { status: 'error', message: 'Please enter a Max Budget amount.' },
          400
        );
      }
      const maxCheck = validateRentField(rawMax, 'Max Budget', true);
      if (maxCheck.error !== undefined || maxCheck.value === undefined) {
        return c.json<ApiErrorResponse>(
          { status: 'error', message: maxCheck.error ?? 'Invalid Max Budget amount.' },
          400
        );
      }
      const maxVal = maxCheck.value;

      if (rawMin) {
        const minCheck = validateRentField(rawMin, 'Min Budget', true);
        if (minCheck.error !== undefined || minCheck.value === undefined) {
          return c.json<ApiErrorResponse>(
            { status: 'error', message: minCheck.error ?? 'Invalid Min Budget amount.' },
            400
          );
        }
        const minVal = minCheck.value;
        if (minVal > maxVal) {
          return c.json<ApiErrorResponse>(
            {
              status: 'error',
              message: 'Min Budget cannot be greater than Max Budget.',
            },
            400
          );
        }
        rentOrBudgetLine =
          minVal === maxVal
            ? `* **Budget:** ${formatINR(maxVal)}/mo${noteSuffix}`
            : `* **Budget:** ${formatINR(minVal)} - ${formatINR(maxVal)}/mo${noteSuffix}`;
      } else {
        rentOrBudgetLine = `* **Budget:** Up to ${formatINR(maxVal)}/mo${noteSuffix}`;
      }
    }

    const rawEnabledTags = await settings.get<string[]>('enabledTags');
    const enabledSet = new Set(getEnabledTags(rawEnabledTags));

    const validTags = Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === 'string' && enabledSet.has(t))
      : [];

    const badge = isOffering ? '🟢 [OFFERING]' : '🔵 [SEEKING]';
    const zoneBadges =
      body.zones && body.zones.length > 0
        ? body.zones.map((z) => `[${z}]`).join(' ') + ' | '
        : '';

    const propertyLine = body.propertyType?.trim()
      ? `* **Property / Accommodation Type:** ${body.propertyType.trim()}`
      : null;

    const sharingLine = body.sharingType?.trim()
      ? `* **Sharing / Room Setup:** ${body.sharingType.trim()}`
      : null;

    const tagLine =
      validTags.length > 0
        ? `* **${isOffering ? 'Policies / Friendly For' : 'Preferences / Policies'}:** ${validTags.map((t) => `\`[${t}]\``).join(' ')}`
        : null;

    const lines = [
      `### ${badge} — ${zoneBadges}${body.locality.trim()}`,
      ``,
      `* **Status:** 🟢 Open *(OP: Edit this line to \`[FILLED]\` once done)*`,
      ...(propertyLine ? [propertyLine] : []),
      ...(sharingLine ? [sharingLine] : []),
      rentOrBudgetLine,
      `* **${isOffering ? 'Available From' : 'Move-in'}:** ${body.moveIn.trim()}`,
      ...(tagLine ? [tagLine] : []),
      ``,
      `**Details & Contact:**`,
      `${body.details.trim()}`,
      ``,
      `---`,
      `*^( ${FORM_SIGNATURE} • Reply below or DM OP to connect )*`,
    ];

    const comment = await reddit.submitComment({
      id: postId,
      text: lines.join('\n'),
      runAs: 'USER',
    });

    return c.json<SubmitListingResponse>({
      status: 'success',
      commentId: comment.id,
      permalink: comment.permalink,
    });
  } catch (error) {
    console.error('Error submitting listing:', error);
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: 'Could not post listing. Please allow comment permission when prompted and try again.',
      },
      500
    );
  }
});