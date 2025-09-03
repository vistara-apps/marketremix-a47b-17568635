import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// Default business model components
const defaultComponents = [
  {
    componentId: 'pricing1',
    name: 'Basic Pricing Tiers',
    type: 'pricing',
    description: 'Freemium with upgrades',
    usageExamples: 'SaaS apps',
    metaData: { premium: true },
  },
  {
    componentId: 'pricing2',
    name: 'Subscription Model',
    type: 'pricing',
    description: 'Monthly/annual recurring payments',
    usageExamples: 'Content platforms',
    metaData: { premium: true },
  },
  {
    componentId: 'pricing3',
    name: 'Pay-Per-Use',
    type: 'pricing',
    description: 'Pay only for what you use',
    usageExamples: 'API services',
    metaData: { premium: false },
  },
  {
    componentId: 'onboarding1',
    name: 'Simple Onboarding Flow',
    type: 'onboarding',
    description: 'Email signup + tutorial',
    usageExamples: 'Mobile apps',
    metaData: { premium: false },
  },
  {
    componentId: 'onboarding2',
    name: 'Social Login Onboarding',
    type: 'onboarding',
    description: 'Quick signup via social accounts',
    usageExamples: 'Social platforms',
    metaData: { premium: false },
  },
  {
    componentId: 'onboarding3',
    name: 'Guided Tour Onboarding',
    type: 'onboarding',
    description: 'Interactive walkthrough of features',
    usageExamples: 'Complex tools',
    metaData: { premium: true },
  },
  {
    componentId: 'monetization1',
    name: 'Advertising Model',
    type: 'monetization',
    description: 'Revenue from ads',
    usageExamples: 'Content platforms',
    metaData: { premium: false },
  },
  {
    componentId: 'monetization2',
    name: 'Marketplace Model',
    type: 'monetization',
    description: 'Commission on transactions',
    usageExamples: 'Marketplaces',
    metaData: { premium: true },
  },
  {
    componentId: 'monetization3',
    name: 'Freemium Model',
    type: 'monetization',
    description: 'Free basic + premium features',
    usageExamples: 'SaaS products',
    metaData: { premium: true },
  },
];

/**
 * @route GET /api/components
 * @description Get all business model components or filter by type
 * @query {string} type - Optional component type to filter by
 * @returns {array} List of components
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  
  try {
    // Check if components exist in Redis
    const componentIds = await redis.smembers('components');
    
    // If no components exist, initialize with defaults
    if (!componentIds || componentIds.length === 0) {
      await initializeDefaultComponents();
      
      // If type is specified, filter default components
      if (type) {
        const filtered = defaultComponents.filter(comp => comp.type === type);
        return Response.json(filtered);
      }
      
      return Response.json(defaultComponents);
    }
    
    // Get all components
    let components = await Promise.all(
      componentIds.map(async (componentId) => {
        const component = await redis.hgetall(`component:${componentId}`);
        
        // Parse JSON fields
        if (component.metaData) {
          component.metaData = JSON.parse(component.metaData);
        }
        
        return { componentId, ...component };
      })
    );
    
    // Filter by type if specified
    if (type) {
      components = components.filter(comp => comp.type === type);
    }
    
    return Response.json(components);
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * @route POST /api/components
 * @description Create a new business model component
 * @body {object} Component data
 * @returns {object} Created component
 */
export async function POST(request) {
  const body = await request.json();
  const { name, type, description, usageExamples, metaData } = body;
  
  if (!name || !type || !description) {
    return new Response('Missing required fields', { status: 400 });
  }
  
  try {
    const componentId = `component_${Date.now()}`;
    
    // Store component
    await redis.hmset(`component:${componentId}`, {
      name,
      type,
      description,
      usageExamples: usageExamples || '',
      metaData: JSON.stringify(metaData || {}),
    });
    
    // Add to components set
    await redis.sadd('components', componentId);
    
    return Response.json({ 
      componentId, 
      name, 
      type, 
      description, 
      usageExamples: usageExamples || '', 
      metaData: metaData || {} 
    });
  } catch (err) {
    console.error(err);
    return new Response('Server error', { status: 500 });
  }
}

/**
 * Helper function to initialize default components
 */
async function initializeDefaultComponents() {
  try {
    for (const component of defaultComponents) {
      await redis.hmset(`component:${component.componentId}`, {
        name: component.name,
        type: component.type,
        description: component.description,
        usageExamples: component.usageExamples || '',
        metaData: JSON.stringify(component.metaData || {}),
      });
      await redis.sadd('components', component.componentId);
    }
  } catch (err) {
    console.error('Error initializing default components:', err);
  }
}

