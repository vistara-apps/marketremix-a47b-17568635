import { Redis } from '@upstash/redis';
import { handleApiError, ApiError } from '../../../../lib/errorHandler';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

/**
 * @route GET /api/projects/[projectId]
 * @description Get a project by ID
 * @param {string} projectId - Project ID
 * @returns {object} Project data
 */
export async function GET(request, { params }) {
  try {
    const projectId = params.projectId;
    
    // Get project data
    const project = await redis.hgetall(`project:${projectId}`);
    if (!project) {
      throw new ApiError('Project not found', 404);
    }
    
    // Parse JSON fields
    if (project.validationData) {
      project.validationData = JSON.parse(project.validationData);
    }
    if (project.businessModelComponents) {
      project.businessModelComponents = JSON.parse(project.businessModelComponents);
    }
    
    return Response.json({ projectId, ...project });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * @route DELETE /api/projects/[projectId]
 * @description Delete a project
 * @param {string} projectId - Project ID
 * @returns {object} Success message
 */
export async function DELETE(request, { params }) {
  try {
    const projectId = params.projectId;
    
    // Get project data
    const project = await redis.hgetall(`project:${projectId}`);
    if (!project) {
      throw new ApiError('Project not found', 404);
    }
    
    // Remove project from user's projects set
    await redis.srem(`user:${project.userId}:projects`, projectId);
    
    // Delete project's A/B tests
    const testIds = await redis.smembers(`project:${projectId}:abtests`);
    for (const testId of testIds) {
      await redis.del(`abtest:${testId}`);
    }
    await redis.del(`project:${projectId}:abtests`);
    
    // Delete project's showcase
    await redis.del(`showcase:${projectId}`);
    
    // Delete project
    await redis.del(`project:${projectId}`);
    
    return Response.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}

