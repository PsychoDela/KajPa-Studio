import type { GrammarLevelRecord, StoryRecord, VocabWord } from './types';

export const VOCAB_WORDS_JSON_TEMPLATE: Omit<VocabWord, 'deck_id'>[] = [
  {
    word_id: 'w_pekarna_kruh',
    word_order: 1,
    sloleks_id: 'sl_kruh',
    lemma: 'kruh',
    gender: 'm',
    pogovorni_variant: '',
    collocation_sl: 'Prosim en svež kruh.',
    gloss_bs: 'hljeb',
    trap_note_bs: 'U slovenskom je uvijek "kruh" (ne hljeb).',
    audio_path: '',
  },
  {
    word_id: 'w_pekarna_zemlja',
    word_order: 2,
    sloleks_id: 'sl_zemljica',
    lemma: 'žemljica',
    gender: 'ž',
    pogovorni_variant: 'žemlja',
    collocation_sl: 'Ali imate tople žemljice?',
    gloss_bs: 'kifla / zemička',
    trap_note_bs: 'Imenica ženskog roda na -a.',
    audio_path: '',
  },
  {
    word_id: 'w_pekarna_burek',
    word_order: 3,
    sloleks_id: 'sl_burek',
    lemma: 'burek',
    gender: 'm',
    pogovorni_variant: '',
    collocation_sl: 'En sirni burek za s seboj.',
    gloss_bs: 'burek',
    trap_note_bs: '"Za s seboj" = za ponijeti.',
    audio_path: '',
  },
];

export const GRAMMAR_LEVEL_TEMPLATE: GrammarLevelRecord = {
  level_id: 'gram_dvojina_02',
  level_order: 2,
  module_badge: 'Dvojina',
  title_sl: 'Dvojina v kavarni',
  subtitle_bs: 'Dva predmeta i glagolski nastavak -va',
  formula_badge: '1 kava → 2 kavi · midva greva',
  payload: {
    sublevels: [
      {
        sublevel_order: 1,
        title_sl: 'Pravilo na kratko',
        game_type: 'MICRO_RULE',
        steps: [
          {
            id: 'g_rule_1',
            type: 'MICRO_RULE',
            title: 'Dvojina (tačno 2)',
            rule_bs:
              'Slovenski ima poseban broj za tačno dvoje (dvojina). U bosanskom za 2, 3 i 4 koristimo isti oblik, dok slovenski jasno razdvaja 2 od 3+.',
            examples: [
              { sl: 'dve kavi (2) ↔ tri kave (3+)', note_bs: 'Ženski rod: -a → -i u dvojini' },
              { sl: 'Midva greva na kavo.', note_bs: 'Glagol za "nas dvoje" završava na -va' },
            ],
          },
        ],
      },
      {
        sublevel_order: 2,
        title_sl: 'Magnetni nastavci',
        game_type: 'MORPH_SNAP',
        steps: [
          {
            id: 'g_morph_1',
            type: 'MORPH_SNAP',
            prompt_bs: 'Molim dvije hladne vode.',
            stem_prefix: 'Prosim dve hladni vod',
            stem_suffix: '.',
            options: ['-i', '-e', '-o', '-a'],
            correct_option: '-i',
            explanation_bs: 'U dvojini ženskog roda imenice na -a dobijaju nastavak -i (dve vodi).',
          },
        ],
      },
      {
        sublevel_order: 3,
        title_sl: 'Transformator rečenice',
        game_type: 'TRANSFORMER',
        steps: [
          {
            id: 'g_trans_1',
            type: 'TRANSFORMER',
            source_sentence: '1️⃣ Na mizi je ena kava.',
            transform_label: 'Prebaci u dvojinu (2️⃣)',
            target_prefix: '2️⃣ Na mizi sta ',
            target_suffix: '.',
            options: ['dve kavi', 'dve kave', 'dva kavi'],
            correct_option: 'dve kavi',
            explanation_bs: 'Za ženski rod u dvojini koristi se "dve" i nastavak -i (dve kavi).',
          },
        ],
      },
      {
        sublevel_order: 4,
        title_sl: 'Šina za red riječi',
        game_type: 'CLITIC_RAIL',
        steps: [
          {
            id: 'g_rail_1',
            type: 'CLITIC_RAIL',
            prompt_bs: 'Jučer sam mu ga već dao.',
            slot_1_hint: '1. mjesto',
            slot_2_hint: '2. mjesto 🔒 (naslonke)',
            slot_3_hint: '3. mjesto',
            tokens: ['že dal.', 'Včeraj', 'sem mu ga'],
            correct_order: ['Včeraj', 'sem mu ga', 'že dal.'],
            explanation_bs: 'Pomoćni glagol i zamjenice (sem mu ga) uvijek stoje na 2. mjestu!',
          },
        ],
      },
      {
        sublevel_order: 5,
        title_sl: 'Dopuna u kontekstu',
        game_type: 'CLOZE_CONTEXT',
        steps: [
          {
            id: 'g_cloze_1',
            type: 'CLOZE_CONTEXT',
            situation_label: '☕ V kavarni',
            prompt_bs: 'Nas dvoje sutra idemo na predavanje.',
            sentence_prefix: 'Midva jutri ',
            sentence_suffix: ' na predavanje.',
            options: ['greva', 'gremo', 'greta', 'grem'],
            correct_option: 'greva',
            explanation_bs: 'Uz "midva" (nas dvoje) glagol uvijek završava na -va (greva).',
          },
        ],
      },
    ],
  },
};

