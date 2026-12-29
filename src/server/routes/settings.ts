import { Hono } from 'hono';
import type { SettingsValidationRequest, SettingsValidationResponse } from '@devvit/web/shared';

export const settingsValidation = new Hono();

const checkMaxLength = (raw: unknown, max: number, label: string): SettingsValidationResponse => {
  if (raw === undefined || raw === null) {
    return { success: true };
  }
  if (typeof raw !== 'string') {
    return { success: false, error: `${label} must be text.` };
  }
  const count = [...raw.trim()].length;
  if (count > max) {
    return { success: false, error: `${label} max is ${max} chars (currently ${count}).` };
  }
  return { success: true };
};

settingsValidation.post('/validate-card-desc', async (c) => {
  const { value } = (await c.req.json()) as SettingsValidationRequest<string>;
  return c.json(checkMaxLength(value, 75, 'Card description'));
});

settingsValidation.post('/validate-card-details', async (c) => {
  const { value } = (await c.req.json()) as SettingsValidationRequest<string>;
  return c.json(checkMaxLength(value, 300, 'Extra details (Regular 320px only)'));
});

settingsValidation.post('/validate-seeking-label', async (c) => {
  const { value } = (await c.req.json()) as SettingsValidationRequest<string>;
  return c.json(checkMaxLength(value, 28, 'Seeking button label'));
});

settingsValidation.post('/validate-offering-label', async (c) => {
  const { value } = (await c.req.json()) as SettingsValidationRequest<string>;
  return c.json(checkMaxLength(value, 28, 'Offering button label'));
});

settingsValidation.post('/validate-card-tip', async (c) => {
  const { value } = (await c.req.json()) as SettingsValidationRequest<string>;
  return c.json(checkMaxLength(value, 45, 'Tip line'));
});