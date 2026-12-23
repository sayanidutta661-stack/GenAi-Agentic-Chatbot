/**
 * Canonical UpToSkills Platform Knowledge Collection (v0.4.0) loader & RAG mapper.
 *
 * Transforms the 68 source-attributed, privacy-filtered records and navigation
 * maps from `uptoskills_collection.json` into section-aware documents for
 * `RagEngine` while preserving strict product & audience boundaries:
 * - `UPT-STUDENT-APP` (51 records + student dashboard nav + product relationships) -> `public`
 * - `INTERNOPS-PORTAL` (17 records + internops nav) -> `interns_os`
 */

import rawCollection from './uptoskills_collection.json';
import type { RagDocument } from '../types';

export interface CollectionSource {
  type?: string;
  url?: string;
  urls?: string[];
  references?: string[];
  inspected_on?: string;
  access_context?: string;
  additional_references?: string[];
  evidence_bundle_note?: string;
}

export interface CollectionRecord {
  record_id: string;
  title: string;
  product?: string;
  module?: string;
  source?: CollectionSource;
  status?: string;
  purpose?: string;
  navigation_path?: unknown;
  observations?: unknown;
  page_structure?: unknown;
  page_1_faq_topics_and_concise_answer_summaries?: unknown;
  related_guides_page_observation?: unknown;
  help_hub_current_snapshot?: unknown;
  assistant_guidance?: unknown;
  unknowns?: unknown;
  unknowns_to_verify?: unknown;
  caveats?: unknown;
  caveat?: unknown;
  discrepancy_notes?: unknown;
  count_discrepancies?: unknown;
  count_discrepancy?: unknown;
  count_discrepancy_note?: unknown;
  dynamic_fields?: unknown;
  dynamic_data_policy?: unknown;
  dynamic_content_policy?: unknown;
  dynamic_or_marketing_values?: unknown;
  dynamic_or_private_fields_excluded?: unknown;
  dynamic_or_noncanonical_data?: unknown;
  dynamic_or_campaign_specific_data_policy?: unknown;
  dynamic_or_unavailable_information?: unknown;
  dynamic_or_time_sensitive_data_policy?: unknown;
  privacy_boundary?: unknown;
  privacy_exclusions?: unknown;
  notes?: unknown;
  relationships?: unknown;
  related_records?: unknown;
  relationship_notes?: unknown;
  additional_entry_points?: unknown;
  parent_navigation_hub?: unknown;
  navigation_aliases?: unknown;
  evidence_needed?: unknown;
  inspection_result?: unknown;
  classification?: unknown;
  data_classification?: unknown;
  data_quality_note?: unknown;
  data_handling_notes?: unknown;
  temporal_classification?: unknown;
  user_context?: unknown;
  evidence?: unknown;
  evidence_notes?: unknown;
  related_current_index_observation?: unknown;
  relation_to_existing_records?: unknown;
  screenshot_capture_targets?: unknown;
  scope?: unknown;
  [key: string]: unknown;
}

export interface CollectionProduct {
  product_id: 'UPT-STUDENT-APP' | 'INTERNOPS-PORTAL' | string;
  product_name: string;
  records: CollectionRecord[];
}

export interface PlatformCollectionDocument extends RagDocument {
  recordId: string;
  productId: string;
  verificationStatus: string;
}

const collectionData = rawCollection as unknown as {
  collection_name: string;
  version: string;
  baseline_date: string;
  last_updated: string;
  purpose: string;
  important_note: string;
  products: CollectionProduct[];
  collection_rules: string[];
  collection_summary: {
    student_application_records: number;
    internops_records: number;
    total_records: number;
  };
  student_dashboard_navigation: Record<string, unknown>;
  internops_navigation: Record<string, unknown>;
  product_relationships: Record<string, unknown>;
};

export const PLATFORM_COLLECTION_METADATA = {
  name: collectionData.collection_name,
  version: collectionData.version,
  baselineDate: collectionData.baseline_date,
  lastUpdated: collectionData.last_updated,
  purpose: collectionData.purpose,
  summary: collectionData.collection_summary,
  rules: collectionData.collection_rules
};

export const STUDENT_DASHBOARD_NAVIGATION = collectionData.student_dashboard_navigation;
export const INTERNOPS_NAVIGATION = collectionData.internops_navigation;
export const PRODUCT_RELATIONSHIPS = collectionData.product_relationships;

function humanizeKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
}

/**
 * Formats nested JSON values from collection records into clean, readable
 * Markdown lines without truncating or inventing facts.
 */
