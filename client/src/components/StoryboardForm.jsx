import { useState } from 'react';

const GENRES = ['Drama', 'Suspense', 'Comercial', 'Documentário', 'Épico', 'Terror', 'Ficção Científica', 'Romance', 'Ação'];
const PLATFORMS = ['Instagram Reels', 'YouTube', 'Cinema', 'Anúncio', 'Clipe Musical', 'TikTok'];

export default function StoryboardForm({ onSubmit, disabled }) {
  const [story, setStory] = useState('');
  const [sceneCount, setSceneCount] = useState(5);
  const [genre, setGenre] = useState('');
  const [styleReference, setStyleReference] = useState('');
  const [platform, setPlatform] = useState('');
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (story.trim().length < 10) {
      setValidationError('Descreva sua história com pelo menos 10 caracteres.');
      return;
    }
    setValidationError('');
    onSubmit({
      userStoryInput: story,
      userSceneCount: sceneCount,
      userGenre: genre,
      userStyleReference: styleReference,
      userTargetPlatform: platform,
    });
  }

  return (
    <form className="storyboard-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="story">
          Sua história ou conceito <span className="required">*</span>
        </label>
        <textarea
          id="story"
          rows={4}
          placeholder="Descreva sua história, ideia ou conceito..."
          value={story}
          onChange={(e) => setStory(e.target.value)}
          required
          minLength={10}
        />
        {validationError && <small className="field-error">{validationError}</small>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="sceneCount">Número de cenas: <strong>{sceneCount}</strong></label>
          <input
            id="sceneCount"
            type="range"
            min={1}
            max={10}
            value={sceneCount}
            onChange={(e) => setSceneCount(Number(e.target.value))}
          />
        </div>

        <div className="field">
          <label htmlFor="genre">Gênero / Tom</label>
          <select id="genre" value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="">Opcional</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="platform">Plataforma de destino</label>
          <select id="platform" value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option value="">Opcional</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="styleRef">Referência de estilo</label>
        <input
          id="styleRef"
          type="text"
          placeholder="Ex: Christopher Nolan, Blade Runner 2049, Vídeo Comercial Apple"
          value={styleReference}
          onChange={(e) => setStyleReference(e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-primary btn-generate" disabled={disabled}>
        {disabled ? 'Gerando...' : '🎬 Gerar Storyboard'}
      </button>
    </form>
  );
}
