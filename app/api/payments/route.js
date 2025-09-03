import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route POST /api/payments
 * @description Record a payment transaction
 * @body {object} Payment data
 * @returns {object} Payment receipt
 */
export async function POST(request) {
  const body = await request.json();
  const { userId, amount, itemType, itemId, transactionHash } = body;
  
  if (!userId || !amount || !itemType || !transactionHash) {
    return new Response('Missing required fields', { status: 400 });
  }
  
  try {
    // Verify transaction on-chain (simplified for demo)
    // In a real app, you would verify the transaction on the blockchain
    const isVerified = true; // Placeholder for actual verification
    
    if (!isVerified) {
      return new Response('Transaction verification failed', { status: 400 });
    }
    
    // Create payment record
    const paymentId = `payment_${Date.now()}`;
    const payment = {
      userId,
      amount,
      itemType,
      itemId: itemId || null,
      transactionHash,
      timestamp: new Date().toISOString(),
    };
    
    // Store payment
    await redis.hmset(`payment:${paymentId}`, payment);
    
    // Add to user's payment history
    const user = await redis.hgetall(`user:${userId}`);
    if (user) {
      let paymentHistory = [];
      if (user.paymentHistory) {
        paymentHistory = JSON.parse(user.paymentHistory);
      }
      
      paymentHistory.push({
        paymentId,
        amount,
        itemType,
        itemId: itemId || null,
        timestamp: payment.timestamp,
      });
      
      await redis.hset(`user:${userId}`, 'paymentHistory', JSON.stringify(paymentHistory));
    }
    
    // If payment is for a showcase, mark it as verified
    if (itemType === 'showcase' && itemId) {
      await redis.hset(`showcase:${itemId}`, 'paymentVerified', 'true');
    }
    
    // If payment is for a premium component, mark it as purchased
    if (itemType === 'component' && itemId) {
      await redis.sadd(`user:${userId}:purchased:components`, itemId);
    }
    
    return Response.json({ 
      paymentId, 
      ...payment, 
      status: 'completed',
      receipt: `https://marketremix.com/receipts/${paymentId}`,
    });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route GET /api/payments
 * @description Get payment history for a user
 * @query {string} userId - User ID to get payments for
 * @returns {array} List of payments
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  
  if (!userId) {
    return new Response('Missing userId', { status: 400 });
  }
  
  try {
    // Get user data
    const user = await redis.hgetall(`user:${userId}`);
    if (!user) {
      return new Response('User not found', { status: 404 });
    }
    
    // Get payment history
    let paymentHistory = [];
    if (user.paymentHistory) {
      paymentHistory = JSON.parse(user.paymentHistory);
    }
    
    return Response.json(paymentHistory);
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

