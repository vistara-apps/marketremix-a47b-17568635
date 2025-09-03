import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// GET single project
export async function GET(request, { params }) {
  const projectId = params.projectId;
  try {
    const project = await redis.hgetall(`project:${projectId}`);
    if (!project) return new Response('Not found', { status: 404 });
    // Parse JSON fields
    project.validationData = JSON.parse(project.validationData || '{}');
    project.businessModelComponents = JSON.parse(project.businessModelComponents || '[]');
    return Response.json(project);
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}
  