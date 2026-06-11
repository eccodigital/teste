async function post(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Erro ao se comunicar com o servidor. Tente novamente.');
  }
  return data;
}

export function generateStoryboard(inputs) {
  return post('/api/storyboard', inputs);
}

export function regenerateScene(storyboard, scene) {
  return post('/api/storyboard/scene', { storyboard, scene });
}
