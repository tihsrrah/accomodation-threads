import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost } from '../core/post';

export const forms = new Hono();

forms.post('/create-thread', async (c) => {
  try {
    const body = await c.req.json<{ postTitle?: string }>();
    const title = body.postTitle?.trim() || '🏠 Accommodation & Flatmate Megathread — Post & Browse Here';
    const post = await createPost(title);

    try {
      await post.setSuggestedCommentSort('NEW');
    } catch (sortError) {
      console.error('Failed to set suggested sort to NEW:', sortError);
    }

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error('Error creating custom titled megathread:', error);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create megathread post',
      },
      400
    );
  }
});