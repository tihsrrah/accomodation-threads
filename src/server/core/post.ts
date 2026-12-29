import { reddit, redis } from '@devvit/web/server';

export const createPost = async (customTitle?: string, heightPixels: 140 | 320 = 320) => {
  const post = await reddit.submitCustomPost({
    title: customTitle || '🏠 Accommodation & Flatmate Megathread — Post & Browse Here',
  });

  await post.setCustomPostStyles({
    heightPixels,
  });

  // Track active megathread IDs in Redis so comment guardrails only apply to megathreads
  await redis.set(`megathread:${post.id}`, 'active');

  return post;
};