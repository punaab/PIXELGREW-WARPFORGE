import axios from 'axios';

const MESHY_API_BASE = 'https://api.meshy.ai';

interface MeshyTaskResponse {
  result?: string;
  id?: string;
  status: 'IN_PROGRESS' | 'SUCCEEDED' | 'FAILED';
  model_urls?: {
    glb?: string;
    fbx?: string;
    obj?: string;
  };
  [key: string]: any;
}

/**
 * Poll a Meshy task until completion
 * @param taskId - Task ID from Meshy API
 * @param endpoint - API endpoint to poll (e.g., '/v2/image-to-3d/{taskId}')
 * @param maxAttempts - Maximum polling attempts (default: 60 = 5 minutes at 5s intervals)
 * @param intervalMs - Polling interval in milliseconds (default: 5000)
 * @returns Final task result with model URLs
 */
export async function pollMeshyTask(
  taskId: string,
  endpoint: string,
  maxAttempts: number = 60,
  intervalMs: number = 5000
): Promise<MeshyTaskResponse> {
  const apiKey = process.env.MESHY_API_KEY;
  if (!apiKey) {
    throw new Error('MESHY_API_KEY is not set');
  }

  let attempts = 0;

  while (attempts < maxAttempts) {
    try {
      const response = await axios.get(`${MESHY_API_BASE}${endpoint.replace('{taskId}', taskId)}`, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      });

      const data: MeshyTaskResponse = response.data;

      if (data.status === 'SUCCEEDED') {
        return data;
      }

      if (data.status === 'FAILED') {
        throw new Error(`Meshy task failed: ${JSON.stringify(data)}`);
      }

      // Status is IN_PROGRESS, continue polling
      attempts++;
      if (attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, intervalMs));
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to poll Meshy task: ${error.message}`);
      }
      throw error;
    }
  }

  throw new Error(`Meshy task timed out after ${maxAttempts} attempts`);
}

/**
 * Submit image-to-3D task to Meshy
 * @param imageUrl - URL of the NFT image
 * @param options - Additional options for generation
 * @returns Task ID
 */
export async function submitImageTo3D(
  imageUrl: string,
  options: {
    enable_texture?: boolean;
    topology?: 'quad' | 'tri';
    ai_model?: 'meshy-4' | 'meshy-6';
  } = {}
): Promise<string> {
  const apiKey = process.env.MESHY_API_KEY;
  if (!apiKey) {
    throw new Error('MESHY_API_KEY is not set');
  }

  const response = await axios.post(
    `${MESHY_API_BASE}/v2/image-to-3d`,
    {
      image_url: imageUrl,
      enable_texture: options.enable_texture ?? true,
      topology: options.topology ?? 'quad',
      ai_model: options.ai_model ?? 'meshy-4',
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.data.result) {
    throw new Error('No task ID returned from Meshy');
  }

  return response.data.result;
}

/**
 * Submit rigging task to Meshy
 * @param modelUrl - URL of the 3D model (GLB)
 * @param characterType - Type of character (humanoid/quadruped)
 * @returns Task ID
 */
export async function submitRigging(
  modelUrl: string,
  characterType: 'humanoid' | 'quadruped' = 'humanoid'
): Promise<string> {
  const apiKey = process.env.MESHY_API_KEY;
  if (!apiKey) {
    throw new Error('MESHY_API_KEY is not set');
  }

  const response = await axios.post(
    `${MESHY_API_BASE}/openapi/v1/rigging`,
    {
      model_url: modelUrl,
      character_type: characterType,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.data.id) {
    throw new Error('No task ID returned from Meshy rigging');
  }

  return response.data.id;
}

/**
 * Submit animation task to Meshy
 * @param rigTaskId - Task ID from rigging step
 * @param actionId - Animation action ID from Meshy library (1 = walk, etc.)
 * @returns Task ID
 */
export async function submitAnimation(
  rigTaskId: string,
  actionId: number = 1
): Promise<string> {
  const apiKey = process.env.MESHY_API_KEY;
  if (!apiKey) {
    throw new Error('MESHY_API_KEY is not set');
  }

  const response = await axios.post(
    `${MESHY_API_BASE}/openapi/v1/animations`,
    {
      rig_task_id: rigTaskId,
      action_id: actionId,
      post_process: {
        export_format: 'glb',
      },
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.data.id) {
    throw new Error('No task ID returned from Meshy animation');
  }

  return response.data.id;
}

/**
 * Get rigging task result
 */
export async function getRiggingResult(taskId: string): Promise<MeshyTaskResponse> {
  return pollMeshyTask(taskId, `/openapi/v1/rigging/${taskId}`);
}

/**
 * Get animation task result
 */
export async function getAnimationResult(taskId: string): Promise<MeshyTaskResponse> {
  return pollMeshyTask(taskId, `/openapi/v1/animations/${taskId}`);
}

