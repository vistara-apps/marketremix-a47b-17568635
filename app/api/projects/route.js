import { Redis } from '@upstash/redis';
import { validateRequiredFields, ApiError, handleApiError } from '../../../lib/errorHandler';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route GET /api/projects
 * @description Get all projects for a user
 * @query {string} userId - User ID to get projects for
 * @returns {array} List of projects
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      throw new ApiError('Missing userId parameter', 400);
    }
    
    // Get all project IDs for the user
    const projectIds = await redis.smembers(`user:${userId}:projects`);
    
    // Get project data
    const projects = await Promise.all(
      projectIds.map(async (projectId) => {
        const project = await redis.hgetall(`project:${projectId}`);
        
        // Parse JSON fields
        if (project.validationData) {
          project.validationData = JSON.parse(project.validationData);
        }
        if (project.businessModelComponents) {
          project.businessModelComponents = JSON.parse(project.businessModelComponents);
        }
        
        return { projectId, ...project };
      })
    );
    
    return Response.json(projects);
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * @route POST /api/projects
 * @description Create a new project
 * @body {object} Project data
 * @returns {object} Created project
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, ideaName, templateId } = body;
    
    validateRequiredFields(body, ['userId', 'ideaName']);
    
    // Check if user exists
    const user = await redis.hgetall(`user:${userId}`);
    if (!user) {
      throw new ApiError('User not found', 404);
    }
    
    // Create project ID
    const projectId = `project_${Date.now()}`;
    
    // Get template schema if templateId is provided
    let validationData = {};
    if (templateId) {
      const template = await redis.hgetall(`template:${templateId}`);
      if (template && template.schema) {
        validationData = JSON.parse(template.schema);
      }
    }
    
    // Create project
    await redis.hmset(`project:${projectId}`, {
      userId,
      ideaName,
      validationData: JSON.stringify(validationData),
      businessModelComponents: JSON.stringify([]),
      createdAt: new Date().toISOString(),
    });
    
    // Add to user's projects set
    await redis.sadd(`user:${userId}:projects`, projectId);
    
    return Response.json({
      projectId,
      userId,
      ideaName,
      validationData,
      businessModelComponents: [],
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * @route PATCH /api/projects
 * @description Update project data
 * @body {object} Project data to update
 * @returns {object} Success message
 */
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { projectId, updates } = body;
    
    validateRequiredFields(body, ['projectId', 'updates']);
    
    // Check if project exists
    const project = await redis.hgetall(`project:${projectId}`);
    if (!project) {
      throw new ApiError('Project not found', 404);
    }
    
    // Prepare updates
    const flatUpdates = {};
    for (const [key, value] of Object.entries(updates)) {
      flatUpdates[key] = typeof value === 'object' ? JSON.stringify(value) : value;
    }
    
    // Update project
    await redis.hmset(`project:${projectId}`, flatUpdates);
    
    return Response.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}

