import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  getCollectionRecordById,
  getCollectionStats,
  INTERNOPS_NAVIGATION,
  PLATFORM_COLLECTION_DOCS,
  PLATFORM_COLLECTION_METADATA,
  PRODUCT_RELATIONSHIPS,
  STUDENT_DASHBOARD_NAVIGATION
} from '../data/platformCollection';
import { ragEngine } from '../services/ai/ragEngine';
import { publicRagService } from '../services/publicRagService';
import { internsRagService } from '../services/internsRagService';

const ROOT = path.resolve(__dirname, '../..');
const COLLECTION_DIR = path.join(ROOT, 'docs', 'data-collection');

describe('UpToSkills Platform Data Collection (v0.4.0) Integration', () => {
  it('preserves the complete data collection archive under docs/data-collection', () => {
    expect(fs.existsSync(path.join(COLLECTION_DIR, 'README.md'))).toBe(true);
    expect(fs.existsSync(path.join(COLLECTION_DIR, 'collection_status.md'))).toBe(true);
    expect(fs.existsSync(path.join(COLLECTION_DIR, 'uptoskills_collection.json'))).toBe(true);

    const recordFiles = fs.readdirSync(path.join(COLLECTION_DIR, 'records')).filter(f => f.endsWith('.md'));
    const evidenceFiles = fs.readdirSync(path.join(COLLECTION_DIR, 'evidence')).filter(f => f.endsWith('.png'));

    expect(recordFiles.length).toBe(68);
    expect(evidenceFiles.length).toBe(8);
  });

  it('loads all 68 structured records plus 3 navigation/relationship guides into RagEngine', () => {
    const collectionStats = getCollectionStats();
    expect(PLATFORM_COLLECTION_METADATA.version).toBe('0.4.0');
    expect(collectionStats.studentRecords).toBe(51);
    expect(collectionStats.internOpsRecords).toBe(17);
    expect(collectionStats.totalRecords).toBe(68);
    expect(collectionStats.totalDocuments).toBe(71);

    const ragStats = ragEngine.getIndexStats();
    expect(ragStats.collectionDocsCount).toBe(71);
    expect(ragStats.totalDocuments).toBeGreaterThanOrEqual(71);
  });

  it('exports verified Student Dashboard and InternOps navigation maps and relationships', () => {
    expect(Array.isArray(STUDENT_DASHBOARD_NAVIGATION.menu_items)).toBe(true);
    expect(Array.isArray(INTERNOPS_NAVIGATION.main_navigation)).toBe(true);
    expect(Array.isArray(INTERNOPS_NAVIGATION.personal_navigation)).toBe(true);
    expect(PRODUCT_RELATIONSHIPS.public_internship_to_internops).toBeDefined();

    const portalRecord = getCollectionRecordById('INTERNOPS-PORTAL-001');
    expect(portalRecord?.title).toContain('InternOps Portal');
  });

  it('enforces strict audience isolation between Student App (public) and InternOps Portal (interns_os)', () => {
    const studentAppDocs = PLATFORM_COLLECTION_DOCS.filter(d => d.productId === 'UPT-STUDENT-APP');
    const internOpsDocs = PLATFORM_COLLECTION_DOCS.filter(d => d.productId === 'INTERNOPS-PORTAL');

    expect(studentAppDocs.every(d => d.audience === 'public')).toBe(true);
    expect(internOpsDocs.every(d => d.audience === 'interns_os')).toBe(true);

    // InternOps-specific Completion Form must never appear in public search
    const publicSearch = ragEngine.hybridSearch('Completion Form Locked completion-feedback', 'public', 5);
    expect(publicSearch.some(m => m.chunk.docId.includes('INTERNOPS-COMPLETION-FORM-001'))).toBe(false);

    // Public Global Search Overlay must never appear in interns_os search
    const internSearch = ragEngine.hybridSearch('Global Search Overlay search_input_placeholder', 'interns_os', 5);
    expect(internSearch.some(m => m.chunk.docId.includes('UPT-SEARCH-001'))).toBe(false);
  });

  it('retrieves grounded answers for newly added UpToSkills Student App records', () => {
    const searchOverlay = publicRagService.query('What filters does the Global Search Overlay have?');
    expect(searchOverlay.grounded).toBe(true);
    expect(searchOverlay.answer).toContain('Jobs');
    expect(searchOverlay.answer).toContain('Leagues');

    const enterprise = publicRagService.query('What is in the Enterprise Solutions panel for Colleges and Corporates?');
    expect(enterprise.grounded).toBe(true);
    expect(enterprise.answer).toContain('For Colleges');
    expect(enterprise.answer).toContain('For Corporates');

    const studentSidebar = publicRagService.query('What items are in the Student Dashboard sidebar navigation?');
    expect(studentSidebar.grounded).toBe(true);
    expect(studentSidebar.answer).toContain('My Internships');
  });

  it('retrieves grounded answers for newly added InternOps Portal records', () => {
    const completionForm = internsRagService.query('Why does the Completion Form say Completion Form Locked?');
    expect(completionForm.grounded).toBe(true);
    expect(completionForm.answer).toContain('completion date');

    const createRequest = internsRagService.query('What fields and attachments are in the Create New Request modal?');
    expect(createRequest.grounded).toBe(true);
    expect(createRequest.answer).toContain('Request Type');
    expect(createRequest.answer).toContain('10000');

    const sessions = internsRagService.query('How does Active Sessions work in InternOps?');
    expect(sessions.grounded).toBe(true);
    expect(sessions.answer.toLowerCase()).toContain('session');

    const scorecard = internsRagService.query('What columns are in the Weekly Scorecard under My Ratings?');
    expect(scorecard.grounded).toBe(true);
    expect(scorecard.answer).toContain('Weekly Rating Scorecard');
  });

  it('preserves verification limits and epistemic boundaries for route-only records', () => {
    const attendanceChunks = ragEngine
      .getChunks()
      .filter(c => c.docId === 'COL-INTERNOPS-ATTENDANCE-001');
    expect(attendanceChunks.length).toBeGreaterThan(0);
    expect(attendanceChunks.some(c => c.content.includes('dedicated_attendance_page_body_not_inspected'))).toBe(true);

    const leaguesChunks = ragEngine
      .getChunks()
      .filter(c => c.docId === 'COL-UPT-STUDENT-LEAGUES-001');
    expect(leaguesChunks.length).toBeGreaterThan(0);
    expect(leaguesChunks.some(c => c.content.includes('authenticated_page_content_not_exposed'))).toBe(true);
  });
});
