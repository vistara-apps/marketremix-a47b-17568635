import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// Default templates
const defaultTemplates = [
  {
    templateId: 'interview',
    name: 'User Interview Summary',
    sections: ['Key Insights', 'Quotes', 'Pain Points'],
    schema: { keyInsights: '', quotes: '', painPoints: '' },
  },
  {
    templateId: 'survey',
    name: 'Survey Results Analysis',
    sections: ['Response Rate', 'Key Metrics', 'Trends'],
    schema: { responseRate: '', keyMetrics: '', trends: '' },
  },
  {
    templateId: 'competitor',
    name: 'Competitor Landscape',
    sections: ['Competitors', 'Strengths', 'Weaknesses'],
    schema: { competitors: '', strengths: '', weaknesses: '' },
  },
];

/**
 * @route GET /api/templates
 * @description Get all validation templates
 * @returns {array} List of templates
 */
export async function GET() {
  try {
    // Check if templates exist in Redis
    const templateIds = await redis.smembers('templates');
    
    // If no templates exist, initialize with defaults
    if (!templateIds || templateIds.length === 0) {
      await initializeDefaultTemplates();
      return Response.json(defaultTemplates);
    }
    
    // Get all templates
    const templates = await Promise.all(
      templateIds.map(async (templateId) => {
        const template = await redis.hgetall(`template:${templateId}`);
        
        // Parse JSON fields
        if (template.sections) {
          template.sections = JSON.parse(template.sections);
        }
        if (template.schema) {
          template.schema = JSON.parse(template.schema);
        }
        
        return { templateId, ...template };
      })
    );
    
    return Response.json(templates);
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route POST /api/templates
 * @description Create a new validation template
 * @body {object} Template data
 * @returns {object} Created template
 */
export async function POST(request) {
  const body = await request.json();
  const { name, sections, schema } = body;
  
  if (!name || !sections || !schema) {
    return new Response('Missing required fields', { status: 400 });
  }
  
  try {
    const templateId = `template_${Date.now()}`;
    
    // Store template
    await redis.hmset(`template:${templateId}`, {
      name,
      sections: JSON.stringify(sections),
      schema: JSON.stringify(schema),
    });
    
    // Add to templates set
    await redis.sadd('templates', templateId);
    
    return Response.json({ templateId, name, sections, schema });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * Helper function to initialize default templates
 */
async function initializeDefaultTemplates() {
  try {
    for (const template of defaultTemplates) {
      await redis.hmset(`template:${template.templateId}`, {
        name: template.name,
        sections: JSON.stringify(template.sections),
        schema: JSON.stringify(template.schema),
      });
      await redis.sadd('templates', template.templateId);
    }
  } catch (err) {
    console.error('Error initializing default templates:', err);
  }
}