function formatValueLines(value: unknown, depth = 0): string[] {
  if (value === null || value === undefined) return [];
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return [String(value)];
  }

  const indent = '  '.repeat(depth);

  if (Array.isArray(value)) {
    const lines: string[] = [];
    for (const item of value) {
      if (item === null || item === undefined) continue;
      if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
        const text = String(item).trim();
        if (text) lines.push(`${indent}- ${text}`);
      } else if (typeof item === 'object') {
        const entries = Object.entries(item as Record<string, unknown>).filter(
          ([, v]) => v !== null && v !== undefined && v !== ''
        );
        if (entries.length === 0) continue;
        const scalarSummary = entries
          .filter(([, v]) => typeof v !== 'object')
          .map(([k, v]) => `${humanizeKey(k)}: ${String(v)}`)
          .join(' | ');
        const nestedEntries = entries.filter(([, v]) => typeof v === 'object');

        if (scalarSummary) {
          lines.push(`${indent}- ${scalarSummary}`);
          for (const [k, v] of nestedEntries) {
            lines.push(`${indent}  - ${humanizeKey(k)}:`);
            lines.push(...formatValueLines(v, depth + 2));
          }
        } else {
          const [firstKey, firstVal] = entries[0];
          lines.push(`${indent}- ${humanizeKey(firstKey)}:`);
          lines.push(...formatValueLines(firstVal, depth + 1));
          for (const [k, v] of entries.slice(1)) {
            lines.push(`${indent}  - ${humanizeKey(k)}:`);
            lines.push(...formatValueLines(v, depth + 2));
          }
        }
      }
    }
    return lines;
  }

  if (typeof value === 'object') {
    const lines: string[] = [];
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (nested === null || nested === undefined || nested === '') continue;
      if (typeof nested === 'string' || typeof nested === 'number' || typeof nested === 'boolean') {
        const text = String(nested).trim();
        if (text) lines.push(`${indent}- **${humanizeKey(key)}:** ${text}`);
      } else {
        const childLines = formatValueLines(nested, depth + 1);
        if (childLines.length > 0) {
          lines.push(`${indent}- **${humanizeKey(key)}:**`);
          lines.push(...childLines);
        }
      }
    }
    return lines;
  }

  return [];
}

function appendSection(sections: string[], heading: string, fields: Array<[string, unknown]>): void {
  const bodyLines: string[] = [];
  for (const [label, value] of fields) {
    if (value === null || value === undefined || value === '') continue;
    if (typeof value === 'string' && !value.trim()) continue;
    if (Array.isArray(value) && value.length === 0) continue;

    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      bodyLines.push(label ? `- **${label}:** ${String(value).trim()}` : String(value).trim());
    } else {
      const formatted = formatValueLines(value, 0);
      if (formatted.length > 0) {
        if (label) bodyLines.push(`### ${label}`);
        bodyLines.push(...formatted);
      }
    }
  }

  if (bodyLines.length > 0) {
    sections.push(`## ${heading}\n${bodyLines.join('\n')}`);
  }
}

function resolveRecordSourceUrl(record: CollectionRecord, productId: string): string {
  const fallback = productId === 'INTERNOPS-PORTAL'
    ? 'https://internops.uptoskills.com/'
    : 'https://uptoskills.com/';
  const direct = record.source?.url;
  if (typeof direct === 'string' && direct.startsWith('http')) return direct;
  const firstUrl = record.source?.urls?.find(u => typeof u === 'string' && u.startsWith('http'));
  if (firstUrl) return firstUrl;
  return fallback;
}

function resolveCategory(recordId: string, productId: string): string {
  if (productId === 'INTERNOPS-PORTAL') return 'InternOps Portal';
  const upper = recordId.toUpperCase();
  if (upper.startsWith('UPT-STUDENT-')) return 'Student App - Student Dashboard';
  if (upper.startsWith('UPT-AI-')) return 'Student App - AI Tools';
  if (upper.startsWith('UPT-LEAGUES-') || upper.startsWith('UPT-ARENA-') || upper.startsWith('UPT-COMMUNITY-')) {
    return 'Student App - Leagues & Arena';
  }
  if (upper.startsWith('UPT-JOB')) return 'Student App - Jobs & Internships';
  if (upper.startsWith('UPT-COMPETE-')) return 'Student App - Compete & Events';
  if (upper.startsWith('UPT-SUPPORT-')) return 'Student App - Help & Support';
  if (upper.startsWith('UPT-DISCOVER-') || upper.startsWith('UPT-THRILL-')) {
    return 'Student App - Discover & Growth';
  }
  return 'Student App - Navigation & Global UI';
}

