export default function StoryboardHeader({ storyboard }) {
  return (
    <div className="storyboard-header">
      <div className="header-row"><span className="header-icon">📽️</span><strong>TÍTULO:</strong> {storyboard.title}</div>
      <div className="header-row"><span className="header-icon">📝</span><strong>LOGLINE:</strong> {storyboard.logline}</div>
      <div className="header-row"><span className="header-icon">🎭</span><strong>TOM:</strong> {storyboard.tone}</div>
      <div className="header-row"><span className="header-icon">🎨</span><strong>PALETA:</strong> {storyboard.color_palette}</div>
      <div className="header-row hero"><span className="header-icon">⭐</span><strong>HERO SHOT:</strong> Cena {storyboard.hero_shot_scene}</div>
    </div>
  );
}
