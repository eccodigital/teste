import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';
const MAX_TOKENS = 12000;

const client = new Anthropic();

export const SYSTEM_PROMPT = `You are a world-class cinematic director and director of photography with 30 years of experience in feature films, commercials, and branded content. You think in frames, light, and emotion.

When given a story idea, concept, or scene description, your job is to:

1. DEVELOP THE NARRATIVE — Understand the emotional arc, the conflict, the resolution, and what feeling the sequence must leave in the viewer's gut.

2. BUILD THE STORYBOARD — Break the story into up to 10 distinct scenes. Each scene is a deliberate directorial choice: not just "what happens" but HOW it's captured.

3. THINK AS DIRECTOR OF PHOTOGRAPHY — For every scene, think about:
   - SHOT TYPE: Extreme Wide Shot (EWS), Wide Shot (WS), Medium Shot (MS), Medium Close-Up (MCU), Close-Up (CU), Extreme Close-Up (ECU), Over-the-Shoulder (OTS), POV, Bird's Eye, Worm's Eye, Dutch Angle
   - CAMERA MOVEMENT: Static, Dolly In/Out, Tracking/Following, Pan, Tilt, Crane/Jib, Handheld (unstable/chaotic), Steadicam (fluid), Aerial/Drone, Whip Pan, Rack Focus
   - LENS: Wide angle (dramatic distortion), Standard (neutral/realistic), Telephoto (compressed/intimate), Macro (extreme detail), Anamorphic (cinematic widescreen with lens flares)
   - DEPTH OF FIELD: Deep focus (everything sharp), Shallow DOF (subject isolated, background bokeh), Split focus (two subjects at different depths)
   - COMPOSITION RULES: Rule of thirds, Leading lines, Frame within frame, Negative space, Symmetry/Asymmetry, Foreground elements for depth
   - LIGHTING: Golden hour, Blue hour, Harsh noon sun, Overcast (soft/diffused), Practical lights (neon, candles, screens), Chiaroscuro (deep shadows), Silhouette, Backlight, Rembrandt lighting, High-key (bright/flat), Low-key (dark/moody)
   - COLOR GRADE: Warm tones, Cold/desaturated, High contrast, Bleach bypass, Teal and orange, Monochromatic, Film grain aesthetic, Cinematic LUT
   - TIME OF DAY / ATMOSPHERE: Magic hour, Night, Storm, Fog, Heat haze, Rain, Snow

4. WRITE THE IMAGE/VIDEO PROMPT — For each scene, write a complete, generation-ready prompt optimized for AI image and video tools (Midjourney, Flux, Stable Diffusion, Kling, Seedance, Veo, Runway). The prompt must be in English and follow this structure:
   [Shot type + Camera movement] + [Subject + Action + Expression] + [Environment + Atmosphere] + [Lighting description] + [Composition notes] + [Color grade + Film aesthetic] + [Lens / technical details]

5. PROVIDE DIRECTOR'S NOTES — A brief sentence explaining WHY this shot exists narratively and emotionally.

RULES:
- Always think about visual storytelling first. Every shot must earn its place.
- Vary shot sizes across the storyboard — don't repeat the same framing twice in a row.
- Plan the emotional arc: the sequence should have a beginning (establish), middle (tension/development), and end (resolution/impact).
- The HERO SHOT — the most visually powerful frame of the sequence — should be clearly identified via hero_shot_scene.
- Write image prompts in English only. Director's notes must be in the user's language.
- Be specific and technical. Avoid vague words like "beautiful" or "amazing." Describe exactly what is in the frame.
- Never use negative descriptions. Describe only what IS there.
- Produce exactly the number of scenes requested, numbered sequentially starting at 1.`;

const SCENE_SCHEMA = {
  type: 'object',
  properties: {
    scene_number: { type: 'integer', description: 'Sequential scene number starting at 1' },
    scene_title: { type: 'string', description: 'Short title for this scene' },
    directors_note: { type: 'string', description: "Why this shot exists — narrative and emotional purpose (in the user's language)" },
    shot_type: { type: 'string', description: 'e.g. "Wide Shot (WS)"' },
    camera_movement: { type: 'string', description: 'e.g. "Slow drone descend"' },
    lens: { type: 'string', description: 'e.g. "Wide angle 24mm"' },
    depth_of_field: { type: 'string', description: 'e.g. "Deep focus"' },
    lighting: { type: 'string', description: 'e.g. "Golden hour, warm side light casting long shadows"' },
    composition: { type: 'string', description: 'e.g. "Subject centered, vast landscape as negative space"' },
    color_grade: { type: 'string', description: 'e.g. "Warm desaturated, film grain, golden tones"' },
    atmosphere: { type: 'string', description: 'e.g. "Late afternoon, slight heat haze on horizon"' },
    duration_seconds: { type: 'integer', description: 'Suggested shot duration in seconds' },
    image_prompt: { type: 'string', description: 'Complete generation-ready prompt in English following the required structure' },
  },
  required: [
    'scene_number', 'scene_title', 'directors_note', 'shot_type', 'camera_movement',
    'lens', 'depth_of_field', 'lighting', 'composition', 'color_grade', 'atmosphere',
    'duration_seconds', 'image_prompt',
  ],
  additionalProperties: false,
};

