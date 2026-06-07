const AI_CONFIG = {
  apiKey: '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',
  model: 'gpt-oss-120b:free',
  baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
};

async function aiChat(messages) {
  const response = await fetch(AI_CONFIG.baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AI_CONFIG.apiKey}`,
      'HTTP-Referer': window.location.origin,
    },
    body: JSON.stringify({
      model: AI_CONFIG.model,
      messages,
      temperature: 0.3,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenRouter error ${response.status}: ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
