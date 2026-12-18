import { Hono } from 'hono';
import type { OnAppInstallRequest, OnCommentCreateRequest, TriggerResponse } from '@devvit/web/shared';
import { context, reddit, redis, settings } from '@devvit/web/server';
import { createPost } from '../core/post';
import { FORM_SIGNATURE } from './api';

export const triggers = new Hono();

triggers.post('/on-app-install', async (c) => {
  try {
    const post = await createPost();
    const input = await c.req.json<OnAppInstallRequest>();

    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `Megathread created in ${context.subredditName} (${post.id}, trigger: ${input.type})`,
      },
      200
    );
  } catch (error) {
    console.error(`Error on app install: ${error}`);
    return c.json<TriggerResponse>({ status: 'error', message: 'Failed to create post' }, 400);
  }
});

triggers.post('/on-comment-create', async (c) => {
  try {
    const event = await c.req.json<OnCommentCreateRequest>();
    const comment = event.comment;
    if (!comment) {
      return c.json<TriggerResponse>({ status: 'success', message: 'No comment payload' }, 200);
    }

    // Only enforce on top-level comments (parentId starts with t3_ for posts, t1_ for replies)
    if (!comment.parentId?.startsWith('t3_')) {
      return c.json<TriggerResponse>({ status: 'success', message: 'Nested reply allowed' }, 200);
    }

    // Check if this post is one of our accommodation megathreads
    const isMegathread = await redis.get(`megathread:${comment.parentId}`);
    if (!isMegathread) {
      return c.json<TriggerResponse>({ status: 'success', message: 'Not a megathread post' }, 200);
    }

    // Check if the subreddit has enforceFormOnly turned on
    const enforceFormOnly = await settings.get<boolean>('enforceFormOnly');
    if (enforceFormOnly === false) {
      return c.json<TriggerResponse>({ status: 'success', message: 'Enforcement disabled' }, 200);
    }

    // Check if the comment came from our interactive form
    if (comment.body && comment.body.includes(FORM_SIGNATURE)) {
      return c.json<TriggerResponse>({ status: 'success', message: 'Valid form listing' }, 200);
    }

    // Remove unformatted top-level comment
    const commentId = comment.id.startsWith('t1_') ? comment.id : `t1_${comment.id}`;
    const redditComment = await reddit.getCommentById(commentId as `t1_${string}`);
    await redditComment.remove();

    return c.json<TriggerResponse>(
      { status: 'success', message: `Removed non-form top-level comment ${comment.id}` },
      200
    );
  } catch (error) {
    console.error('Error in on-comment-create trigger:', error);
    return c.json<TriggerResponse>({ status: 'error', message: 'Trigger error' }, 500);
  }
});