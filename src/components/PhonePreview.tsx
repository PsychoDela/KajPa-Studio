import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Bus,
  Check,
  Coffee,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Star,
  Stethoscope,
  Volume2,
  X,
} from 'lucide-react';
import type {
  GrammarLevelRecord,
  GrammarSublevelStep,
  StoryRecord,
  StudioPanel,
  VocabDeck,
  VocabLocation,
  VocabMap,
  VocabWord,
} from '../types';

interface PhonePreviewProps {
  panel: StudioPanel;
  // Vocab
  activeMap: VocabMap | null;
  locations: VocabLocation[];
  decks: VocabDeck[];
  words: VocabWord[];
  selectedLocationId: string;
  selectedDeckId: string;
  pinPlacementMode: boolean;
  onPlacePin: (x: number, y: number) => void;
  onSelectLocation: (id: string) => void;
  onSelectDeck: (id: string) => void;
  // Grammar
  grammarLevels: GrammarLevelRecord[];
  selectedGrammarId: string;
  onSelectGrammar: (id: string) => void;
  // Stories
  stories: StoryRecord[];
  selectedStoryId: string;
  onSelectStory: (id: string) => void;
}

function LocationIcon({ iconKey, size = 16 }: { iconKey: string; size?: number }) {
  switch (iconKey) {
    case 'coffee':
    case 'kavarna':
      return <Coffee size={size} />;
    case 'bus':
    case 'prevoz':
      return <Bus size={size} />;
    case 'shop':
    case 'trgovina':
      return <ShoppingBag size={size} />;
    case 'landmark':
    case 'upravna':
      return <Building2 size={size} />;
    case 'hospital':
    case 'zdravje':
      return <Stethoscope size={size} />;
    default:
      return <MapPin size={size} />;
  }
}

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  panel,
  activeMap,
  locations,
  decks,
  words,
  selectedLocationId,
  selectedDeckId,
  pinPlacementMode,
  onPlacePin,
  onSelectLocation,
  onSelectDeck,
  grammarLevels,
  selectedGrammarId,
  onSelectGrammar,
  stories,
  selectedStoryId,
  onSelectStory,
}) => {
  return (
    <div className="phone-frame">
      <div className="phone-notch" />
      <div className="phone-screen">
        {panel === 'vocab' && (
          <VocabPhonePreview
            activeMap={activeMap}
            locations={locations}
            decks={decks}
            words={words}
            selectedLocationId={selectedLocationId}
            selectedDeckId={selectedDeckId}
            pinPlacementMode={pinPlacementMode}
            onPlacePin={onPlacePin}
            onSelectLocation={onSelectLocation}
            onSelectDeck={onSelectDeck}
          />
        )}
        {panel === 'grammar' && (
          <GrammarPhonePreview
            levels={grammarLevels}
            selectedLevelId={selectedGrammarId}
            onSelectLevel={onSelectGrammar}
          />
        )}
        {panel === 'stories' && (
          <StoryPhonePreview
            stories={stories}
            selectedStoryId={selectedStoryId}
            onSelectStory={onSelectStory}
          />
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. MIZA · RJEČNIK (Map + Teardrop Pins + 5 Sublevels + Focus Exercise)      */
/* -------------------------------------------------------------------------- */

const VocabPhonePreview: React.FC<{
  activeMap: VocabMap | null;
  locations: VocabLocation[];
  decks: VocabDeck[];
  words: VocabWord[];
  selectedLocationId: string;
  selectedDeckId: string;
  pinPlacementMode: boolean;
  onPlacePin: (x: number, y: number) => void;
  onSelectLocation: (id: string) => void;
  onSelectDeck: (id: string) => void;
}> = ({
  activeMap,
  locations,
  decks,
  words,
  selectedLocationId,
  selectedDeckId,
  pinPlacementMode,
  onPlacePin,
  onSelectLocation,
  onSelectDeck,
}) => {
  const [previewDrillOpen, setPreviewDrillOpen] = useState(false);
  const [drillWordIdx, setDrillWordIdx] = useState(0);

  const mapImageSrc = activeMap?.image_url
    ? activeMap.image_url
    : '/kajpa/map_ljubljana.jpg';

  const selectedLocation = locations.find((l) => l.location_id === selectedLocationId) ?? null;
  const locationDecks = decks
    .filter((d) => d.location_id === selectedLocationId)
    .sort((a, b) => a.sublevel_order - b.sublevel_order);
  const deckWords = words
    .filter((w) => w.deck_id === selectedDeckId)
    .sort((a, b) => a.word_order - b.word_order);

  if (previewDrillOpen && deckWords.length > 0) {
    const word = deckWords[drillWordIdx % deckWords.length];
    return (
      <div className="focus-sheet">
        <div className="focus-topbar">
          <button className="icon-btn-dark" onClick={() => setPreviewDrillOpen(false)}>
            <X size={16} />
          </button>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${((drillWordIdx + 1) / deckWords.length) * 100}%` }}
            />
          </div>
          <span className="focus-badge">Riječ {drillWordIdx + 1}/{deckWords.length}</span>
        </div>

        <div className="focus-card">
          <div className="word-pill-row">
            <span className="gender-pill">{word.gender || 'sl'}</span>
            {word.pogovorni_variant && (
              <span className="pogovorni-pill">Pogovorni: {word.pogovorni_variant}</span>
            )}
          </div>
          <div className="word-lemma">{word.lemma}</div>
          <div className="word-gloss">{word.gloss_bs}</div>
          {word.collocation_sl && <div className="word-colloc">„{word.collocation_sl}“</div>}
          {word.trap_note_bs && <div className="word-note">💡 {word.trap_note_bs}</div>}
        </div>

        <button
          className="cta-emerald"
          onClick={() => {
            if (drillWordIdx + 1 < deckWords.length) {
              setDrillWordIdx(drillWordIdx + 1);
            } else {
              setDrillWordIdx(0);
              setPreviewDrillOpen(false);
            }
          }}
        >
          {drillWordIdx + 1 < deckWords.length ? 'Naprej →' : 'Završi pregled'}
        </button>
      </div>
    );
  }

  return (
    <div className="phone-station-shell">
      <div className="station-header">
        <div>
          <div className="station-kicker">MIZA</div>
          <div className="station-title">Rječnik · {activeMap?.name_sl ?? 'Ljubljana'}</div>
        </div>
        <div className="soba-pill">✕ Soba</div>
      </div>

      <div
        className={`map-paper-frame ${pinPlacementMode ? 'pin-place-cursor' : ''}`}
        onClick={(e) => {
          if (!pinPlacementMode) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width));
          const y = Math.min(0.92, Math.max(0.1, (e.clientY - rect.top) / rect.height));
          onPlacePin(Number(x.toFixed(3)), Number(y.toFixed(3)));
        }}
      >
        <img src={mapImageSrc} alt="Mapa" className="map-bg-img" draggable={false} />

        <div className="map-top-hud">
          <div>
            <div className="map-hud-title">{activeMap?.name_sl ?? 'Ljubljana'}</div>
            <div className="map-hud-sub">
              {locations.length} lokacija · {words.length} riječi
            </div>
          </div>
          {pinPlacementMode && <span className="pin-mode-badge">Klikni na mapu za pin</span>}
        </div>

        {locations.map((loc) => {
          const isSelected = loc.location_id === selectedLocationId;
          const locDecks = decks.filter((d) => d.location_id === loc.location_id);
          return (
            <button
              key={loc.location_id}
              type="button"
              className={`teardrop-pin-wrap ${isSelected ? 'selected' : ''}`}
              style={{ left: `${loc.map_x * 100}%`, top: `${loc.map_y * 100}%` }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectLocation(loc.location_id);
              }}
            >
              <div className={`teardrop-head ${loc.tier === 'SPECIAL' ? 'terracotta' : 'emerald'}`}>
                <span className="teardrop-inner-icon">
                  <LocationIcon iconKey={loc.icon_key} size={15} />
                </span>
              </div>
              <div className="pin-label-card">
                <div className="pin-label-name">{loc.name_sl}</div>
                <div className="pin-dots-row">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <span
                      key={idx}
                      className={`pin-dot ${idx < locDecks.length ? 'filled' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </button>
          );
        })}

        {selectedLocation && (
          <div className="map-bottom-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header-row">
              <div>
                <div className="sheet-tier">{selectedLocation.tier}</div>
                <div className="sheet-title">{selectedLocation.name_sl}</div>
              </div>
              <span className="sheet-sub">{locationDecks.length}/5 podnivoa</span>
            </div>
            <div className="sublevel-pills-row">
              {locationDecks.map((d) => (
                <button
                  key={d.deck_id}
                  type="button"
                  className={`sublevel-chip ${d.deck_id === selectedDeckId ? 'active' : ''}`}
                  onClick={() => onSelectDeck(d.deck_id)}
                >
                  {d.is_closing_test ? '🏁' : d.sublevel_order} · {d.topic_sl}
                </button>
              ))}
            </div>
            {deckWords.length > 0 && (
              <button
                type="button"
                className="cta-emerald small"
                onClick={() => {
                  setDrillWordIdx(0);
                  setPreviewDrillOpen(true);
                }}
              >
                Pregledaj vježbu ({deckWords.length} riječi) →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. TABLA · SLOVNICA (Chalkboard Winding Trail + 5 Grammar Games)           */
/* -------------------------------------------------------------------------- */

const GrammarPhonePreview: React.FC<{
  levels: GrammarLevelRecord[];
  selectedLevelId: string;
  onSelectLevel: (id: string) => void;
}> = ({ levels, selectedLevelId, onSelectLevel }) => {
  const [playingStep, setPlayingStep] = useState<{
    level: GrammarLevelRecord;
    subIdx: number;
  } | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [railOrder, setRailOrder] = useState<string[]>([]);

  if (playingStep) {
    const sub = playingStep.level.payload.sublevels[playingStep.subIdx];
    const step: GrammarSublevelStep | undefined = sub?.steps[0];
    return (
      <div className="focus-sheet">
        <div className="focus-topbar">
          <button
            className="icon-btn-dark"
            onClick={() => {
              setPlayingStep(null);
              setSelectedOpt(null);
              setRailOrder([]);
            }}
          >
            <X size={16} />
          </button>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${((playingStep.subIdx + 1) / Math.max(1, playingStep.level.payload.sublevels.length)) * 100}%`,
              }}
            />
          </div>
          <span className="focus-badge">{playingStep.level.module_badge}</span>
        </div>

        {step && (
          <div className="focus-card">
            <div className="game-type-kicker">{step.type}</div>
            {step.type === 'MICRO_RULE' && (
              <>
                <div className="word-lemma small">{step.title}</div>
                <p className="rule-body">{step.rule_bs}</p>
                <div className="rule-examples">
                  {(step.examples ?? []).map((ex, i) => (
                    <div key={i} className="rule-example-box">
                      <strong>{ex.sl}</strong>
                      <span>{ex.note_bs}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {step.type === 'MORPH_SNAP' && (
              <>
                <p className="prompt-bs">{step.prompt_bs}</p>
                <div className="morph-sentence">
                  {step.stem_prefix}
                  <span className="morph-slot">{selectedOpt ?? '___'}</span>
                  {step.stem_suffix}
                </div>
                <div className="grid-2x2">
                  {(step.options ?? []).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`tile-opt ${selectedOpt === opt ? 'picked' : ''}`}
                      onClick={() => setSelectedOpt(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step.type === 'TRANSFORMER' && (
              <>
                <div className="trans-source">{step.source_sentence}</div>
                <div className="trans-arrow">↓ {step.transform_label}</div>
                <div className="morph-sentence">
                  {step.target_prefix}
                  <span className="morph-slot">{selectedOpt ?? '?'}</span>
                  {step.target_suffix}
                </div>
                <div className="chips-col">
                  {(step.options ?? []).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`tile-opt ${selectedOpt === opt ? 'picked' : ''}`}
                      onClick={() => setSelectedOpt(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step.type === 'CLITIC_RAIL' && (
              <>
                <p className="prompt-bs">{step.prompt_bs}</p>
                <div className="rail-slots">
                  {[0, 1, 2].map((slotIdx) => (
                    <div
                      key={slotIdx}
                      className={`rail-slot ${slotIdx === 1 ? 'locked' : ''}`}
                      onClick={() => {
                        if (railOrder[slotIdx]) {
                          setRailOrder(railOrder.filter((_, idx) => idx !== slotIdx));
                        }
                      }}
                    >
                      <span className="slot-tag">
                        {slotIdx + 1}. {slotIdx === 1 && <Lock size={10} />}
                      </span>
                      <span>{railOrder[slotIdx] ?? '...'}</span>
                    </div>
                  ))}
                </div>
                <div className="chips-wrap">
                  {(step.tokens ?? [])
                    .filter((t) => !railOrder.includes(t))
                    .map((tok) => (
                      <button
                        key={tok}
                        type="button"
                        className="tile-opt"
                        onClick={() => setRailOrder([...railOrder, tok])}
                      >
                        {tok}
                      </button>
                    ))}
                </div>
              </>
            )}

            {step.type === 'CLOZE_CONTEXT' && (
              <>
                <div className="situation-pill">{step.situation_label}</div>
                <div className="morph-sentence">
                  {step.sentence_prefix}
                  <span className="morph-slot">{selectedOpt ?? '______'}</span>
                  {step.sentence_suffix}
                </div>
                <p className="prompt-bs">{step.prompt_bs}</p>
                <div className="grid-2x2">
                  {(step.options ?? []).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`tile-opt ${selectedOpt === opt ? 'picked' : ''}`}
                      onClick={() => setSelectedOpt(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {selectedOpt && step.explanation_bs && (
              <div
                className={`mini-feedback ${selectedOpt === step.correct_option ? 'ok' : 'err'}`}
              >
                {selectedOpt === step.correct_option ? '✓ Tačno! ' : '✕ '}
                {step.explanation_bs}
              </div>
            )}
          </div>
        )}

        <button
          className="cta-emerald"
          onClick={() => {
            setSelectedOpt(null);
            setRailOrder([]);
            if (playingStep.subIdx + 1 < playingStep.level.payload.sublevels.length) {
              setPlayingStep({ ...playingStep, subIdx: playingStep.subIdx + 1 });
            } else {
              setPlayingStep(null);
            }
          }}
        >
          {playingStep.subIdx + 1 < playingStep.level.payload.sublevels.length
            ? 'Sljedeća igra →'
            : 'Nazad na Tablu'}
        </button>
      </div>
    );
  }

  return (
    <div className="phone-station-shell">
      <div className="station-header">
        <div>
          <div className="station-kicker">TABLA</div>
          <div className="station-title">Slovnica</div>
        </div>
        <div className="soba-pill">✕ Soba</div>
      </div>

      <div className="chalkboard-frame">
        <div className="chalkboard-scroll">
          {levels.map((lvl, idx) => {
            const isSelected = lvl.level_id === selectedLevelId;
            const alignRight = idx % 2 === 1;
            return (
              <div
                key={lvl.level_id}
                className={`chalk-node-row ${alignRight ? 'right' : 'left'}`}
                onClick={() => onSelectLevel(lvl.level_id)}
              >
                <div className={`chalk-node-circle ${isSelected ? 'active' : ''}`}>
                  {String(lvl.level_order).padStart(2, '0')}
                </div>
                <div className={`chalk-card ${isSelected ? 'active' : ''}`}>
                  <div className="chalk-badge">{lvl.module_badge}</div>
                  <div className="chalk-title">{lvl.title_sl}</div>
                  <div className="chalk-formula">{lvl.formula_badge}</div>
                  <div className="chalk-subdots">
                    {(lvl.payload.sublevels ?? []).map((sub, sIdx) => (
                      <button
                        key={sub.sublevel_order}
                        type="button"
                        className="chalk-subdot-btn"
                        title={sub.title_sl}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLevel(lvl.level_id);
                          setPlayingStep({ level: lvl, subIdx: sIdx });
                        }}
                      >
                        {sIdx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="chalk-ledge">
          <div className="chalk-sponge" />
          <div className="chalk-stick white" />
          <div className="chalk-stick yellow" />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. OKNO · PRIČE (Window View + Paper Postcards + 4-Phase Chat Bubbles)     */
/* -------------------------------------------------------------------------- */

const StoryPhonePreview: React.FC<{
  stories: StoryRecord[];
  selectedStoryId: string;
  onSelectStory: (id: string) => void;
}> = ({ stories, selectedStoryId, onSelectStory }) => {
  const [filter, setFilter] = useState<'Sve' | 'A1' | 'A2'>('Sve');
  const [inStory, setInStory] = useState(false);
  const [register, setRegister] = useState<'knjizni' | 'pogovorni'>('knjizni');
  const [cursor, setCursor] = useState(0);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const filtered =
    filter === 'Sve' ? stories : stories.filter((s) => s.cefr_level === filter);
  const activeStory =
    stories.find((s) => s.story_id === selectedStoryId) ?? stories[0] ?? null;

  const firstNpc = activeStory?.payload.dialogue_steps.find((d) => d.kind === 'npc');
  const quote = firstNpc?.pogovorni || 'Živjo! Kva boš pil?';

  if (inStory && activeStory) {
    const visibleSteps = activeStory.payload.dialogue_steps.slice(0, cursor + 1);
    return (
      <div className="story-chat-shell">
        <div
          className="story-chat-backdrop"
          style={
            activeStory.image_url
              ? { backgroundImage: `url(${activeStory.image_url})`, backgroundSize: 'cover' }
              : undefined
          }
        />
        <div className="story-chat-topbar">
          <button
            className="icon-btn-dark"
            onClick={() => {
              setInStory(false);
              setCursor(0);
            }}
          >
            <X size={16} />
          </button>
          <button
            className="register-toggle-pill"
            onClick={() => setRegister(register === 'knjizni' ? 'pogovorni' : 'knjizni')}
          >
            {register === 'knjizni' ? 'Knjižni ↔' : 'Pogovorni ↔'}
          </button>
        </div>

        <div className="story-chat-bubbles">
          {visibleSteps.map((step) => {
            if (step.kind === 'npc') {
              const showBs = revealedIds.includes(step.id);
              const text = register === 'knjizni' ? step.knjizni : step.pogovorni;
              return (
                <div key={step.id} className="bubble-npc">
                  <div className="bubble-meta">
                    <span>{step.avatar_emoji || '💬'} {step.speaker_name}</span>
                    <button
                      type="button"
                      className="eye-btn"
                      onClick={() =>
                        setRevealedIds((prev) =>
                          prev.includes(step.id)
                            ? prev.filter((x) => x !== step.id)
                            : [...prev, step.id]
                        )
                      }
                    >
                      {showBs ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>
                  <div className="bubble-text">{text}</div>
                  {showBs && <div className="bubble-bs">{step.translation_bs}</div>}
                </div>
              );
            }

            const rightOpt = step.options?.find((o) => o.is_correct);
            return (
              <div key={step.id} className="bubble-choice-box">
                <div className="choice-prompt">{step.prompt_bs}</div>
                {(step.options ?? []).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className={`choice-bubble-btn ${o.is_correct ? 'hint-ok' : ''}`}
                    onClick={() => {
                      if (o.is_correct && cursor + 1 < activeStory.payload.dialogue_steps.length) {
                        setCursor(cursor + 1);
                      }
                    }}
                  >
                    {register === 'knjizni' ? o.text_knjizni : o.text_pogovorni || o.text_knjizni}
                  </button>
                ))}
                {rightOpt && (
                  <div className="choice-hint-sub">Tačan izbor otključava sljedeću repliku</div>
                )}
              </div>
            );
          })}
        </div>

        <button
          className="cta-emerald"
          onClick={() => {
            if (cursor + 1 < activeStory.payload.dialogue_steps.length) {
              setCursor(cursor + 1);
            } else {
              setInStory(false);
              setCursor(0);
            }
          }}
        >
          {cursor + 1 < activeStory.payload.dialogue_steps.length
            ? 'Naprej →'
            : 'Završi pregled priče'}
        </button>
      </div>
    );
  }

  return (
    <div className="phone-station-shell">
      <div className="station-header">
        <div>
          <div className="station-kicker">OKNO</div>
          <div className="station-title">Stvarni susreti</div>
        </div>
        <div className="soba-pill">✕ Soba</div>
      </div>

      <div className="window-hero-viewport">
        {activeStory?.image_url ? (
          <img
            src={activeStory.image_url}
            alt={activeStory.title_sl}
            className="window-custom-img"
          />
        ) : (
          <div className={`window-vista ${activeStory?.location_theme ?? 'KAVARNA_OB_LJUBLJANICI'}`} />
        )}
        <div className="window-muntin-v" />
        <div className="window-muntin-h" />
        <div className="window-quote-pill">
          <span>💬 „{quote}“</span>
          <Volume2 size={14} />
        </div>
      </div>

      <div className="wooden-sill" />

      <div className="postcards-tray">
        <div className="postcards-filter-row">
          <div className="filter-chips">
            {(['Sve', 'A1', 'A2'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-chip ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'Sve' ? `Sve (${stories.length})` : f}
              </button>
            ))}
          </div>
          <div className="stars-counter">
            <Star size={12} fill="#E09F1F" color="#E09F1F" /> 0 / {stories.length * 3}
          </div>
        </div>

        <div className="postcards-list">
          {filtered.map((s) => {
            const isActive = s.story_id === activeStory?.story_id;
            return (
              <div
                key={s.story_id}
                className={`postcard-card ${isActive ? 'active' : ''}`}
                onClick={() => onSelectStory(s.story_id)}
              >
                <div className={`postcard-stamp ${s.location_theme}`}>
                  <span className="stamp-cefr">{s.cefr_level}</span>
                  <span className="stamp-emoji">
                    {s.location_theme === 'AVTOBUS_LPP'
                      ? '🚌'
                      : s.location_theme === 'UPRAVNA_ENOTA'
                        ? '🏛️'
                        : '☕'}
                  </span>
                </div>
                <div className="postcard-body">
                  <div className="postcard-loc">{s.location_theme.replace(/_/g, ' ')}</div>
                  <div className="postcard-title">{s.title_sl}</div>
                  <div className="postcard-desc">{s.situation_bs}</div>
                  <div className="postcard-footer">
                    <span>
                      {s.payload.dialogue_steps?.length ?? 0} koraka · ~3 min
                    </span>
                    <button
                      type="button"
                      className="postcard-cta"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStory(s.story_id);
                        setCursor(0);
                        setInStory(true);
                      }}
                    >
                      Začni zgodbo →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
