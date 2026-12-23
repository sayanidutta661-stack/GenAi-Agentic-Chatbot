import { describe, it, expect } from 'vitest';
import { kdOrchestrator } from '../services/ai/agents/kdOrchestrator';
import { db } from '../services/databaseService';
import { ragEngine } from '../services/ai/ragEngine';

describe('MASTER PROMPT — AI, RAG & MULTI-AGENT COMPREHENSIVE VERIFICATION', () => {
  it('1. Answers "What is UpToSkills?" with verified mission and contact details', () => {
    const res = kdOrchestrator.querySync('What is UpToSkills?', [], 'public');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('UpToSkills');
    expect(res.answer).toContain("Let's Make Freshers Employable!");
    expect(res.answer).toContain('Palam, New Delhi');
    expect(res.citations.length).toBeGreaterThan(0);
  });

  it('2. Answers "About UpToSkills" correctly without falling back', () => {
    const res = kdOrchestrator.querySync('About UpToSkills', [], 'public');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('Connecting Colleges, Candidates, and Corporates');
    expect(res.citations[0].sourceUrl).toContain('uptoskills.com');
  });

  it('3. Answers "What does UpToSkills do?" and "What services does UpToSkills provide?"', () => {
    const resServices = kdOrchestrator.querySync('What services does UpToSkills provide?', [], 'public');
    expect(resServices.grounded).toBe(true);
    expect(resServices.answer).toContain('Virtual Internships');
    expect(resServices.answer).toContain('AI Mock Interviews');
    expect(resServices.answer).toContain('Skill Leagues');
    expect(resServices.answer).toContain('AI Resume Builder');

    const resDo = kdOrchestrator.querySync('What does UpToSkills do?', [], 'public');
    expect(resDo.grounded).toBe(true);
    expect(resDo.answer).toContain('JobFlow');
  });

  it('4. Answers "What are the main features of UpToSkills?"', () => {
    const res = kdOrchestrator.querySync('What are the main features of UpToSkills?', [], 'public');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('Virtual Internships');
  });

  it('5. Answers "What is UpToSkills Interns OS?" in both public and intern modes', () => {
    const resPublic = kdOrchestrator.querySync('What is UpToSkills Interns OS?', [], 'public');
    expect(resPublic.grounded).toBe(true);
    expect(resPublic.answer).toContain('UpToSkills Interns OS');
    expect(resPublic.answer).toContain('active cohort interns');

    const resIntern = kdOrchestrator.querySync('What is UpToSkills Interns OS?', [], 'interns_os');
    expect(resIntern.grounded).toBe(true);
    expect(resIntern.answer).toContain('UpToSkills Interns OS');
    expect(resIntern.answer).not.toContain('I do not find a documented workflow');
  });

  it('6. Answers "How does the Interns OS platform work?" and "What is the purpose of the internship platform?"', () => {
    const res = kdOrchestrator.querySync('How does the Interns OS platform work?', [], 'interns_os');
    expect(res.grounded).toBe(true);
    expect(res.answer.toLowerCase()).toContain('attendance');
    expect(res.answer).toContain('GitHub');
  });

  it('7. Answers "What can interns do using this platform?" and "What are the available workflows?"', () => {
    const res = kdOrchestrator.querySync('What can interns do using this platform?', [], 'interns_os');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('Task Delivery');
    expect(res.answer).toContain('Daily Check-In');
    expect(res.answer).toContain('Leave Requests');
    expect(res.answer).toContain('Certificates');
  });

  it('8. Answers "How do I submit a request?" and "What is the leave approval policy?"', () => {
    const res = kdOrchestrator.querySync('How do I submit a request?', [], 'interns_os');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('24 hours in advance');
    expect(res.answer).toContain('85%');
    expect(res.citations.some(c => c.sourceUrl.includes('attendance'))).toBe(true);
  });

  it('9. Answers "How do I access my dashboard?"', () => {
    const res = kdOrchestrator.querySync('How do I access my dashboard?', [], 'interns_os');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('/interns-os/dashboard');
  });

  it('10. Answers "How do I complete assigned tasks?" with step-by-step guidance', () => {
    const res = kdOrchestrator.querySync('How do I complete assigned tasks?', [], 'interns_os');
    expect(res.grounded).toBe(true);
    expect(res.answer).toContain('Tasks');
    expect(res.answer).toContain('Submit Proof');
  });

  it('11. Answers "What is the process for reporting an issue?" and "Who should I contact for help?"', () => {
    const resIssue = kdOrchestrator.querySync('What is the process for reporting an issue?', [], 'interns_os');
    expect(resIssue.grounded).toBe(true);
    expect(resIssue.answer).toContain('Technical Support / Blocker');
    expect(resIssue.answer).toContain('support@uptoskills.in');

    const resHelp = kdOrchestrator.querySync('Who should I contact for help?', [], 'public');
    expect(resHelp.grounded).toBe(true);
    expect(resHelp.answer).toContain('support@uptoskills.in');
  });

  it('12. Guarantees NO duplicate fallback responses and clean single output', () => {
    const res = kdOrchestrator.querySync('some completely unknown random gibberish phrase xyz123', [], 'interns_os');
    const fallbackCount = (res.answer.match(/I don't have documented instructions/g) || []).length;
    expect(fallbackCount).toBeLessThanOrEqual(1);
    expect(res.answer).not.toContain('I do not find a documented workflow for that specific query in the Interns OS handbook. Please consult your Team Lead or raise an inquiry in the Requests tab. I do not find');
  });

  it('13. Supports dynamic knowledge base ingestion via DatabaseService and immediate retrieval', () => {
    // Admin adds a dynamic policy document
    const newDoc = db.addKnowledgeDoc({
      title: '2026 AI Hackathon Special Rules',
      category: 'Events',
      audience: 'shared',
      content: 'All hackathon participants must use open-source MIT licensed dependencies and submit repository links before 11:59 PM.',
      tags: ['hackathon', 'rules', 'mit', 'deadline'],
      sourceUrl: 'https://uptoskills.com/hackathons/special-rules'
    });

    // Trigger reindexing
    ragEngine.reindex();

    const searchRes = ragEngine.hybridSearch('hackathon rules MIT license', 'shared');
    expect(searchRes.length).toBeGreaterThan(0);
    expect(searchRes.some(m => m.chunk.title === '2026 AI Hackathon Special Rules')).toBe(true);

    // Clean up
    db.deleteKnowledgeDoc(newDoc.id);
    ragEngine.reindex();
  });

  it('14. Full Database CRUD: Registration, Authentication, Tasks and Requests persistence', () => {
    // 1. Register new intern
    const email = `test.intern.${Date.now()}@example.com`;
    const regResult = db.registerUser('Alex Candidate', email, 'securepass123', 'intern');
    expect(regResult.success).toBe(true);
    expect(regResult.user?.email).toBe(email);
    expect(regResult.user?.role).toBe('intern');

    // 2. Duplicate registration fails
    const dupResult = db.registerUser('Alex Duplicate', email, 'securepass123', 'intern');
    expect(dupResult.success).toBe(false);
    expect(dupResult.error).toContain('already exists');

    // 3. Login with wrong password fails
    const failAuth = db.authenticate(email, 'wrongpass');
    expect(failAuth.success).toBe(false);
    expect(failAuth.error).toContain('Incorrect password');

    // 4. Login with correct password succeeds
    const successAuth = db.authenticate(email, 'securepass123');
    expect(successAuth.success).toBe(true);
    expect(successAuth.session?.token).toBeDefined();
    const internId = successAuth.session?.internId;
    expect(internId).toBeDefined();
    db.assignTask({
      id: 'TEST-TASK-OWNER',
      internId: internId!,
      title: 'Test assigned task',
      description: 'Task isolation test fixture',
      domain: 'Testing',
      status: 'pending',
      deadline: '2026-12-31'
    });

    // 5. Submit task proof
    const proofRes = db.submitTaskProof('TEST-TASK-OWNER', 'https://github.com/my-pr/42', 'Tested with passing checks.', internId);
    expect(proofRes.success).toBe(true);
    expect(proofRes.task?.status).toBe('submitted');

    // 6. Create leave request
    const req = db.createRequest(internId!, 'Alex Candidate', 'leave', 'Medical appointment', '2026-11-23', '2026-11-24');
    expect(req.id).toBeDefined();
    expect(req.status).toBe('pending');
  });

  it('15. Verifies User Dashboard state: authenticated session resolves to registered user', () => {
    // Register and log in a fresh user to verify dynamic session data
    const reg = db.registerUser('Jordan Smith', 'jordan@test.com', 'pass123', 'candidate');
    expect(reg.success).toBe(true);
    const auth = db.authenticate('jordan@test.com', 'pass123');
    expect(auth.success).toBe(true);
    expect(auth.session?.name).toBe('Jordan Smith');
    expect(auth.session?.email).toBe('jordan@test.com');

    const users = db.getAllUsers();
    const jordan = users.find(u => u.email === 'jordan@test.com');
    expect(jordan).toBeDefined();
    expect(typeof jordan?.profileProgress).toBe('number');
    expect(typeof jordan?.coins).toBe('number');

    const comps = db.getCompetitions();
    expect(comps.length).toBeGreaterThan(0);
    expect(comps.some(c => c.title.includes('Evil Trust CTF'))).toBe(true);

    // Cleanup
    db.logout();
    db.logout();
  });

  it('16. Verifies Admin Knowledge Base Ingestion via ragEngine.ingestDocument()', () => {
    const prevCount = ragEngine.getIndexStats().totalChunks;
    ragEngine.ingestDocument({
      title: '2026 Verification Test Guide',
      category: 'testing',
      audience: 'shared',
      content: 'This document tests admin automated dynamic ingestion and vector/BM25 scoring.',
      tags: ['guide', 'verification', 'testing']
    });

    const newStats = ragEngine.getIndexStats();
    expect(newStats.totalChunks).toBeGreaterThan(prevCount);

    const matches = ragEngine.hybridSearch('verification test guide', 'shared');
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].chunk.title).toBe('2026 Verification Test Guide');
  });
});
