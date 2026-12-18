import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  return c.json<UiResponse>(
    {
      showForm: {
        name: 'createThreadForm',
        form: {
          title: 'Create Accommodation Megathread',
          acceptLabel: 'Post Megathread',
          fields: [
            {
              name: 'postTitle',
              label: 'Megathread Post Title',
              type: 'string',
              required: true,
              defaultValue: '🏠 Accommodation & Flatmate Megathread — Post & Browse Here',
            },
          ],
        },
      },
    },
    200
  );
});