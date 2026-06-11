import { useRef, useState } from 'react';
import { generateStoryboard, regenerateScene } from '../api.js';
import StoryboardForm from './StoryboardForm.jsx';
import StoryboardHeader from './StoryboardHeader.jsx';
import SceneCard from './SceneCard.jsx';
import ExportButtons from './ExportButtons.jsx';
import EditPromptModal from './EditPromptModal.jsx';

const LOADING_MESSAGES = [
  '🎬 Seu diretor está pensando nas cenas...',
  '🎥 Escolhendo lentes e enquadramentos...',
  '💡 Desenhando a luz de cada plano...',
  '🎨 Definindo a paleta de cores...',
];

export default function StoryboardDirector() {
  const [storyboard, setStoryboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [error, setError] = useState('');
  const [regeneratingIndex, setRegeneratingIndex] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const importInputRef = useRef(null);

  async function handleGenerate(inputs) {
    setError('');
    setLoading(true);
    let i = 0;
    setLoadingMessage(LOADING_MESSAGES[0]);
    const ticker = setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[i]);
    }, 4000);
    try {
      const result = await generateStoryboard(inputs);
      setStoryboard(result);
    } catch (err) {
      setError(err.message);
    } finally {
      clearInterval(ticker);
      setLoading(false);
    }
  }

  function updateScenes(updater) {
    setStoryboard((prev) => {
      const scenes = updater([...prev.scenes]);
      return { ...prev, scenes };
    });
  }

  async function handleRegenerate(index) {
    setError('');
    setRegeneratingIndex(index);
    try {
      const newScene = await regenerateScene(storyboard, storyboard.scenes[index]);
      updateScenes((scenes) => {
        scenes[index] = { ...newScene, scene_number: scenes[index].scene_number };
        return scenes;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setRegeneratingIndex(null);
    }
  }

  function handleMove(index, direction) {
    updateScenes((scenes) => {
      const target = index + direction;
      if (target < 0 || target >= scenes.length) return scenes;
      [scenes[index], scenes[target]] = [scenes[target], scenes[index]];
      return renumber(scenes);
    });
  }

  function handleDelete(index) {
    const scene = storyboard.scenes[index];
    if (!window.confirm(`Excluir a cena ${scene.scene_number} — "${scene.scene_title}"?`)) return;
    updateScenes((scenes) => {
      scenes.splice(index, 1);
      return renumber(scenes);
    });
  }

  function handleSavePrompt(index, newPrompt) {
    updateScenes((scenes) => {
      scenes[index] = { ...scenes[index], image_prompt: newPrompt };
      return scenes;
    });
    setEditingIndex(null);
  }

  function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !Array.isArray(data.scenes)) {
          throw new Error('invalid');
        }
        setStoryboard(data);
        setError('');
      } catch {
        setError('Arquivo inválido. Importe um JSON exportado por esta aplicação.');
      }
    };
    reader.readAsText(file);
  }

  return (
    <section className="storyboard-director">
      <StoryboardForm onSubmit={handleGenerate} disabled={loading} />

      <div className="toolbar">
        <button type="button" className="btn btn-ghost" onClick={() => importInputRef.current?.click()}>
          📂 Importar storyboard (JSON)
        </button>
        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={handleImportFile}
        />
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}

      {loading && (
        <div className="loading">
          <div className="clapper" aria-hidden="true">🎬</div>
          <p>{loadingMessage}</p>
          <small>Gerar várias cenas pode levar de 10 a 30 segundos.</small>
        </div>
      )}

      {!loading && storyboard && (
        <div className="storyboard-result">
          <StoryboardHeader storyboard={storyboard} />
          <ExportButtons storyboard={storyboard} />
          <div className="scene-list">
            {storyboard.scenes.map((scene, index) => (
              <SceneCard
                key={`${scene.scene_number}-${scene.scene_title}`}
                scene={scene}
                isHero={scene.scene_number === storyboard.hero_shot_scene}
                isFirst={index === 0}
                isLast={index === storyboard.scenes.length - 1}
                regenerating={regeneratingIndex === index}
                busy={regeneratingIndex !== null}
                onRegenerate={() => handleRegenerate(index)}
                onMoveUp={() => handleMove(index, -1)}
                onMoveDown={() => handleMove(index, 1)}
                onEdit={() => setEditingIndex(index)}
                onDelete={() => handleDelete(index)}
              />
            ))}
          </div>
        </div>
      )}

      {editingIndex !== null && storyboard && (
        <EditPromptModal
          scene={storyboard.scenes[editingIndex]}
          onSave={(prompt) => handleSavePrompt(editingIndex, prompt)}
          onClose={() => setEditingIndex(null)}
        />
      )}
    </section>
  );
}

function renumber(scenes) {
  return scenes.map((scene, i) => ({ ...scene, scene_number: i + 1 }));
}
