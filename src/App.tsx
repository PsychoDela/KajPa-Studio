import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Compass,
  Copy,
  ImagePlus,
  Layers,
  Lock,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  getStoredToken,
  type LearnerOverviewResponse,
  setStoredToken,
  setUnauthorizedHandler,
  studioApi,
} from './api';
import { PhonePreview } from './components/PhonePreview';
import {
  GRAMMAR_LEVEL_TEMPLATE,
  STORY_TEMPLATE,
  VOCAB_WORDS_JSON_TEMPLATE,
} from './templates';
import type {
  GrammarLevelRecord,
  StoryRecord,
  StudioPanel,
  VocabDeck,
  VocabLocation,
  VocabMap,
  VocabWord,
} from './types';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(getStoredToken()));
  const [authChecking, setAuthChecking] = useState<boolean>(() => Boolean(getStoredToken()));
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const [panel, setPanel] = useState<StudioPanel>('vocab');
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  // Vocab state
  const [maps, setMaps] = useState<VocabMap[]>([]);
  const [locations, setLocations] = useState<VocabLocation[]>([]);
  const [decks, setDecks] = useState<VocabDeck[]>([]);
  const [words, setWords] = useState<VocabWord[]>([]);

  const [selectedMapId, setSelectedMapId] = useState<string>('map_ljubljana');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [selectedDeckId, setSelectedDeckId] = useState<string>('');
  const [pinPlacementMode, setPinPlacementMode] = useState<boolean>(false);

  // Vocab editable forms
  const [mapForm, setMapForm] = useState<VocabMap>({
    map_id: 'map_ljubljana',
    map_order: 1,
    name_sl: 'Ljubljana',
    name_bs: 'Ljubljana',
    theme_key: 'ljubljana',
    image_url: '',
  });
  const [locForm, setLocForm] = useState<VocabLocation>({
    location_id: '',
    map_id: 'map_ljubljana',
    tier: 'A1',
    location_order: 1,
    name_sl: '',
    name_bs: '',
    icon_key: 'coffee',
    map_x: 0.5,
    map_y: 0.5,
  });
  const [deckForm, setDeckForm] = useState<VocabDeck>({
    deck_id: '',
    location_id: '',
    sublevel_order: 1,
    is_closing_test: false,
    tier: 'A1',
    cluster_id: '',
    cluster_order: 1,
    deck_order: 1,
    topic_sl: '',
    topic_bs: '',
    icon_key: 'book',
  });
  const [wordsJsonInput, setWordsJsonInput] = useState<string>(
    JSON.stringify(VOCAB_WORDS_JSON_TEMPLATE, null, 2)
  );

  // Grammar state
  const [grammarLevels, setGrammarLevels] = useState<GrammarLevelRecord[]>([]);
  const [selectedGrammarId, setSelectedGrammarId] = useState<string>('');
  const [grammarJsonInput, setGrammarJsonInput] = useState<string>(
    JSON.stringify(GRAMMAR_LEVEL_TEMPLATE, null, 2)
  );

  // Story state
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [selectedStoryId, setSelectedStoryId] = useState<string>('');
  const [storyJsonInput, setStoryJsonInput] = useState<string>(
    JSON.stringify(STORY_TEMPLATE, null, 2)
  );

  // Learner profile overview & TTS generator
  const [learnerOverview, setLearnerOverview] = useState<LearnerOverviewResponse | null>(null);
  const [ttsVoice, setTtsVoice] = useState<'sl-SI-PetraNeural' | 'sl-SI-RokNeural'>('sl-SI-PetraNeural');
  const [ttsBusy, setTtsBusy] = useState(false);

  // Image prompt generator
  const [promptKind, setPromptKind] = useState<'map' | 'story'>('map');
  const [promptLocation, setPromptLocation] = useState<string>('Ljubljana (Tromostovje, rijeka Ljubljanica, Ljubljanski grad)');
  const [promptCopied, setPromptCopied] = useState<boolean>(false);

  const generatedImagePrompt = useMemo(() => {
    const loc = promptLocation.trim() || '[UNESI LOKACIJU]';
    if (promptKind === 'map') {
      return `Vertical 9:16 portrait top-down illustrated city map of ${loc}, Slovenia, in a cohesive Tactile Alpine Modernism editorial illustration style. Warm alabaster parchment paper background (#F8F7F4), terracotta tiled roofs (#D96B27), muted alpine emerald green parks and trees (#1B6B5A), soft slate-blue river/water, crisp clean architectural ink outlines, subtle hand-crafted storybook cartography feel. Real-world geographic layout with clear recognizable landmarks, streets, and open plazas so UI map pins can sit cleanly on top. Strictly NO text, NO street names, NO labels, NO numbers, NO UI pins, NO borders or frames, flat even warm daylight lighting.`;
    }
    return `Vertical 9:16 portrait editorial cartoon illustration of ${loc}, Slovenia, viewed from eye level in a warm Tactile Alpine Modernism storybook style. Semi-flat illustrated architecture with crisp subtle ink outlines, warm alabaster and limestone facades (#F8F7F4), terracotta accents (#D96B27), alpine emerald foliage (#1B6B5A), soft golden morning sunlight and gentle atmospheric depth. Clean, uncluttered composition suitable as a mobile app story background behind chat bubbles. Strictly NO text, NO signs with readable words, NO speech bubbles, NO UI elements, NO watermarks.`;
  }, [promptKind, promptLocation]);

  const handleCopyImagePrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedImagePrompt);
      setPromptCopied(true);
      notify('ok', 'Prompt za generisanje slike kopiran!');
      window.setTimeout(() => setPromptCopied(false), 2000);
    } catch {
      notify('err', 'Nije moguće automatski kopirati — označi tekst i kopiraj ručno.');
    }
  };

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusBanner({ type, text });
    window.setTimeout(() => setStatusBanner(null), 4500);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [vocab, gram, st, overview] = await Promise.all([
        studioApi.getVocabCatalog(),
        studioApi.getGrammarLevels(),
        studioApi.getStories(),
        studioApi.getLearnerOverview().catch(() => null),
      ]);
      if (overview) setLearnerOverview(overview);

      setMaps(vocab.maps);
      setLocations(vocab.locations);
      setDecks(vocab.decks);
      setWords(vocab.words);

      if (vocab.maps.length > 0) {
        const firstMap = vocab.maps.find((m) => m.map_id === selectedMapId) ?? vocab.maps[0];
        setSelectedMapId(firstMap.map_id);
        setMapForm(firstMap);

        const firstLoc =
          vocab.locations.find((l) => l.map_id === firstMap.map_id) ?? vocab.locations[0];
        if (firstLoc) {
          setSelectedLocationId(firstLoc.location_id);
          setLocForm(firstLoc);
          const firstDeck = vocab.decks.find((d) => d.location_id === firstLoc.location_id);
          if (firstDeck) {
            setSelectedDeckId(firstDeck.deck_id);
            setDeckForm(firstDeck);
            const dw = vocab.words.filter((w) => w.deck_id === firstDeck.deck_id);
            if (dw.length > 0) setWordsJsonInput(JSON.stringify(dw, null, 2));
          }
        }
      }

      const loadedGram =
        gram.levels.length > 0 ? gram.levels : [GRAMMAR_LEVEL_TEMPLATE];
      setGrammarLevels(loadedGram);
      setSelectedGrammarId(loadedGram[0].level_id);
      setGrammarJsonInput(JSON.stringify(loadedGram[0], null, 2));

      const loadedStories = st.stories.length > 0 ? st.stories : [STORY_TEMPLATE];
      setStories(loadedStories);
      setSelectedStoryId(loadedStories[0].story_id);
      setStoryJsonInput(JSON.stringify(loadedStories[0], null, 2));
    } catch (e: unknown) {
      notify('err', e instanceof Error ? e.message : 'Greška pri učitavanju iz baze.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setIsAuthenticated(false);
    });
    if (!getStoredToken()) {
      setAuthChecking(false);
      return;
    }
    studioApi
      .verifySession()
      .then(() => {
        setIsAuthenticated(true);
        loadAll();
      })
      .catch(() => {
        setStoredToken(null);
        setIsAuthenticated(false);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      await studioApi.login(passwordInput);
      setPasswordInput('');
      setIsAuthenticated(true);
      await loadAll();
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : 'Pogrešna šifra.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    setIsAuthenticated(false);
  };

  const activeMap = useMemo(
    () => maps.find((m) => m.map_id === selectedMapId) ?? mapForm,
    [maps, selectedMapId, mapForm]
  );

  const mapLocations = useMemo(
    () => locations.filter((l) => l.map_id === selectedMapId),
    [locations, selectedMapId]
  );

  const parsedGrammarPreview = useMemo(() => {
    try {
      const parsed = JSON.parse(grammarJsonInput) as GrammarLevelRecord;
      if (parsed && parsed.level_id && parsed.payload?.sublevels) {
        const others = grammarLevels.filter((g) => g.level_id !== parsed.level_id);
        return [...others, parsed].sort((a, b) => a.level_order - b.level_order);
      }
    } catch {
      // ignore invalid live JSON
    }
    return grammarLevels;
  }, [grammarJsonInput, grammarLevels]);

  const parsedStoriesPreview = useMemo(() => {
    try {
      const parsed = JSON.parse(storyJsonInput) as StoryRecord;
      if (parsed && parsed.story_id && parsed.payload?.dialogue_steps) {
        const others = stories.filter((s) => s.story_id !== parsed.story_id);
        return [...others, parsed].sort((a, b) => a.story_order - b.story_order);
      }
    } catch {
      // ignore invalid live JSON
    }
    return stories;
  }, [storyJsonInput, stories]);

  const handleSelectLocation = (locId: string) => {
    setPinPlacementMode(false);
    setSelectedLocationId(locId);
    const found = locations.find((l) => l.location_id === locId);
    if (found) setLocForm(found);
    const locDecks = decks.filter((d) => d.location_id === locId);
    if (locDecks[0]) {
      handleSelectDeck(locDecks[0].deck_id);
    } else {
      setSelectedDeckId('');
      setDeckForm({
        deck_id: `${locId}_sub1`,
        location_id: locId,
        sublevel_order: 1,
        is_closing_test: false,
        tier: found?.tier ?? 'A1',
        cluster_id: locId,
        cluster_order: found?.location_order ?? 1,
        deck_order: 1,
        topic_sl: '',
        topic_bs: '',
        icon_key: found?.icon_key ?? 'book',
      });
    }
  };

  const handleSelectDeck = (deckId: string) => {
    setPinPlacementMode(false);
    setSelectedDeckId(deckId);
    const found = decks.find((d) => d.deck_id === deckId);
    if (found) setDeckForm(found);
    const dw = words.filter((w) => w.deck_id === deckId);
    if (dw.length > 0) {
      setWordsJsonInput(JSON.stringify(dw, null, 2));
    }
  };

  const handleMapUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await studioApi.uploadImage(file, 'maps');
      setMapForm((prev) => ({ ...prev, image_url: url }));
      notify('ok', `Slika mape uploadana: ${url}`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Greška pri uploadu slike.');
    }
  };

  const handleStoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await studioApi.uploadImage(file, 'stories');
      const parsed = JSON.parse(storyJsonInput) as StoryRecord;
      parsed.image_url = url;
      setStoryJsonInput(JSON.stringify(parsed, null, 2));
      notify('ok', `Slika lokacije uploadana: ${url}`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Greška pri uploadu slike.');
    }
  };

  const handleSaveMap = async () => {
    try {
      const saved = await studioApi.saveMap(mapForm);
      setMaps((prev) => [...prev.filter((m) => m.map_id !== saved.map_id), saved]);
      setSelectedMapId(saved.map_id);
      notify('ok', `Mapa "${saved.name_sl}" sačuvana u Oracle bazu!`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Greška pri snimanju mape.');
    }
  };

  const handleSaveLocation = async () => {
    try {
      const targetMapId = (selectedMapId || mapForm.map_id || 'map_ljubljana').trim();
      // Ako mapa još nije sačuvana u Oracle bazi, automatski je prvo sačuvaj da FK ne pukne (500)
      if (!maps.some((m) => m.map_id === targetMapId)) {
        const mapToSave: VocabMap = {
          ...mapForm,
          map_id: targetMapId,
          name_sl: mapForm.name_sl.trim() || 'Ljubljana',
          name_bs: mapForm.name_bs.trim() || mapForm.name_sl.trim() || 'Ljubljana',
        };
        const savedMap = await studioApi.saveMap(mapToSave);
        setMaps((prev) => [...prev.filter((m) => m.map_id !== savedMap.map_id), savedMap]);
        setSelectedMapId(savedMap.map_id);
      }

      const payload = { ...locForm, map_id: targetMapId };
      const saved = await studioApi.saveLocation(payload);
      setLocations((prev) => [
        ...prev.filter((l) => l.location_id !== saved.location_id),
        saved,
      ]);
      setSelectedLocationId(saved.location_id);
      setDeckForm((prev) => ({
        ...prev,
        location_id: saved.location_id,
        cluster_id: saved.location_id,
      }));
      setPinPlacementMode(false);
      notify('ok', `Pin "${saved.name_sl}" sačuvan na (${saved.map_x}, ${saved.map_y})!`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Greška pri snimanju pina.');
    }
  };

  const handleSaveDeckAndWords = async () => {
    try {
      const resolvedLocationId = (
        selectedLocationId ||
        deckForm.location_id ||
        locForm.location_id ||
        mapLocations[0]?.location_id ||
        ''
      ).trim();
      const resolvedDeckId = deckForm.deck_id.trim();
      const resolvedTopicSl = deckForm.topic_sl.trim();

      if (!resolvedLocationId) {
        notify('err', 'Prvo sačuvaj ili odaberi Lokaciju (pin) u koraku 2.');
        return;
      }
      if (!resolvedDeckId) {
        notify('err', 'Unesi Deck ID u koraku 3 (npr. center_sub1).');
        return;
      }
      if (!resolvedTopicSl) {
        notify('err', 'Unesi Temu (SL) u koraku 3.');
        return;
      }

      const deckPayload: VocabDeck = {
        ...deckForm,
        deck_id: resolvedDeckId,
        topic_sl: resolvedTopicSl,
        topic_bs: deckForm.topic_bs.trim() || resolvedTopicSl,
        location_id: resolvedLocationId,
        cluster_id: deckForm.cluster_id.trim() || resolvedLocationId,
      };
      const savedDeck = await studioApi.saveDeck(deckPayload);
      setDecks((prev) => [...prev.filter((d) => d.deck_id !== savedDeck.deck_id), savedDeck]);
      setSelectedDeckId(savedDeck.deck_id);

      const rawWords = JSON.parse(wordsJsonInput) as Partial<VocabWord>[];
      if (!Array.isArray(rawWords)) throw new Error('JSON za riječi mora biti niz [...]');
      const normalizedWords: VocabWord[] = rawWords.map((w, idx) => ({
        word_id: w.word_id || `${savedDeck.deck_id}_w${idx + 1}`,
        deck_id: savedDeck.deck_id,
        word_order: w.word_order || idx + 1,
        sloleks_id: w.sloleks_id || '',
        lemma: w.lemma || '',
        gender: (w.gender as VocabWord['gender']) || '',
        pogovorni_variant: w.pogovorni_variant || '',
        collocation_sl: w.collocation_sl || '',
        gloss_bs: w.gloss_bs || '',
        trap_note_bs: w.trap_note_bs || '',
        audio_path: w.audio_path || '',
      }));

      if (normalizedWords.length > 0) {
        await studioApi.saveWordsBulk(normalizedWords);
        setWords((prev) => [
          ...prev.filter((w) => w.deck_id !== savedDeck.deck_id),
          ...normalizedWords,
        ]);
      }
      notify(
        'ok',
        `Podnivo "${savedDeck.topic_sl}" i ${normalizedWords.length} riječi sačuvani!`
      );
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Greška pri snimanju sklopa/riječi.');
    }
  };

  const handleSaveGrammar = async () => {
    try {
      const parsed = JSON.parse(grammarJsonInput) as GrammarLevelRecord;
      const saved = await studioApi.saveGrammarLevel(parsed);
      setGrammarLevels((prev) =>
        [...prev.filter((g) => g.level_id !== saved.level_id), saved].sort(
          (a, b) => a.level_order - b.level_order
        )
      );
      setSelectedGrammarId(saved.level_id);
      notify('ok', `Gramatički nivo "${saved.title_sl}" sačuvan u bazu!`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Neispravan JSON ili greška servera.');
    }
  };

  const wordsJsonCheck = useMemo(() => {
    try {
      const arr = JSON.parse(wordsJsonInput);
      if (!Array.isArray(arr)) return { ok: false, label: 'Mora biti JSON niz [...]' };
      return { ok: true, label: `✓ Validan JSON (${arr.length} riječi)` };
    } catch (e: unknown) {
      return { ok: false, label: e instanceof Error ? e.message : 'Neispravan JSON' };
    }
  }, [wordsJsonInput]);

  const grammarJsonCheck = useMemo(() => {
    try {
      const g = JSON.parse(grammarJsonInput) as GrammarLevelRecord;
      if (!g.level_id || !Array.isArray(g.payload?.sublevels)) {
        return { ok: false, label: 'Nedostaje level_id ili payload.sublevels' };
      }
      return { ok: true, label: `✓ Validan JSON (${g.payload.sublevels.length} podnivoa)` };
    } catch (e: unknown) {
      return { ok: false, label: e instanceof Error ? e.message : 'Neispravan JSON' };
    }
  }, [grammarJsonInput]);

  const storyJsonCheck = useMemo(() => {
    try {
      const s = JSON.parse(storyJsonInput) as StoryRecord;
      if (!s.story_id || !Array.isArray(s.payload?.dialogue_steps)) {
        return { ok: false, label: 'Nedostaje story_id ili payload.dialogue_steps' };
      }
      return {
        ok: true,
        label: `✓ Validan JSON (${s.payload.dialogue_steps.length} replika · ${s.payload.quiz_questions?.length ?? 0} pitanja)`,
      };
    } catch (e: unknown) {
      return { ok: false, label: e instanceof Error ? e.message : 'Neispravan JSON' };
    }
  }, [storyJsonInput]);

  const handleGenerateSmartTemplate = () => {
    const diff = learnerOverview?.difficult_words ?? [];
    const known = learnerOverview?.known_words ?? [];

    if (panel === 'vocab') {
      const seed = (diff.length > 0 ? diff : known).slice(0, 6);
      if (seed.length === 0) {
        setWordsJsonInput(JSON.stringify(VOCAB_WORDS_JSON_TEMPLATE, null, 2));
        notify('ok', 'Ubačen osnovni JSON šablon (još nema zabilježenih riječi korisnika).');
        return;
      }
      const generated = seed.map((item, idx) => {
        const full = words.find((w) => w.word_id === item.word_id);
        return {
          word_id: `${deckForm.deck_id || 'custom'}_rev_${idx + 1}`,
          word_order: idx + 1,
          sloleks_id: full?.sloleks_id ?? '',
          lemma: item.lemma,
          gender: full?.gender ?? '',
          pogovorni_variant: full?.pogovorni_variant ?? '',
          collocation_sl: full?.collocation_sl || `Prosim, ponovimo besedo ${item.lemma}.`,
          gloss_bs: item.gloss_bs || full?.gloss_bs || '',
          trap_note_bs: full?.trap_note_bs || 'Fokusirano ponavljanje iz tvog profila znanja.',
          audio_path: full?.audio_path ?? '',
        };
      });
      setWordsJsonInput(JSON.stringify(generated, null, 2));
      notify('ok', `Generisan podnivo od ${generated.length} teških/naučenih riječi iz baze!`);
    } else if (panel === 'stories') {
      const knownList = known.slice(0, 4).map((k) => k.lemma).join(', ') || 'kava, voda, račun';
      const targetTrap = diff[0]?.lemma || 'kavo';
      const customStory: StoryRecord = {
        ...STORY_TEMPLATE,
        story_id: `story_adaptive_${Date.now().toString().slice(-4)}`,
        story_order: stories.length + 1,
        title_sl: `Utrjevanje: ${targetTrap}`,
        situation_bs: `Adaptivna priča koja podrazumijeva poznate riječi (${knownList}) i uvježbava "${targetTrap}".`,
      };
      setSelectedStoryId(customStory.story_id);
      setStoryJsonInput(JSON.stringify(customStory, null, 2));
      notify('ok', 'Generisan adaptivni šablon priče prema naučenim riječima!');
    } else {
      const copy: GrammarLevelRecord = {
        ...GRAMMAR_LEVEL_TEMPLATE,
        level_id: `gram_adaptive_${Date.now().toString().slice(-4)}`,
        level_order: grammarLevels.length + 1,
        subtitle_bs:
          diff.length > 0
            ? `Ciljana vježba za riječi s poteškoćama: ${diff.slice(0, 3).map((d) => d.lemma).join(', ')}`
            : GRAMMAR_LEVEL_TEMPLATE.subtitle_bs,
      };
      setSelectedGrammarId(copy.level_id);
      setGrammarJsonInput(JSON.stringify(copy, null, 2));
      notify('ok', 'Generisan adaptivni gramatički šablon!');
    }
  };

  const handleBatchGenerateWordTTS = async () => {
    setTtsBusy(true);
    try {
      const arr = JSON.parse(wordsJsonInput) as Partial<VocabWord>[];
      if (!Array.isArray(arr)) throw new Error('JSON za riječi mora biti niz.');
      let count = 0;
      const updated: Partial<VocabWord>[] = [];
      for (const item of arr) {
        const spokenText = (item.collocation_sl || item.lemma || '').trim();
        if (spokenText && !item.audio_path) {
          const res = await studioApi.generateTTS(spokenText, ttsVoice);
          updated.push({ ...item, audio_path: res.url });
          count++;
        } else {
          updated.push(item);
        }
      }
      setWordsJsonInput(JSON.stringify(updated, null, 2));
      notify('ok', `Generisano ${count} slovenskih .mp3 izgovora (${ttsVoice})!`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Greška pri TTS generisanju.');
    } finally {
      setTtsBusy(false);
    }
  };

  const handleBatchGenerateStoryTTS = async () => {
    setTtsBusy(true);
    try {
      const parsed = JSON.parse(storyJsonInput) as StoryRecord;
      if (!parsed || !Array.isArray(parsed.payload?.dialogue_steps)) {
        throw new Error('Neispravan JSON priče (nedostaje payload.dialogue_steps).');
      }
      let count = 0;
      const updatedSteps = [];
      for (const step of parsed.payload.dialogue_steps) {
        const nextStep: Record<string, unknown> = { ...step };
        if (step.kind === 'choice' && Array.isArray(step.options)) {
          const updatedOpts = [];
          for (const opt of step.options) {
            const nextOpt: Record<string, unknown> = { ...opt };
            if (opt.is_correct && opt.text_knjizni && !nextOpt.audio_path) {
              const res = await studioApi.generateTTS(opt.text_knjizni, ttsVoice);
              nextOpt.audio_path = res.url;
              count++;
            }
            updatedOpts.push(nextOpt);
          }
          nextStep.options = updatedOpts;
        } else {
          const knj = (step.knjizni || '').trim();
          const pog = (step.pogovorni || '').trim();
          if (knj && !nextStep.audio_path) {
            const res = await studioApi.generateTTS(knj, ttsVoice);
            nextStep.audio_path = res.url;
            count++;
          }
          if (pog && pog !== knj && !nextStep.audio_pogovorni_path) {
            const res = await studioApi.generateTTS(pog, ttsVoice);
            nextStep.audio_pogovorni_path = res.url;
            count++;
          }
        }
        updatedSteps.push(nextStep);
      }
      const nextStory = {
        ...parsed,
        payload: {
          ...parsed.payload,
          dialogue_steps: updatedSteps,
        },
      };
      setStoryJsonInput(JSON.stringify(nextStory, null, 2));
      notify('ok', `Generisano ${count} slovenskih .mp3 izgovora za priču (${ttsVoice})!`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Greška pri TTS generisanju za priču.');
    } finally {
      setTtsBusy(false);
    }
  };

  const handleSaveStory = async () => {
    try {
      const parsed = JSON.parse(storyJsonInput) as StoryRecord;
      const saved = await studioApi.saveStory(parsed);
      setStories((prev) =>
        [...prev.filter((s) => s.story_id !== saved.story_id), saved].sort(
          (a, b) => a.story_order - b.story_order
        )
      );
      setSelectedStoryId(saved.story_id);
      notify('ok', `Priča "${saved.title_sl}" sačuvana u bazu!`);
    } catch (err: unknown) {
      notify('err', err instanceof Error ? err.message : 'Neispravan JSON ili greška servera.');
    }
  };

  if (authChecking) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="brand-logo large">K</div>
          <h2>KajPa? Studio</h2>
          <p className="login-sub">Provjeravam sesiju...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="login-screen">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="brand-logo large">K</div>
          <h2>KajPa? Studio</h2>
          <p className="login-sub">Unesi šifru za uređivanje nivoa i baze</p>
          <div className="login-input-wrap">
            <Lock size={16} className="login-icon" />
            <input
              type="password"
              placeholder="Šifra za Studio"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              autoFocus
              required
            />
          </div>
          {loginError && <div className="login-error">{loginError}</div>}
          <button type="submit" className="btn-primary full" disabled={loginBusy}>
            {loginBusy ? 'Otključavam...' : 'Otključaj Studio'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="studio-root">
      <header className="studio-topbar">
        <div className="brand-wrap">
          <div className="brand-logo">K</div>
          <div>
            <div className="brand-title">KajPa? Studio</div>
            <div className="brand-sub">Kreator nivoa · api.farisdelic.dev/kajpa</div>
          </div>
        </div>

        <nav className="panel-tabs">
          <button
            type="button"
            className={`panel-tab ${panel === 'vocab' ? 'active' : ''}`}
            onClick={() => {
              setPanel('vocab');
              setPromptKind('map');
            }}
          >
            <Compass size={16} /> <span className="tab-label">Miza · Rječnik</span>
          </button>
          <button
            type="button"
            className={`panel-tab ${panel === 'grammar' ? 'active' : ''}`}
            onClick={() => setPanel('grammar')}
          >
            <Layers size={16} /> <span className="tab-label">Tabla · Slovnica</span>
          </button>
          <button
            type="button"
            className={`panel-tab ${panel === 'stories' ? 'active' : ''}`}
            onClick={() => {
              setPanel('stories');
              setPromptKind('story');
            }}
          >
            <BookOpen size={16} /> <span className="tab-label">Okno · Priče</span>
          </button>
        </nav>

        <div className="head-actions">
          <button type="button" className="refresh-btn" onClick={loadAll} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : undefined} />{' '}
            <span className="btn-label">{loading ? 'Učitavam...' : 'Osvježi bazu'}</span>
          </button>
          <button type="button" className="refresh-btn" onClick={handleLogout} title="Zaključaj Studio">
            <LogOut size={15} /> <span className="btn-label">Odjava</span>
          </button>
        </div>
      </header>

      {statusBanner && (
        <div className={`status-toast ${statusBanner.type}`}>
          <CheckCircle2 size={16} /> {statusBanner.text}
        </div>
      )}

      <main className="studio-workspace">
        <section className="editor-pane">
          {/* PROFIL ZNANJA IZ BAZE & PAMETNI GENERATOR */}
          <div className="editor-card learner-card">
            <div className="card-head">
              <div>
                <h3>Profil znanja korisnika ({learnerOverview?.total_learners ?? 0} naloga)</h3>
                <div className="brand-sub">
                  Podrazumijevaj naučene riječi i automatski pojačaj riječi s kojima korisnik ima teškoće
                </div>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={handleGenerateSmartTemplate}
              >
                <Sparkles size={14} /> Sastavi šablon iz profila znanja
              </button>
            </div>
            <div className="learner-pills-grid">
              <div>
                <span className="pill-group-title">
                  ✓ Naučene riječi ({learnerOverview?.known_words.length ?? 0}):
                </span>
                <div className="mini-pills">
                  {(learnerOverview?.known_words ?? []).slice(0, 10).map((w) => (
                    <span key={w.word_id} className="word-stat-pill known" title={w.gloss_bs}>
                      {w.lemma}
                    </span>
                  ))}
                  {(learnerOverview?.known_words.length ?? 0) === 0 && (
                    <span className="empty-stat">Nema još sinhronizovanih riječi</span>
                  )}
                </div>
              </div>
              <div>
                <span className="pill-group-title">
                  ⚠ Teške riječi / greške ({learnerOverview?.difficult_words.length ?? 0}):
                </span>
                <div className="mini-pills">
                  {(learnerOverview?.difficult_words ?? []).slice(0, 10).map((w) => (
                    <span key={w.word_id} className="word-stat-pill trap" title={w.gloss_bs}>
                      {w.lemma} ({w.lapse_count}x)
                    </span>
                  ))}
                  {(learnerOverview?.difficult_words.length ?? 0) === 0 && (
                    <span className="empty-stat">Nema zabilježenih zamki</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* GENERATOR PROMPTA ZA SLIKE */}
          {(panel === 'vocab' || panel === 'stories') && (
            <div className="editor-card prompt-helper-card">
              <div className="card-head">
                <div>
                  <h3>Prompt za generisanje slike (KajPa? stil)</h3>
                  <div className="brand-sub">
                    Upiši lokaciju i kopiraj gotov prompt za mapu ili pozadinu priče
                  </div>
                </div>
                <div className="head-actions">
                  <button
                    type="button"
                    className={`btn-outline ${promptKind === 'map' ? 'active-pin' : ''}`}
                    onClick={() => setPromptKind('map')}
                  >
                    🗺️ Mapa grada
                  </button>
                  <button
                    type="button"
                    className={`btn-outline ${promptKind === 'story' ? 'active-pin' : ''}`}
                    onClick={() => setPromptKind('story')}
                  >
                    🪟 Scena priče
                  </button>
                </div>
              </div>
              <div className="prompt-input-row">
                <label className="prompt-loc-field">
                  Lokacija koju želiš generisati
                  <input
                    value={promptLocation}
                    onChange={(e) => setPromptLocation(e.target.value)}
                    placeholder="npr. Bledsko jezero, Maribor Lent, Kavarna ob Ljubljanici..."
                  />
                </label>
                <button
                  type="button"
                  className="btn-primary prompt-copy-btn"
                  onClick={handleCopyImagePrompt}
                >
                  {promptCopied ? <Check size={15} /> : <Copy size={15} />}
                  {promptCopied ? 'Kopirano!' : 'Kopiraj prompt'}
                </button>
              </div>
              <textarea
                readOnly
                rows={4}
                className="prompt-preview-box"
                value={generatedImagePrompt}
                onFocus={(e) => e.currentTarget.select()}
              />
            </div>
          )}

          {panel === 'vocab' && (
            <div className="editor-stack">
              {/* 1. MAPA */}
              <div className="editor-card">
                <div className="card-head">
                  <h3>1. Mapa (Regija)</h3>
                  <div className="head-actions">
                    <select
                      value={selectedMapId}
                      onChange={(e) => {
                        const m = maps.find((x) => x.map_id === e.target.value);
                        setSelectedMapId(e.target.value);
                        if (m) setMapForm(m);
                      }}
                    >
                      {maps.length === 0 && (
                        <option value={mapForm.map_id}>Nova mapa ({mapForm.map_id})</option>
                      )}
                      {maps.map((m) => (
                        <option key={m.map_id} value={m.map_id}>
                          {m.name_sl} ({m.map_id})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        const newId = `map_${Date.now().toString().slice(-4)}`;
                        setSelectedMapId(newId);
                        setMapForm({
                          map_id: newId,
                          map_order: maps.length + 1,
                          name_sl: '',
                          name_bs: '',
                          theme_key: 'custom',
                          image_url: '',
                        });
                      }}
                    >
                      <Plus size={14} /> Nova mapa
                    </button>
                  </div>
                </div>
                <div className="form-grid-2">
                  <label>
                    Map ID
                    <input
                      value={mapForm.map_id}
                      onChange={(e) => setMapForm({ ...mapForm, map_id: e.target.value })}
                    />
                  </label>
                  <label>
                    Naziv (SL)
                    <input
                      value={mapForm.name_sl}
                      onChange={(e) => setMapForm({ ...mapForm, name_sl: e.target.value })}
                    />
                  </label>
                  <label>
                    Redoslijed
                    <input
                      type="number"
                      value={mapForm.map_order}
                      onChange={(e) =>
                        setMapForm({ ...mapForm, map_order: Number(e.target.value) || 1 })
                      }
                    />
                  </label>
                  <label>
                    Slika mape (Upload)
                    <div className="upload-row">
                      <label className="upload-btn">
                        <Upload size={14} /> Upload sliku
                        <input type="file" accept="image/*" hidden onChange={handleMapUpload} />
                      </label>
                      {mapForm.image_url && <span className="url-chip">✓ Slika</span>}
                    </div>
                  </label>
                </div>
                <div className="card-actions">
                  <button type="button" className="btn-primary" onClick={handleSaveMap}>
                    <Save size={15} /> Sačuvaj mapu
                  </button>
                </div>
              </div>

              {/* 2. LOKACIJE / PINOVI NA MAPI */}
              <div className="editor-card">
                <div className="card-head">
                  <h3>2. Lokacija & Pin na mapi</h3>
                  <div className="head-actions">
                    <button
                      type="button"
                      className={`btn-outline ${pinPlacementMode ? 'active-pin' : ''}`}
                      onClick={() => setPinPlacementMode((p) => !p)}
                    >
                      <MapPin size={14} />{' '}
                      {pinPlacementMode ? 'Klikni na mapu desno...' : 'Postavi pin na mapu'}
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        const newId = `loc_custom_${Date.now().toString().slice(-4)}`;
                        setSelectedLocationId(newId);
                        setLocForm({
                          location_id: newId,
                          map_id: selectedMapId,
                          tier: 'A1',
                          location_order: mapLocations.length + 1,
                          name_sl: 'Nova lokacija',
                          name_bs: 'Nova lokacija',
                          icon_key: 'coffee',
                          map_x: 0.5,
                          map_y: 0.5,
                        });
                        setPinPlacementMode(true);
                      }}
                    >
                      <Plus size={14} /> Novi pin
                    </button>
                  </div>
                </div>

                <div className="form-grid-3">
                  <label>
                    Location ID
                    <input
                      value={locForm.location_id}
                      onChange={(e) => setLocForm({ ...locForm, location_id: e.target.value })}
                    />
                  </label>
                  <label>
                    Naziv (SL)
                    <input
                      value={locForm.name_sl}
                      onChange={(e) => setLocForm({ ...locForm, name_sl: e.target.value })}
                    />
                  </label>
                  <label>
                    Naziv (BS)
                    <input
                      value={locForm.name_bs}
                      onChange={(e) => setLocForm({ ...locForm, name_bs: e.target.value })}
                    />
                  </label>
                  <label>
                    CEFR Tier
                    <select
                      value={locForm.tier}
                      onChange={(e) =>
                        setLocForm({
                          ...locForm,
                          tier: e.target.value as VocabLocation['tier'],
                        })
                      }
                    >
                      <option value="A1">A1</option>
                      <option value="A2">A2</option>
                      <option value="B1">B1</option>
                      <option value="SPECIAL">SPECIAL</option>
                    </select>
                  </label>
                  <label>
                    Ikonica pina
                    <select
                      value={locForm.icon_key}
                      onChange={(e) => setLocForm({ ...locForm, icon_key: e.target.value })}
                    >
                      <option value="coffee">☕ Kavarna (coffee)</option>
                      <option value="bus">🚌 Prevoz (bus)</option>
                      <option value="shop">🛒 Trgovina (shop)</option>
                      <option value="landmark">🏛️ Upravna (landmark)</option>
                      <option value="hospital">🏥 Zdravstvo (hospital)</option>
                      <option value="pin">📍 Opći pin (pin)</option>
                    </select>
                  </label>
                  <label>
                    Koordinate (X / Y)
                    <input
                      readOnly
                      value={`${locForm.map_x} , ${locForm.map_y}`}
                    />
                  </label>
                </div>

                <div className="card-actions">
                  <button type="button" className="btn-primary" onClick={handleSaveLocation}>
                    <Save size={15} /> Sačuvaj pin lokacije
                  </button>
                  {locForm.location_id && (
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={async () => {
                        await studioApi.deleteLocation(locForm.location_id);
                        setLocations((prev) =>
                          prev.filter((l) => l.location_id !== locForm.location_id)
                        );
                        notify('ok', 'Lokacija obrisana.');
                      }}
                    >
                      <Trash2 size={14} /> Obriši
                    </button>
                  )}
                </div>
              </div>

              {/* 3. PODNIVO + ZALIJEPI JSON ZA RIJEČI */}
              <div className="editor-card">
                <div className="card-head">
                  <h3>3. Podnivo (1–5) & Riječi (JSON)</h3>
                  <div className="head-actions">
                    <select
                      value={ttsVoice}
                      onChange={(e) =>
                        setTtsVoice(e.target.value as 'sl-SI-PetraNeural' | 'sl-SI-RokNeural')
                      }
                    >
                      <option value="sl-SI-PetraNeural">Petra (SL ženski)</option>
                      <option value="sl-SI-RokNeural">Rok (SL muški)</option>
                    </select>
                    <button
                      type="button"
                      className="btn-outline"
                      disabled={ttsBusy || !wordsJsonCheck.ok}
                      onClick={handleBatchGenerateWordTTS}
                    >
                      <Volume2 size={14} /> {ttsBusy ? 'Generišem MP3...' : 'Generiši TTS (.mp3)'}
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        const locId = selectedLocationId || locForm.location_id || 'loc_1';
                        const locDecksCount = decks.filter((d) => d.location_id === locId).length;
                        const nextOrder = Math.min(locDecksCount + 1, 5);
                        const newDeckId = `${locId}_sub${nextOrder}`;
                        setSelectedDeckId(newDeckId);
                        setDeckForm({
                          deck_id: newDeckId,
                          location_id: locId,
                          sublevel_order: nextOrder,
                          is_closing_test: false,
                          tier: locForm.tier || 'A1',
                          cluster_id: locId,
                          cluster_order: locForm.location_order || 1,
                          deck_order: nextOrder,
                          topic_sl: '',
                          topic_bs: '',
                          icon_key: locForm.icon_key || 'book',
                        });
                      }}
                    >
                      <Plus size={14} /> Novi podnivo
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() =>
                        setWordsJsonInput(JSON.stringify(VOCAB_WORDS_JSON_TEMPLATE, null, 2))
                      }
                    >
                      <ClipboardPaste size={14} /> Ubaci JSON šablon
                    </button>
                  </div>
                </div>
                <div className="form-grid-3">
                  <label>
                    Lokacija (Pin)
                    <select
                      value={selectedLocationId || deckForm.location_id || mapLocations[0]?.location_id || ''}
                      onChange={(e) => {
                        const locId = e.target.value;
                        setSelectedLocationId(locId);
                        setDeckForm((prev) => ({ ...prev, location_id: locId, cluster_id: locId }));
                      }}
                    >
                      {mapLocations.length === 0 && (
                        <option value="">— Prvo sačuvaj pin u koraku 2 —</option>
                      )}
                      {mapLocations.map((l) => (
                        <option key={l.location_id} value={l.location_id}>
                          {l.name_sl} ({l.location_id})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Deck ID
                    <input
                      value={deckForm.deck_id}
                      placeholder="npr. center_sub1"
                      onChange={(e) => setDeckForm({ ...deckForm, deck_id: e.target.value })}
                    />
                  </label>
                  <label>
                    Tema (SL)
                    <input
                      value={deckForm.topic_sl}
                      placeholder="npr. Pozdravi in vljudnost"
                      onChange={(e) => setDeckForm({ ...deckForm, topic_sl: e.target.value })}
                    />
                  </label>
                  <label>
                    Tema (BS)
                    <input
                      value={deckForm.topic_bs}
                      placeholder="npr. Pozdravi i ljubaznost"
                      onChange={(e) => setDeckForm({ ...deckForm, topic_bs: e.target.value })}
                    />
                  </label>
                  <label>
                    Podnivo (1–5)
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={deckForm.sublevel_order}
                      onChange={(e) =>
                        setDeckForm({
                          ...deckForm,
                          sublevel_order: Number(e.target.value) || 1,
                        })
                      }
                    />
                  </label>
                </div>
                <label className="json-label">
                  <span className="json-header-row">
                    <span>Zalijepi JSON niz riječi za ovaj podnivo:</span>
                    <span className={`json-badge ${wordsJsonCheck.ok ? 'ok' : 'err'}`}>
                      {wordsJsonCheck.label}
                    </span>
                  </span>
                  <textarea
                    rows={10}
                    className="json-editor"
                    value={wordsJsonInput}
                    onChange={(e) => setWordsJsonInput(e.target.value)}
                  />
                </label>
                <div className="card-actions">
                  <button type="button" className="btn-primary" onClick={handleSaveDeckAndWords}>
                    <Save size={15} /> Sačuvaj podnivo & riječi u Oracle
                  </button>
                </div>
              </div>
            </div>
          )}

          {panel === 'grammar' && (
            <div className="editor-card full-card">
              <div className="card-head">
                <h3>Tabla · Gramatički nivo (5 podnivoa / 5 igara)</h3>
                <div className="head-actions">
                  <select
                    value={selectedGrammarId}
                    onChange={(e) => {
                      const g = grammarLevels.find((x) => x.level_id === e.target.value);
                      setSelectedGrammarId(e.target.value);
                      if (g) setGrammarJsonInput(JSON.stringify(g, null, 2));
                    }}
                  >
                    {grammarLevels.map((g) => (
                      <option key={g.level_id} value={g.level_id}>
                        {String(g.level_order).padStart(2, '0')} · {g.title_sl}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      const copy = {
                        ...GRAMMAR_LEVEL_TEMPLATE,
                        level_id: `gram_${Date.now().toString().slice(-4)}`,
                        level_order: grammarLevels.length + 1,
                      };
                      setSelectedGrammarId(copy.level_id);
                      setGrammarJsonInput(JSON.stringify(copy, null, 2));
                    }}
                  >
                    <Plus size={14} /> Novi nivo (šablon)
                  </button>
                </div>
              </div>
              <p className="helper-text">
                Zalijepi JSON za cijeli gramatički nivo (uključujući 5 igara: <code>MICRO_RULE</code>,{' '}
                <code>MORPH_SNAP</code>, <code>TRANSFORMER</code>, <code>CLITIC_RAIL</code>,{' '}
                <code>CLOZE_CONTEXT</code>). Na telefonu desno možeš kliknuti na podnivoe 1–5 i
                odmah testirati svaku igru!
              </p>
              <div className="json-header-row">
                <span>JSON definicija gramatičkog nivoa:</span>
                <span className={`json-badge ${grammarJsonCheck.ok ? 'ok' : 'err'}`}>
                  {grammarJsonCheck.label}
                </span>
              </div>
              <textarea
                rows={24}
                className="json-editor"
                value={grammarJsonInput}
                onChange={(e) => setGrammarJsonInput(e.target.value)}
              />
              <div className="card-actions">
                <button type="button" className="btn-primary" onClick={handleSaveGrammar}>
                  <Save size={15} /> Sačuvaj gramatički nivo
                </button>
                {selectedGrammarId && (
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={async () => {
                      await studioApi.deleteGrammarLevel(selectedGrammarId);
                      setGrammarLevels((prev) =>
                        prev.filter((g) => g.level_id !== selectedGrammarId)
                      );
                      notify('ok', 'Gramatički nivo obrisan.');
                    }}
                  >
                    <Trash2 size={14} /> Obriši nivo
                  </button>
                )}
              </div>
            </div>
          )}

          {panel === 'stories' && (
            <div className="editor-card full-card">
              <div className="card-head">
                <h3>Okno · Priča (4 faze + chat oblačići + slika lokacije)</h3>
                <div className="head-actions">
                  <select
                    value={selectedStoryId}
                    onChange={(e) => {
                      const s = stories.find((x) => x.story_id === e.target.value);
                      setSelectedStoryId(e.target.value);
                      if (s) setStoryJsonInput(JSON.stringify(s, null, 2));
                    }}
                  >
                    {stories.map((s) => (
                      <option key={s.story_id} value={s.story_id}>
                        {s.cefr_level} · {s.title_sl}
                      </option>
                    ))}
                  </select>
                  <label className="upload-btn">
                    <ImagePlus size={14} /> Upload sliku pozadine
                    <input type="file" accept="image/*" hidden onChange={handleStoryImageUpload} />
                  </label>
                  <select
                    value={ttsVoice}
                    onChange={(e) =>
                      setTtsVoice(e.target.value as 'sl-SI-PetraNeural' | 'sl-SI-RokNeural')
                    }
                  >
                    <option value="sl-SI-PetraNeural">Petra (SL ženski)</option>
                    <option value="sl-SI-RokNeural">Rok (SL muški)</option>
                  </select>
                  <button
                    type="button"
                    className="btn-outline"
                    disabled={ttsBusy || !storyJsonCheck.ok}
                    onClick={handleBatchGenerateStoryTTS}
                  >
                    <Volume2 size={14} /> {ttsBusy ? 'Generišem MP3...' : 'Generiši TTS (.mp3)'}
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      const copy = {
                        ...STORY_TEMPLATE,
                        story_id: `story_${Date.now().toString().slice(-4)}`,
                        story_order: stories.length + 1,
                      };
                      setSelectedStoryId(copy.story_id);
                      setStoryJsonInput(JSON.stringify(copy, null, 2));
                    }}
                  >
                    <Plus size={14} /> Nova priča (šablon)
                  </button>
                </div>
              </div>
              <p className="helper-text">
                Zalijepi JSON priče sa dijalogom (<code>npc</code> i <code>choice</code> koraci),
                3 pitanja razumijevanja i ključnim frazama. Uploadaj sliku lokacije da se odmah vidi
                kroz prozor i u chatu na pregledu desno!
              </p>
              <div className="json-header-row">
                <span>JSON definicija priče:</span>
                <span className={`json-badge ${storyJsonCheck.ok ? 'ok' : 'err'}`}>
                  {storyJsonCheck.label}
                </span>
              </div>
              <textarea
                rows={24}
                className="json-editor"
                value={storyJsonInput}
                onChange={(e) => setStoryJsonInput(e.target.value)}
              />
              <div className="card-actions">
                <button type="button" className="btn-primary" onClick={handleSaveStory}>
                  <Save size={15} /> Sačuvaj priču u bazu
                </button>
                {selectedStoryId && (
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={async () => {
                      await studioApi.deleteStory(selectedStoryId);
                      setStories((prev) => prev.filter((s) => s.story_id !== selectedStoryId));
                      notify('ok', 'Priča obrisana.');
                    }}
                  >
                    <Trash2 size={14} /> Obriši priču
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        <aside className="preview-pane">
          <div className="preview-caption">
            Live Vizualizacija (Android ekran)
          </div>
          <PhonePreview
            panel={panel}
            activeMap={activeMap}
            locations={mapLocations}
            decks={decks}
            words={words}
            selectedLocationId={selectedLocationId}
            selectedDeckId={selectedDeckId}
            pinPlacementMode={pinPlacementMode}
            onPlacePin={(x, y) => {
              setPinPlacementMode(false);
              setLocForm((prev) => ({ ...prev, map_x: x, map_y: y }));
              setLocations((prev) => {
                const exists = prev.some((l) => l.location_id === locForm.location_id);
                const updated = { ...locForm, map_id: selectedMapId, map_x: x, map_y: y };
                return exists
                  ? prev.map((l) => (l.location_id === updated.location_id ? updated : l))
                  : [...prev, updated];
              });
            }}
            onSelectLocation={handleSelectLocation}
            onSelectDeck={handleSelectDeck}
            grammarLevels={parsedGrammarPreview}
            selectedGrammarId={selectedGrammarId}
            onSelectGrammar={(id) => {
              setSelectedGrammarId(id);
              const found = parsedGrammarPreview.find((g) => g.level_id === id);
              if (found) setGrammarJsonInput(JSON.stringify(found, null, 2));
            }}
            stories={parsedStoriesPreview}
            selectedStoryId={selectedStoryId}
            onSelectStory={(id) => {
              setSelectedStoryId(id);
              const found = parsedStoriesPreview.find((s) => s.story_id === id);
              if (found) setStoryJsonInput(JSON.stringify(found, null, 2));
            }}
          />
        </aside>
      </main>
    </div>
  );
}

export default App;
