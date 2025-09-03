import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route GET /api/users
 * @description Get all users or search users by farcasterId
 * @query {string} farcasterId - Optional Farcaster ID to search for
 * @returns {object} User data
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const farcasterId = searchParams.get('farcasterId');

  try {
    if (farcasterId) {
      // Search for user by farcasterId
      const userId = await redis.get(`farcaster:${farcasterId}`);
      if (!userId) return new Response('User not found', { status: 404 });
      
      const user = await redis.hgetall(`user:${userId}`);
      if (!user) return new Response('User not found', { status: 404 });
      
      return Response.json({ userId, ...user });
    } else {
      // Get all users (with pagination in a real app)
      const userIds = await redis.smembers('users');
      const users = await Promise.all(
        userIds.map(async (userId) => {
          const user = await redis.hgetall(`user:${userId}`);
          return { userId, ...user };
        })
      );
      return Response.json(users);
    }
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route POST /api/users
 * @description Create a new user
 * @body {object} User data
 * @returns {object} Created user data
 */
export async function POST(request) {
  const body = await request.json();
  const { farcasterId, email } = body;

  if (!farcasterId) return new Response('Missing farcasterId', { status: 400 });

  try {
    // Check if user with this farcasterId already exists
    const existingUserId = await redis.get(`farcaster:${farcasterId}`);
    if (existingUserId) {
      return Response.json({ userId: existingUserId, exists: true });
    }

    // Create new user
    const userId = `user_${Date.now()}`;
    await redis.hmset(`user:${userId}`, {
      farcasterId,
      email: email || '',
      paymentHistory: JSON.stringify([]),
      createdAt: new Date().toISOString(),
    });
    
    // Create indexes
    await redis.set(`farcaster:${farcasterId}`, userId);
    await redis.sadd('users', userId);
    
    return Response.json({ userId, farcasterId, email: email || '' });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route PATCH /api/users
 * @description Update user data
 * @body {object} User data to update
 * @returns {object} Updated user data
 */
export async function PATCH(request) {
  const body = await request.json();
  const { userId, updates } = body;

  if (!userId || !updates) return new Response('Missing fields', { status: 400 });

  try {
    // Prepare updates
    const flatUpdates = {};
    for (const [key, value] of Object.entries(updates)) {
      flatUpdates[key] = typeof value === 'object' ? JSON.stringify(value) : value;
    }
    
    // Update user
    await redis.hmset(`user:${userId}`, flatUpdates);
    
    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