export const STORY_TEMPLATE: StoryRecord = {
  story_id: 'story_pekarna_04',
  story_order: 4,
  title_sl: 'Zjutraj v pekarni',
  cefr_level: 'A1',
  location_theme: 'KAVARNA_OB_LJUBLJANICI',
  situation_bs: 'Ulaziš u malu pekaru u centru Ljubljane da kupiš svježi hljeb i burek za doručak.',
  image_url: '',
  payload: {
    dialogue_steps: [
      {
        kind: 'npc',
        id: 'sp_t1',
        speaker_name: 'Pek',
        avatar_emoji: '🥐',
        knjizni: 'Dobro jutro! Izvolite, kaj želite?',
        pogovorni: 'Živjo! Izvolte, kva boste mel?',
        highlighted_knjizni: ['Dobro jutro!', 'kaj želite?'],
        highlighted_pogovorni: ['Živjo!', 'kva boste mel?'],
        translation_bs: 'Dobro jutro! Izvolite, šta želite?',
      },
      {
        kind: 'choice',
        id: 'sp_c1',
        prompt_bs: 'Naruči jedan svježi hljeb i dvije kifle.',
        resolved_translation_bs: 'Jedan svježi hljeb i dvije kifle, molim.',
        options: [
          {
            id: 'sp_c1_a',
            text_knjizni: 'En svež kruh in dve žemljici, prosim.',
            text_pogovorni: 'En svež kruh pa dve žemlji, prosim.',
            is_correct: true,
            feedback_bs: 'Odlično! "Dve žemljici" je tačna dvojina ženskog roda.',
          },
          {
            id: 'sp_c1_b',
            text_knjizni: 'En svež kruh in dve žemljice, prosim.',
            text_pogovorni: 'En svež kruh in dve žemljice, prosim.',
            is_correct: false,
            feedback_bs: 'Pazi na dvojinu: poslije "dve" ide nastavak -i (dve žemljici), ne -e.',
          },
          {
            id: 'sp_c1_c',
            text_knjizni: 'Kje je železniška postaja?',
            text_pogovorni: 'Kje je železniška postaja?',
            is_correct: false,
            feedback_bs: 'Pitaš za željezničku stanicu umjesto da naručiš pecivo.',
          },
        ],
      },
    ],
    quiz_questions: [
      {
        id: 'sp_q1',
        kind: 'comprehension',
        question_bs: 'Šta je kupac naručio u pekari?',
        options: ['Hljeb i dvije kifle', 'Samo kafu', 'Kartu za autobus', 'Čašu vode'],
        correct_option: 'Hljeb i dvije kifle',
        explanation_bs: 'Kupac je naručio: "En svež kruh in dve žemljici".',
      },
      {
        id: 'sp_q2',
        kind: 'register',
        speaker_context_bs: 'Pekar je u govoru rekao:',
        spoken_quote_sl: '„Kva boste mel?“',
        options: ['Šta ćete uzeti / imati?', 'Gdje radite?', 'Koliko košta?', 'Kada zatvarate?'],
        correct_option: 'Šta ćete uzeti / imati?',
        explanation_bs: '"Kva boste mel?" je ljubljanski govorni oblik za "Kaj boste imeli?".',
      },
      {
        id: 'sp_q3',
        kind: 'cloze',
        sentence_prefix_sl: 'En svež kruh in dve ',
        sentence_suffix_sl: ', prosim.',
        hint_bs: 'Jedan svježi hljeb i dvije kifle, molim.',
        options: ['žemljici', 'žemljice', 'kruh', 'mleko'],
        correct_option: 'žemljici',
        explanation_bs: 'Dvojina za "žemljica" je "dve žemljici".',
      },
    ],
    key_phrases: [
      {
        id: 'phr_pek_1',
        phrase_sl: 'En svež kruh, prosim.',
        pogovorni_sl: 'En svež kruh, prosim.',
        gloss_bs: 'Jedan svježi hljeb, molim.',
      },
    ],
    word_glossary: {
      kruh: { lemma: 'kruh', grammar_note: 'imenica m', gloss_bs: 'hljeb' },
      žemljici: { lemma: 'žemljica', grammar_note: 'imenica ž, dvojina', gloss_bs: 'dvije kifle' },
    },
  },
};
