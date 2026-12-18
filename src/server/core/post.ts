import { reddit, redis } from '@devvit/web/server';

export const createPost = async (customTitle?: string) => {
  const post = await reddit.submitCustomPost({
    title: customTitle || '🏠 Accommodation & Flatmate Megathread — Post & Browse Here',
  });

  // Track active megathread IDs in Redis so comment guardrails only apply to megathreads
  await redis.set(`megathread:${post.id}`, 'active');

  return post;
};