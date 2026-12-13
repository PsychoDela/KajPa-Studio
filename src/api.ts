import type {
  GrammarLevelRecord,
  StoryRecord,
  VocabDeck,
  VocabLocation,
  VocabMap,
  VocabWord,
} from './types';

const API_BASE = '/kajpa';
const TOKEN_KEY = 'kajpa_studio_token';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(cb: () => void) {
  unauthorizedHandler = cb;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const text = await res.text();
  if (res.status === 401 && path !== '/admin/login') {
    setStoredToken(null);
    unauthorizedHandler?.();
  }
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(text);
      if (parsed.error) msg = parsed.error;
    } catch {
      if (text) msg = text;
    }
    throw new Error(msg);
  }
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export interface VocabCatalogResponse {
  maps: VocabMap[];
  locations: VocabLocation[];
  decks: VocabDeck[];
  words: VocabWord[];
}

export interface LearnerOverviewResponse {
  total_learners: number;
  known_words: {
    word_id: string;
    lemma: string;
    gloss_bs: string;
    mastery_state: string;
    lapse_count: number;
  }[];
  difficult_words: {
    word_id: string;
    lemma: string;
    gloss_bs: string;
    mastery_state: string;
    lapse_count: number;
  }[];
}

export const studioApi = {
  getLearnerOverview: () => request<LearnerOverviewResponse>('/admin/learner-overview'),

  generateTTS: (text: string, voice: 'sl-SI-PetraNeural' | 'sl-SI-RokNeural' = 'sl-SI-PetraNeural') =>
    request<{ url: string; voice: string }>('/admin/tts', {
      method: 'POST',
      body: JSON.stringify({ text, voice }),
    }),
  login: async (password: string): Promise<string> => {
    const res = await request<{ token: string }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    setStoredToken(res.token);
    return res.token;
  },

  verifySession: () => request<{ ok: boolean }>('/admin/verify'),

  getHealth: () => request<{ service: string; status: string }>('/health'),

  uploadImage: async (file: File, category: string): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', category);
    const data = await request<{ url: string }>('/admin/upload', {
      method: 'POST',
      body: fd,
    });
    return data.url;
  },

  // Vocab
  getVocabCatalog: () => request<VocabCatalogResponse>('/vocab/catalog'),
  saveMap: (m: VocabMap) =>
    request<VocabMap>('/admin/vocab/maps', { method: 'POST', body: JSON.stringify(m) }),
  deleteMap: (id: string) =>
    request(`/admin/vocab/maps/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  saveLocation: (l: VocabLocation) =>
    request<VocabLocation>('/admin/vocab/locations', { method: 'POST', body: JSON.stringify(l) }),
  deleteLocation: (id: string) =>
    request(`/admin/vocab/locations/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  saveDeck: (d: VocabDeck) =>
    request<VocabDeck>('/admin/vocab/decks', { method: 'POST', body: JSON.stringify(d) }),
  deleteDeck: (id: string) =>
    request(`/admin/vocab/decks/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  saveWordsBulk: (words: VocabWord[]) =>
    request<{ saved: number }>('/admin/vocab/words/bulk', {
      method: 'POST',
      body: JSON.stringify(words),
    }),
  deleteWord: (id: string) =>
    request(`/admin/vocab/words/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Grammar
  getGrammarLevels: () => request<{ levels: GrammarLevelRecord[] }>('/grammar/levels'),
  saveGrammarLevel: (g: GrammarLevelRecord) =>
    request<GrammarLevelRecord>('/admin/grammar/levels', {
      method: 'POST',
      body: JSON.stringify(g),
    }),
  deleteGrammarLevel: (id: string) =>
    request(`/admin/grammar/levels/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Stories
  getStories: () => request<{ stories: StoryRecord[] }>('/stories'),
  saveStory: (s: StoryRecord) =>
    request<StoryRecord>('/admin/stories', { method: 'POST', body: JSON.stringify(s) }),
  deleteStory: (id: string) =>
    request(`/admin/stories/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
