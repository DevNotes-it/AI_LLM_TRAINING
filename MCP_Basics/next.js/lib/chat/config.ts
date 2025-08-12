export const MODEL = process.env.LLM_MODEL || 'llama3.2:3b-instruct';
export const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

// GENERATION_OPTIONS controls randomness & diversity of model output.
// temperature: Scales logits before sampling. Lower -> more deterministic.
//   0.0–0.2: factual / stable (best for tool routing & JSON adherence)
//   0.3–0.7: balanced creativity
//   >0.8: highly creative, higher hallucination risk
// top_p (nucleus sampling): Keep the smallest probability mass whose cumulative sum ≥ top_p.
//   0.6–0.8: narrow, conservative token set
//   0.8–0.95: balanced (default pattern)
//   0.95–1.0: broad / diverse
// Guidance: For reliable tool call JSON, keep temperature ≤0.3; adjust top_p if responses feel repetitive
// before raising temperature.
export const GENERATION_OPTIONS = { temperature: 0.2, top_p: 0.9 } as const;