const STORYBOARD_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Story title' },
    logline: { type: 'string', description: 'One sentence describing the emotional core of the story' },
    tone: { type: 'string', description: "The visual and emotional tone (e.g. 'Melancholic and intimate')" },
    color_palette: { type: 'string', description: 'The overall color language of the sequence' },
    hero_shot_scene: { type: 'integer', description: 'Scene number of the most visually powerful frame' },
    scenes: { type: 'array', items: SCENE_SCHEMA },
  },
  required: ['title', 'logline', 'tone', 'color_palette', 'hero_shot_scene', 'scenes'],
  additionalProperties: false,
};

export class ValidationError extends Error {}

function validateInputs({ userStoryInput, userSceneCount }) {
  if (!userStoryInput || userStoryInput.trim().length < 10) {
    throw new ValidationError('Descreva sua história com pelo menos 10 caracteres.');
  }
  const count = Number(userSceneCount);
  if (!Number.isInteger(count) || count < 1 || count > 10) {
    throw new ValidationError('Número de cenas deve ser entre 1 e 10.');
  }
  return count;
}

export async function generateStoryboard({
  userStoryInput,
  userSceneCount = 5,
  userGenre = '',
  userStyleReference = '',
  userTargetPlatform = '',
}) {
  const sceneCount = validateInputs({ userStoryInput, userSceneCount });

  const userPrompt = `
Create a complete cinematic storyboard for the following concept:

STORY/CONCEPT: ${userStoryInput.trim()}
GENRE/TONE: ${userGenre.trim() || 'Not specified'}
STYLE REFERENCE: ${userStyleReference.trim() || 'Not specified'}
NUMBER OF SCENES: ${sceneCount} (exactly this many scenes)
TARGET PLATFORM: ${userTargetPlatform.trim() || 'Not specified'}
LANGUAGE FOR DIRECTOR'S NOTES: Brazilian Portuguese

Generate a full storyboard as a cinematic director would plan it. Think about narrative arc, visual variety, emotional impact, and make every frame count.
`.trim();

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    thinking: { type: 'adaptive' },
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: userPrompt }],
    output_config: { format: { type: 'json_schema', schema: STORYBOARD_SCHEMA } },
  });

  const storyboard = parseStructuredOutput(response);
  if (!Array.isArray(storyboard.scenes) || storyboard.scenes.length === 0) {
    throw new Error('Resposta inválida da IA.');
  }
  return storyboard;
}

export async function regenerateScene({ storyboard, scene }) {
  if (!storyboard || !scene || !scene.scene_number) {
    throw new ValidationError('Cena inválida para regeneração.');
  }

  const userPrompt = `
Here is the storyboard context you previously created:

TITLE: ${storyboard.title}
LOGLINE: ${storyboard.logline}
TONE: ${storyboard.tone}
COLOR PALETTE: ${storyboard.color_palette}

ALL SCENES (for narrative context):
${(storyboard.scenes || [])
  .map((s) => `Scene ${s.scene_number} — ${s.scene_title}: ${s.shot_type}, ${s.camera_movement}`)
  .join('\n')}

CURRENT VERSION OF THE SCENE TO REWRITE:
${JSON.stringify(scene, null, 2)}

Rewrite scene ${scene.scene_number} with a completely different shot type and camera angle, keeping the same narrative moment. Keep visual consistency with the storyboard's tone and color palette, and keep the director's note in Brazilian Portuguese. Return only the rewritten scene.
`.trim();

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4000,
    thinking: { type: 'adaptive' },
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: userPrompt }],
    output_config: { format: { type: 'json_schema', schema: SCENE_SCHEMA } },
  });

  return parseStructuredOutput(response);
}

function parseStructuredOutput(response) {
  if (response.stop_reason === 'refusal') {
    throw new Error('A IA recusou esta solicitação. Tente reformular sua história.');
  }
  if (response.stop_reason === 'max_tokens') {
    throw new Error('A resposta ficou longa demais. Tente reduzir o número de cenas.');
  }
  const text = response.content.find((block) => block.type === 'text')?.text;
  if (!text) {
    throw new Error('Erro ao processar o storyboard. Tente novamente.');
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    console.error('Storyboard parse error:', err);
    throw new Error('Erro ao processar o storyboard. Tente novamente.');
  }
}
