import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route GET /api/showcase
 * @description Get showcase data for a project
 * @query {string} projectId - Project ID to get showcase for
 * @returns {object} Showcase data
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');
  
  if (!projectId) {
    return new Response('Missing projectId', { status: 400 });
  }
  
  try {
    // Get project data
    const project = await redis.hgetall(`project:${projectId}`);
    if (!project) {
      return new Response('Project not found', { status: 404 });
    }
    
    // Get showcase data
    const showcase = await redis.hgetall(`showcase:${projectId}`);
    
    // If showcase doesn't exist, return basic project data
    if (!showcase) {
      // Parse JSON fields
      if (project.validationData) {
        project.validationData = JSON.parse(project.validationData);
      }
      if (project.businessModelComponents) {
        project.businessModelComponents = JSON.parse(project.businessModelComponents);
      }
      
      return Response.json({ 
        projectId, 
        ...project,
        generated: false
      });
    }
    
    // Parse JSON fields
    if (showcase.metrics) {
      showcase.metrics = JSON.parse(showcase.metrics);
    }
    if (showcase.highlights) {
      showcase.highlights = JSON.parse(showcase.highlights);
    }
    
    return Response.json({ 
      projectId, 
      ...project, 
      ...showcase,
      generated: true
    });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route POST /api/showcase
 * @description Generate a showcase for a project
 * @body {object} Project data
 * @returns {object} Generated showcase data
 */
export async function POST(request) {
  const body = await request.json();
  const { projectId, paymentVerified = false } = body;
  
  if (!projectId) {
    return new Response('Missing projectId', { status: 400 });
  }
  
  // In a real app, verify payment here
  if (!paymentVerified) {
    return new Response('Payment required', { status: 402 });
  }
  
  try {
    // Get project data
    const project = await redis.hgetall(`project:${projectId}`);
    if (!project) {
      return new Response('Project not found', { status: 404 });
    }
    
    // Parse validation data
    let validationData = {};
    if (project.validationData) {
      validationData = JSON.parse(project.validationData);
    }
    
    // Generate showcase data
    const showcaseUrl = `https://marketremix.com/showcase/${projectId}`;
    
    // Extract metrics from validation data
    const metrics = {
      targetAudience: validationData.keyMetrics || 'Not specified',
      problemSeverity: validationData.painPoints || 'Not specified',
      willingnessToPay: validationData.trends || 'Not specified',
    };
    
    // Extract highlights from validation data
    const highlights = [
      validationData.keyInsights || 'No key insights provided',
      validationData.quotes || 'No quotes provided',
      validationData.competitors || 'No competitor analysis provided',
    ].filter(item => item !== 'No key insights provided' && item !== 'No quotes provided' && item !== 'No competitor analysis provided');
    
    // Store showcase data
    await redis.hmset(`showcase:${projectId}`, {
      showcaseUrl,
      metrics: JSON.stringify(metrics),
      highlights: JSON.stringify(highlights),
      generatedAt: new Date().toISOString(),
    });
    
    // Update project with showcase URL
    await redis.hset(`project:${projectId}`, 'showcaseUrl', showcaseUrl);
    
    return Response.json({ 
      projectId, 
      showcaseUrl, 
      metrics, 
      highlights,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

