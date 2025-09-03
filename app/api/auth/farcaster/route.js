import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route POST /api/auth/farcaster
 * @description Authenticate a user with Farcaster
 * @body {object} Farcaster authentication data
 * @returns {object} User data
 */
export async function POST(request) {
  const body = await request.json();
  const { message, signature } = body;
  
  if (!message || !signature) {
    return new Response('Missing required fields', { status: 400 });
  }
  
  try {
    // In a real app, verify the signature against the Farcaster API
    // For demo purposes, we'll assume it's valid and extract the FID
    
    // Simplified verification (replace with actual verification in production)
    const isValid = true; // Placeholder for actual verification
    const farcasterId = message.fid || '123456'; // Placeholder for actual FID
    
    if (!isValid) {
      return new Response('Invalid signature', { status: 401 });
    }
    
    // Check if user exists
    const existingUserId = await redis.get(`farcaster:${farcasterId}`);
    
    if (existingUserId) {
      // User exists, get user data
      const user = await redis.hgetall(`user:${existingUserId}`);
      
      // Parse JSON fields
      if (user.paymentHistory) {
        user.paymentHistory = JSON.parse(user.paymentHistory);
      }
      
      return Response.json({ 
        userId: existingUserId, 
        ...user, 
        isNewUser: false 
      });
    } else {
      // Create new user
      const userId = `user_${Date.now()}`;
      
      await redis.hmset(`user:${userId}`, {
        farcasterId,
        email: '',
        paymentHistory: JSON.stringify([]),
        createdAt: new Date().toISOString(),
      });
      
      // Create indexes
      await redis.set(`farcaster:${farcasterId}`, userId);
      await redis.sadd('users', userId);
      
      return Response.json({ 
        userId, 
        farcasterId, 
        email: '', 
        paymentHistory: [], 
        createdAt: new Date().toISOString(),
        isNewUser: true 
      });
    }
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

