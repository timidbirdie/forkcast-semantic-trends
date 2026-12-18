const DEFAULT_BASE = 'https://api.x.ai/v1';

function outputText(data) {
  const parts = [];
  for (const item of data?.output || []) {
    if (item?.type === 'message' || item?.content) {
      for (const part of item.content || []) {
        if (part?.type === 'output_text' && part.text) parts.push(part.text);
      }
    }
  }
  return parts.join('\n').trim();
}

function toolUses(data) {
  const usage = data?.usage || {};
  const details = usage.server_side_tool_usage_details || usage.server_side_tool_usage || {};
  const web = Number(details.web_search_calls || usage.web_search_calls || 0);
  const x = Number(details.x_search_calls || 0);
  const server = Number(usage.num_server_side_tools_used || 0);
  return web + x + server;
}

export function createGrokClient() {
  const key = process.env.XAI_API_KEY;
  const model = process.env.XAI_MODEL || 'grok-4.7';
  const base = (process.env.XAI_BASE_URL || DEFAULT_BASE).replace(/\/$/, '');
  return {
    model,
    connected: Boolean(key),
    async complete({ system, user, images }) {
      if (!key) {
        const error = new Error('not_connected');
        error.code = 'not_connected';
        throw error;
      }
      const content = [{ type: 'input_text', text: user }];
      for (const image of images || []) {
        content.push({
          type: 'input_image',
          image_url: `data:${image.mime};base64,${image.base64}`,
          detail: 'low',
        });
      }
      const body = {
        model,
        instructions: system,
        input: [{ role: 'user', content }],
        max_output_tokens: 900,
        temperature: 0.3,
        store: false,
        tools: [],
        max_tool_calls: 0,
      };
      if (process.env.XAI_REASONING_EFFORT) {
        body.reasoning = { effort: process.env.XAI_REASONING_EFFORT };
      } else {
        body.reasoning = { effort: 'low' };
      }
      const payload = await post(base, key, body);
      if (toolUses(payload) > 0) {
        const error = new Error('search_blocked');
        error.code = 'search_blocked';
        throw error;
      }
      const text = outputText(payload);
      if (!text) {
        const error = new Error('empty_model_response');
        error.code = 'empty_model_response';
        throw error;
      }
      return text;
    },
  };
}

async function post(base, key, body) {
  let response = await send(base, key, body);
  if (response.status === 400) {
    const retry = { ...body };
    delete retry.reasoning;
    delete retry.max_tool_calls;
    delete retry.store;
    delete retry.tools;
    response = await send(base, key, retry);
  }
  const text = await response.text();
  if (!response.ok) {
    const error = new Error(`model_http_${response.status}`);
    error.code = 'model_http';
    throw error;
  }
  try {
    return JSON.parse(text);
  } catch {
    const error = new Error('model_bad_json');
    error.code = 'model_bad_json';
    throw error;
  }
}

function send(base, key, body) {
  return fetch(`${base}/responses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(55000),
  });
}
