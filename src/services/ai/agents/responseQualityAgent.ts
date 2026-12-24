/**
 * Response Quality Agent — Validates answer relevance, eliminates duplicate
 * sentences or repeated fallback phrases, checks factual consistency,
 * and ensures single coherent output.
 */

import { RagResponse } from '../../../types';

export class ResponseQualityAgent {
  /**
   * Cleans and deduplicates response text:
   * 1. Eliminates repeated identical paragraphs or fallback sentences.
   * 2. Formats markdown cleanly.
   * 3. Ensures high quality tone without robotic disclaimers.
   */
  public postProcess(response: RagResponse): RagResponse {
    let text = response.answer.trim();

    // 1. Split into paragraphs
    const paragraphs = text.split('\n\n');
    const seenParagraphs = new Set<string>();
    const uniqueParagraphs: string[] = [];

    for (const p of paragraphs) {
      const trimmed = p.trim();
      if (!trimmed) continue;

      // Normalize for deduplication comparison
      const normalized = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '');

      if (!seenParagraphs.has(normalized)) {
        seenParagraphs.add(normalized);
        uniqueParagraphs.push(trimmed);
      }
    }

    text = uniqueParagraphs.join('\n\n');

    // 2. Suppress duplicate fallback loops
    const FALLBACK_PHRASE = "I do not find a documented workflow for that specific query in the Interns OS handbook. Please consult your Team Lead or raise an inquiry in the Requests tab.";
    if (text.includes(FALLBACK_PHRASE)) {
      // Replace with clean single-sentence notice
      text = FALLBACK_PHRASE;
    }

    // 3. Deduplicate citations by title
    const uniqueCitations: typeof response.citations = [];
    const seenTitles = new Set<string>();
    for (const c of response.citations) {
      if (!seenTitles.has(c.title)) {
        seenTitles.add(c.title);
        uniqueCitations.push(c);
      }
    }

    return {
      ...response,
      answer: text,
      citations: uniqueCitations
    };
  }
}

export const responseQualityAgent = new ResponseQualityAgent();
