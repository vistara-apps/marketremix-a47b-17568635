import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route GET /api/users/[userId]
 * @description Get a user by ID
 * @param {string} userId - User ID
 * @returns {object} User data
 */
export async function GET(request, { params }) {
  const userId = params.userId;
  
  try {
    const user = await redis.hgetall(`user:${userId}`);
    if (!user) return new Response('User not found', { status: 404 });
    
    // Parse JSON fields
    if (user.paymentHistory) {
      user.paymentHistory = JSON.parse(user.paymentHistory);
    }
    
    return Response.json({ userId, ...user });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route DELETE /api/users/[userId]
 * @description Delete a user
 * @param {string} userId - User ID
 * @returns {object} Success message
 */
export async function DELETE(request, { params }) {
  const userId = params.userId;
  
  try {
    // Get user data to remove indexes
    const user = await redis.hgetall(`user:${userId}`);
    if (!user) return new Response('User not found', { status: 404 });
    
    // Remove user from indexes
    if (user.farcasterId) {
      await redis.del(`farcaster:${user.farcasterId}`);
    }
    
    // Get user's projects to delete them
    const projectIds = await redis.smembers(`user:${userId}:projects`);
    
    // Delete each project
    for (const projectId of projectIds) {
      await redis.del(`project:${projectId}`);
    }
    
    // Delete user's project set
    await redis.del(`user:${userId}:projects`);
    
    // Remove user from users set
    await redis.srem('users', userId);
    
    // Delete user
    await redis.del(`user:${userId}`);
    
    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

