export type StudioPanel = 'vocab' | 'grammar' | 'stories';

export interface VocabMap {
  map_id: string;
  map_order: number;
  name_sl: string;
  name_bs: string;
  theme_key: string;
  image_url?: string;
}

export interface VocabLocation {
  location_id: string;
  map_id: string;
  tier: 'A1' | 'A2' | 'B1' | 'SPECIAL';
  location_order: number;
  name_sl: string;
  name_bs: string;
  icon_key: string;
  map_x: number;
  map_y: number;
}

export interface VocabDeck {
  deck_id: string;
  location_id: string;
  sublevel_order: number;
  is_closing_test: boolean;
  tier: string;
  cluster_id: string;
  cluster_order: number;
  deck_order: number;
  topic_sl: string;
  topic_bs: string;
  icon_key: string;
}

export interface VocabWord {
  word_id: string;
  deck_id: string;
  word_order: number;
  sloleks_id: string;
  lemma: string;
  gender: 'm' | 'ž' | 's' | '';
  pogovorni_variant: string;
  collocation_sl: string;
  gloss_bs: string;
  trap_note_bs: string;
  audio_path: string;
}

export type GrammarStepType =
  | 'MICRO_RULE'
  | 'MORPH_SNAP'
  | 'TRANSFORMER'
  | 'CLITIC_RAIL'
  | 'CLOZE_CONTEXT';

export interface GrammarSublevelStep {
  id: string;
  type: GrammarStepType;
  title?: string;
  rule_bs?: string;
  examples?: { sl: string; note_bs: string }[];
  prompt_bs?: string;
  stem_prefix?: string;
  stem_suffix?: string;
  options?: string[];
  correct_option?: string;
  source_sentence?: string;
  transform_label?: string;
  target_prefix?: string;
  target_suffix?: string;
  slot_1_hint?: string;
  slot_2_hint?: string;
  slot_3_hint?: string;
  tokens?: string[];
  correct_order?: string[];
  situation_label?: string;
  sentence_prefix?: string;
  sentence_suffix?: string;
  explanation_bs?: string;
}

export interface GrammarLevelPayload {
  sublevels: {
    sublevel_order: number;
    title_sl: string;
    game_type: GrammarStepType;
    steps: GrammarSublevelStep[];
  }[];
}

export interface GrammarLevelRecord {
  level_id: string;
  level_order: number;
  module_badge: string;
  title_sl: string;
  subtitle_bs: string;
  formula_badge: string;
  payload: GrammarLevelPayload;
}

export type StoryLocationTheme =
  | 'KAVARNA_OB_LJUBLJANICI'
  | 'AVTOBUS_LPP'
  | 'UPRAVNA_ENOTA';

export interface StoryDialogueTurn {
  kind: 'npc' | 'choice';
  id: string;
  speaker_name?: string;
  avatar_emoji?: string;
  knjizni?: string;
  pogovorni?: string;
  highlighted_knjizni?: string[];
  highlighted_pogovorni?: string[];
  translation_bs?: string;
  prompt_bs?: string;
  resolved_translation_bs?: string;
  options?: {
    id: string;
    text_knjizni: string;
    text_pogovorni: string;
    is_correct: boolean;
    feedback_bs: string;
  }[];
}

export interface StoryQuizItem {
  id: string;
  kind: 'comprehension' | 'register' | 'cloze';
  question_bs?: string;
  speaker_context_bs?: string;
  spoken_quote_sl?: string;
  sentence_prefix_sl?: string;
  sentence_suffix_sl?: string;
  hint_bs?: string;
  options: string[];
  correct_option: string;
  explanation_bs: string;
}

export interface StoryKeyPhraseItem {
  id: string;
  phrase_sl: string;
  pogovorni_sl?: string;
  gloss_bs: string;
  note_bs?: string;
}

export interface StoryPayload {
  dialogue_steps: StoryDialogueTurn[];
  quiz_questions: StoryQuizItem[];
  key_phrases: StoryKeyPhraseItem[];
  word_glossary: Record<string, { lemma: string; grammar_note: string; gloss_bs: string }>;
}

export interface StoryRecord {
  story_id: string;
  story_order: number;
  title_sl: string;
  cefr_level: string;
  location_theme: StoryLocationTheme;
  situation_bs: string;
  image_url: string;
  payload: StoryPayload;
}
