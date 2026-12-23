/**
 * Presentation-only configuration for assistant responses.
 *
 * The backend currently returns a complete JSON answer. The frontend may reveal
 * that already completed answer progressively as a temporary presentation
 * fallback, but this is not genuine streaming and must never be described as
 * live token streaming.
 */

const STORAGE_KEY = 'uptoskills_assistant_progressive_reveal';

export function isAssistantProgressiveRevealEnabled(): boolean {
  // Responses are rendered in full as soon as they are available.
  // Progressive reveal/typing animation is intentionally disabled.
  return false;
}