function extractTags(record: CollectionRecord, productId: string, sourceUrl: string): string[] {
  const tagSet = new Set<string>();
  const addTokens = (text?: string) => {
    if (!text) return;
    for (const token of text.toLowerCase().split(/[^a-z0-9_-]+/)) {
      if (token.length >= 2) tagSet.add(token);
    }
  };

  tagSet.add(record.record_id.toLowerCase());
  tagSet.add(productId === 'INTERNOPS-PORTAL' ? 'internops' : 'uptoskills');
  addTokens(record.title);
  addTokens(record.module);

  try {
    const pathname = new URL(sourceUrl).pathname;
    addTokens(pathname);
  } catch {
    // Ignore invalid URL strings when deriving path tags.
  }

  return Array.from(tagSet).slice(0, 24);
}

function formatRecordToMarkdown(record: CollectionRecord, product: CollectionProduct, sourceUrl: string): string {
  const sections: string[] = [];

  appendSection(sections, 'Overview', [
    ['Record ID', record.record_id],
    ['Product', record.product ?? product.product_name],
    ['Module', record.module],
    ['Source URL', sourceUrl],
    ['Inspected On', record.source?.inspected_on],
    ['Access Context', record.source?.access_context],
    ['Purpose', record.purpose],
    ['User Context', record.user_context],
    ['Scope', record.scope]
  ]);

  appendSection(sections, 'Navigation & Structure', [
    ['Navigation Path', record.navigation_path],
    ['Additional Entry Points', record.additional_entry_points],
    ['Parent Navigation Hub', record.parent_navigation_hub],
    ['Navigation Aliases', record.navigation_aliases],
    ['Page Structure', record.page_structure],
    ['Observed UI & Features', record.observations],
    ['Page 1 FAQ Topics', record.page_1_faq_topics_and_concise_answer_summaries],
    ['Related Guides Index Observation', record.related_guides_page_observation],
    ['Help Hub Current Snapshot', record.help_hub_current_snapshot],
    ['Related Current Index Observation', record.related_current_index_observation]
  ]);

  appendSection(sections, 'Relationships & Guidance', [
    ['Assistant Guidance', record.assistant_guidance],
    ['Relationships', record.relationships],
    ['Related Records', record.related_records],
    ['Relationship Notes', record.relationship_notes],
    ['Relation to Existing Records', record.relation_to_existing_records]
  ]);

  appendSection(sections, 'Verification Status & Known Limits', [
    ['Verification Status', record.status],
    ['Inspection Result', record.inspection_result],
    ['Evidence Needed', record.evidence_needed],
    ['Unknowns & Pending Verification', record.unknowns],
    ['Additional Unknowns to Verify', record.unknowns_to_verify],
    ['Caveats', record.caveats ?? record.caveat],
    ['Discrepancy Notes', record.discrepancy_notes],
    ['Count Discrepancies', record.count_discrepancies ?? record.count_discrepancy ?? record.count_discrepancy_note],
    ['Data Quality Note', record.data_quality_note]
  ]);

  appendSection(sections, 'Privacy & Dynamic Data Rules', [
    ['Dynamic Fields', record.dynamic_fields],
    ['Dynamic Data Policy', record.dynamic_data_policy ?? record.dynamic_content_policy ?? record.dynamic_or_campaign_specific_data_policy ?? record.dynamic_or_time_sensitive_data_policy],
    ['Dynamic or Excluded Fields', record.dynamic_or_private_fields_excluded ?? record.dynamic_or_noncanonical_data ?? record.dynamic_or_marketing_values ?? record.dynamic_or_unavailable_information],
    ['Privacy Boundary', record.privacy_boundary ?? record.privacy_exclusions],
    ['Data Handling Notes', record.data_handling_notes],
    ['Notes', record.notes]
  ]);

  return sections.join('\n\n');
}

