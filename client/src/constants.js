export const FALLBACK_MODELS = [
  { id: 'gpt-5.5', provider: 'openai', name: 'GPT-5.5', capabilities: ['text', 'review', 'synthesis', 'streaming'] },
  { id: 'gemini-3.8-flash', provider: 'gemini', name: 'Gemini 3.8 Flash', capabilities: ['text', 'review', 'synthesis', 'streaming'] },
  { id: 'claude-sonnet-4-6', provider: 'anthropic', name: 'Claude Sonnet 4.6', capabilities: ['text', 'review', 'synthesis', 'streaming'] },
];

export const PROVIDERS = [
  { id: 'openai', name: 'OpenAI', label: 'OpenAI API key', color: 'bg-openai', logo: '/provider-openai.svg', monochromeLogo: true },
  { id: 'gemini', name: 'Google Gemini', label: 'Gemini API key', color: 'bg-gemini', logo: '/provider-gemini.svg', monochromeLogo: false },
  { id: 'anthropic', name: 'Anthropic Claude', label: 'Anthropic API key', color: 'bg-claude', logo: '/provider-anthropic.svg', monochromeLogo: true },
];

export const DEFAULT_MAX_MODELS = 4;
export const INITIAL_CONCURRENCY = 3;
