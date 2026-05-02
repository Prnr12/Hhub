// HUSTLERS HUB - Cloudflare Worker
// Deploy this at workers.cloudflare.com

const CLAUDE_API_KEY = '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';
const ALLOWED_ORIGIN = '*'; // Change to your Gumroad site URL later

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    });
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const { prompt } = await request.json();
    if (!prompt) return new Response(JSON.stringify({ error: 'No prompt' }), { status: 400 });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const result = data.content?.[0]?.text || 'No response';

    return new Response(JSON.stringify({ result }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Server error' }), {
      status: 500,
      headers: { 'Access-Control-Allow-Origin': ALLOWED_ORIGIN }
    });
  }
}
