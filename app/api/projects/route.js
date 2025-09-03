import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// GET all projects for user
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  if (!userId) return new Response('Missing userId', { status: 400 });

  try {
    const projects = await redis.smembers(`user:${userId}:projects`);
    const projectData = await Promise.all(
      projects.map(async (projId) => {
        const proj = await redis.hgetall(`project:${projId}`);
        return { projectId: projId, ...proj };
      })
    );
    return Response.json(projectData);
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

// POST new project
export async function POST(request) {
  const body = await request.json();
  const { userId, ideaName, validationData = {}, businessModelComponents = [] } = body;

  if (!userId || !ideaName) return new Response('Missing fields', { status: 400 });

  try {
    const projectId = `proj_${Date.now()}`;
    await redis.hmset(`project:${projectId}`, {
      userId,
      ideaName,
      validationData: JSON.stringify(validationData),
      businessModelComponents: JSON.stringify(businessModelComponents),
      showcaseUrl: '', // Generated later
    });
    await redis.sadd(`user:${userId}:projects`, projectId);
    return Response.json({ projectId });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

// PATCH update project
export async function PATCH(request) {
  const body = await request.json();
  const { projectId, updates } = body;

  if (!projectId || !updates) return new Response('Missing fields', { status: 400 });

  try {
    const flatUpdates = {};
    for (const [key, value] of Object.entries(updates)) {
      flatUpdates[key] = typeof value === 'object' ? JSON.stringify(value) : value;
    }
    await redis.hmset(`project:${projectId}`, flatUpdates);
    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}
  