function buildCollectionDocuments(): PlatformCollectionDocument[] {
  const docs: PlatformCollectionDocument[] = [];

  for (const product of collectionData.products) {
    const audience: 'public' | 'interns_os' =
      product.product_id === 'INTERNOPS-PORTAL' ? 'interns_os' : 'public';

    for (const record of product.records) {
      const sourceUrl = resolveRecordSourceUrl(record, product.product_id);
      docs.push({
        id: record.record_id,
        recordId: record.record_id,
        productId: product.product_id,
        title: record.title,
        category: resolveCategory(record.record_id, product.product_id),
        audience,
        sourceUrl,
        tags: extractTags(record, product.product_id, sourceUrl),
        verificationStatus: record.status ?? 'documented',
        content: formatRecordToMarkdown(record, product, sourceUrl)
      });
    }
  }

  // Add structured navigation & cross-product relationship documents
  const studentNavSections: string[] = [];
  appendSection(studentNavSections, 'Student Dashboard Navigation Map', [
    ['Index Record ID', collectionData.student_dashboard_navigation.index_record_id],
    ['Menu Items', collectionData.student_dashboard_navigation.menu_items],
    ['Additional Routes', collectionData.student_dashboard_navigation.additional_routes_not_shown_as_sidebar_items],
    ['Deduplication Rules', collectionData.student_dashboard_navigation.route_deduplication_rules]
  ]);
  docs.push({
    id: 'NAV-STUDENT-DASHBOARD',
    recordId: 'NAV-STUDENT-DASHBOARD',
    productId: 'UPT-STUDENT-APP',
    title: 'Student Dashboard Navigation Map & Route Index',
    category: 'Student App - Student Dashboard',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/student-dashboard',
    tags: ['student-dashboard', 'navigation', 'sidebar', 'routes', 'menu', 'competitions', 'internships', 'leagues', 'arena', 'aura', 'academics', 'certificates', 'awards', 'subscription', 'onboarding'],
    verificationStatus: 'navigation_index_documented',
    content: studentNavSections.join('\n\n')
  });

  const relSections: string[] = [];
  appendSection(relSections, 'Cross-Product Entry & Navigation Relationships', [
    ['Relationships', collectionData.product_relationships],
    ['Collection Rules', collectionData.collection_rules]
  ]);
  docs.push({
    id: 'REL-PRODUCT-BOUNDARIES',
    recordId: 'REL-PRODUCT-BOUNDARIES',
    productId: 'UPT-STUDENT-APP',
    title: 'UpToSkills Student App and InternOps Portal Entry Boundaries',
    category: 'Student App - Navigation & Global UI',
    audience: 'public',
    sourceUrl: 'https://uptoskills.com/intern-with-uptoskills',
    tags: ['internops', 'intern-portal', 'product-boundary', 'intern-with-uptoskills', 'home', 'bottom-navigation'],
    verificationStatus: 'confirmed_navigation_relationship',
    content: relSections.join('\n\n')
  });

  const internOpsNavSections: string[] = [];
  appendSection(internOpsNavSections, 'InternOps Portal Navigation Map & Shared Components', [
    ['Portal URL', collectionData.internops_navigation.portal_url],
    ['Dashboard URL', collectionData.internops_navigation.dashboard_url],
    ['Main Navigation', collectionData.internops_navigation.main_navigation],
    ['Personal Navigation', collectionData.internops_navigation.personal_navigation],
    ['Confirmed Navigation Aliases', collectionData.internops_navigation.confirmed_navigation_aliases],
    ['Shared Components', collectionData.internops_navigation.shared_components],
    ['Page Body Limitations', collectionData.internops_navigation.page_body_not_inspected_or_partial]
  ]);
  docs.push({
    id: 'NAV-INTERNOPS-PORTAL',
    recordId: 'NAV-INTERNOPS-PORTAL',
    productId: 'INTERNOPS-PORTAL',
    title: 'InternOps Navigation Map, Aliases and Shared Components',
    category: 'InternOps Portal',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/dashboard',
    tags: ['internops', 'navigation', 'sidebar', 'main', 'personal', 'aliases', 'skill-leagues', 'sessions', 'communities', 'insights', 'completion-feedback'],
    verificationStatus: 'authenticated_navigation_documented',
    content: internOpsNavSections.join('\n\n')
  });

  return docs;
}

export const PLATFORM_COLLECTION_DOCS: PlatformCollectionDocument[] = buildCollectionDocuments();

export function getCollectionRecordById(recordId: string): CollectionRecord | undefined {
  for (const product of collectionData.products) {
    const match = product.records.find(record => record.record_id === recordId);
    if (match) return match;
  }
  return undefined;
}

export function getCollectionStats() {
  const studentRecords = collectionData.products.find(p => p.product_id === 'UPT-STUDENT-APP')?.records.length ?? 0;
  const internOpsRecords = collectionData.products.find(p => p.product_id === 'INTERNOPS-PORTAL')?.records.length ?? 0;
  return {
    version: collectionData.version,
    baselineDate: collectionData.baseline_date,
    studentRecords,
    internOpsRecords,
    totalRecords: studentRecords + internOpsRecords,
    totalDocuments: PLATFORM_COLLECTION_DOCS.length
  };
}
