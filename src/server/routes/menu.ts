import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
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
            {
              name: 'postSize',
              label: 'Card Size',
              helpText: 'You can resize this post anytime later from the post (⋯) mod menu.',
              type: 'select',
              required: true,
              options: [
                { label: 'Regular (320px) — Shows extra details text', value: 'regular' },
                { label: 'Narrow (140px) — Compact card', value: 'narrow' },
              ],
              defaultValue: ['regular'],
            },
          ],
        },
      },
    },
    200
  );
});

const handleResize = async (heightPixels: 140 | 320, label: string) => {
  const postId = context.postId;
  if (!postId) {
    return { showToast: 'Could not find post ID.' } satisfies UiResponse;
  }

  try {
    const post = await reddit.getPostById(postId);
    console.log('Before:', await reddit.getPostStyles(postId));

    await post.setCustomPostStyles({ heightPixels });

    console.log('After:', await reddit.getPostStyles(postId));

    return {
      showToast: `Resized to ${label} (${heightPixels}px) — refresh the post to check.`,
    } satisfies UiResponse;
  } catch (err) {
    console.error(`Failed to resize post to ${label}:`, err);
    return {
      showToast: 'Resize failed — check playtest terminal.',
    } satisfies UiResponse;
  }
};

menu.post('/resize-regular', async (c) => {
  return c.json<UiResponse>(await handleResize(320, 'Regular'), 200);
});

menu.post('/resize-narrow', async (c) => {
  return c.json<UiResponse>(await handleResize(140, 'Narrow'), 200);
});