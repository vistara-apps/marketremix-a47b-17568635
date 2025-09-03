import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route GET /api/abtests
 * @description Get all A/B tests for a project
 * @query {string} projectId - Project ID to get tests for
 * @returns {array} List of A/B tests
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');
  
  if (!projectId) {
    return new Response('Missing projectId', { status: 400 });
  }
  
  try {
    // Get all test IDs for the project
    const testIds = await redis.smembers(`project:${projectId}:abtests`);
    
    // Get test data
    const tests = await Promise.all(
      testIds.map(async (testId) => {
        const test = await redis.hgetall(`abtest:${testId}`);
        
        // Parse JSON fields
        if (test.variations) {
          test.variations = JSON.parse(test.variations);
        }
        if (test.results) {
          test.results = JSON.parse(test.results);
        }
        
        return { testId, ...test };
      })
    );
    
    return Response.json(tests);
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route POST /api/abtests
 * @description Create a new A/B test
 * @body {object} A/B test data
 * @returns {object} Created A/B test
 */
export async function POST(request) {
  const body = await request.json();
  const { projectId, name, variations, type = 'text' } = body;
  
  if (!projectId || !variations || !Array.isArray(variations) || variations.length < 2) {
    return new Response('Invalid test data', { status: 400 });
  }
  
  try {
    const testId = `abtest_${Date.now()}`;
    
    // Initialize results with zero impressions and conversions
    const results = variations.map(variation => ({
      variation,
      impressions: 0,
      conversions: 0,
    }));
    
    // Store test
    await redis.hmset(`abtest:${testId}`, {
      projectId,
      name: name || 'Value Proposition Test',
      type,
      variations: JSON.stringify(variations),
      results: JSON.stringify(results),
      createdAt: new Date().toISOString(),
    });
    
    // Add to project's tests set
    await redis.sadd(`project:${projectId}:abtests`, testId);
    
    return Response.json({ 
      testId, 
      projectId, 
      name: name || 'Value Proposition Test', 
      type, 
      variations, 
      results 
    });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route PATCH /api/abtests
 * @description Update A/B test results
 * @body {object} Test data to update
 * @returns {object} Updated test data
 */
export async function PATCH(request) {
  const body = await request.json();
  const { testId, variationIndex, eventType } = body;
  
  if (!testId || variationIndex === undefined || !eventType) {
    return new Response('Missing required fields', { status: 400 });
  }
  
  if (eventType !== 'impression' && eventType !== 'conversion') {
    return new Response('Invalid event type', { status: 400 });
  }
  
  try {
    // Get current test data
    const test = await redis.hgetall(`abtest:${testId}`);
    if (!test) {
      return new Response('Test not found', { status: 404 });
    }
    
    // Parse results
    const results = JSON.parse(test.results);
    
    // Check if variation index is valid
    if (variationIndex < 0 || variationIndex >= results.length) {
      return new Response('Invalid variation index', { status: 400 });
    }
    
    // Update the appropriate counter
    if (eventType === 'impression') {
      results[variationIndex].impressions += 1;
    } else if (eventType === 'conversion') {
      results[variationIndex].conversions += 1;
    }
    
    // Save updated results
    await redis.hset(`abtest:${testId}`, 'results', JSON.stringify(results));
    
    return Response.json({ testId, results });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

