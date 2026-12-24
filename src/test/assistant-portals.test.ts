import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const source = (relativePath: string) => fs.readFileSync(path.resolve(__dirname, '..', relativePath), 'utf8');

describe('assistant portal navigation regressions', () => {
  it('keeps the public AI assistant as an authenticated lazy route from the dashboard', () => {
    const app = source('App.tsx');
    const dashboard = source('pages/public/UserDashboardPage.tsx');
    const assistant = source('pages/public/PublicAssistantPage.tsx');

    expect(app).toContain('const PublicAssistantPage = React.lazy(');
    expect(app).toContain('path="/assistant" element={<ProtectedRoute><PublicAssistantPage /></ProtectedRoute>}');
    expect(dashboard).toContain('to="/assistant"');
    expect(assistant).toContain('<PublicAIAssistant initiallyOpen />');
  });

  it('keeps the Interns OS assistant visible in the intern portal navigation and role protected', () => {
    const app = source('App.tsx');
    const sidebar = source('components/interns-os/InternsOSSidebar.tsx');
    const dashboard = source('pages/public/UserDashboardPage.tsx');

    expect(app).toContain('<ProtectedRoute requiredRole="intern">{layout}</ProtectedRoute>');
    expect(app).toContain('<Route path="assistant" element={<InternsAssistantPage />} />');
    // Assert the user-visible assistant entry and route instead of depending on
    // the sidebar's internal data shape.
    expect(sidebar).toContain("item('/interns-os/assistant', 'Interns OS AI Assistant', Bot)");
    expect(dashboard).toContain('to="/interns-os/assistant"');
  });

  it('makes both assistants movable, persistent, and resettable', () => {
    const publicAssistant = source('components/ai/PublicAIAssistant.tsx');
    const internsAssistant = source('components/ai/InternsOSAIAssistant.tsx');

    for (const assistant of [publicAssistant, internsAssistant]) {
      expect(assistant).toContain('useDraggableAssistant');
      expect(assistant).toContain('freeDrag: isOpen');
      expect(assistant).toContain('drag.startDrag(event)');
      expect(assistant).toContain("event.target.closest('button')");
      expect(assistant).toContain('cursor-grab');
      expect(assistant).toContain('active:cursor-grabbing');
      expect(assistant).toContain('select-none');
      expect(assistant).not.toContain('aria-label="Move AI assistant"');
      expect(assistant).not.toContain('aria-label="Start new conversation"');
      expect(assistant).not.toContain('aria-label="Snap assistant to next corner"');
      expect(assistant).not.toContain('aria-label="Reset assistant position"');
      expect(assistant).toContain('touch-none');
    }

    expect(publicAssistant).toContain("scope: 'public'");
    expect(internsAssistant).toContain("scope: 'interns_os'");
  });

  it('loads the intern portal and both RAG services only when their route or assistant is used', () => {
    const app = source('App.tsx');
    const publicAssistant = source('components/ai/PublicAIAssistant.tsx');
    const internsAssistant = source('components/ai/InternsOSAIAssistant.tsx');

    expect(app).toContain('const InternsOSLayout = React.lazy(');
    expect(app).not.toContain("import { InternsOSLayout } from './components/interns-os/InternsOSLayout'");
    expect(publicAssistant).toContain("await import('../../services/publicRagService')");
    expect(internsAssistant).toContain("import('../../services/internsRagService')");
  });

  it('pins both AI assistant buttons to the bottom-right corner with fixed positioning on mobile screens', () => {
    const publicAssistant = source('components/ai/PublicAIAssistant.tsx');
    const internsAssistant = source('components/ai/InternsOSAIAssistant.tsx');
    const indexCss = source('index.css');

    for (const assistant of [publicAssistant, internsAssistant]) {
      expect(assistant).toContain('const isMobile = viewport.width < 640');
      expect(assistant).toContain('disabled: isMobile');
      expect(assistant).toContain('ai-assistant-container');
      expect(assistant).toContain('bottom-4 right-4');
      expect(assistant).toContain('sm:bottom-auto sm:right-auto');
      expect(assistant).toContain('style={isMobile ? undefined : drag.style}');
    }

    expect(indexCss).toContain('@media (max-width: 639px)');
    expect(indexCss).toContain('.ai-assistant-container');
    expect(indexCss).toContain('position: fixed !important;');
    expect(indexCss).toContain('right: 1rem !important;');
  });

  it('auto-sends quick reply prompts immediately on click across all assistant interfaces', () => {
    const publicAssistant = source('components/ai/PublicAIAssistant.tsx');
    const internsAssistant = source('components/ai/InternsOSAIAssistant.tsx');
    const internsPage = source('pages/interns-os/InternsAssistantPage.tsx');

    expect(publicAssistant).toContain('onClick={() => void submitQuery(item.prompt)}');
    expect(internsAssistant).toContain('onClick={() => void submitQuery(item.prompt)}');
    expect(internsPage).toContain('onClick={() => void submitQuery(p)}');
  });

  it('uses frosted translucent opening glass, stacked history, click-outside minimize, 4-corner snap, and vibrant launcher colors', () => {
    const publicAssistant = source('components/ai/PublicAIAssistant.tsx');
    const internsAssistant = source('components/ai/InternsOSAIAssistant.tsx');
    const indexCss = source('index.css');

    expect(publicAssistant).toContain('ai-launcher-public');
    expect(internsAssistant).toContain('ai-launcher-interns');
    expect(indexCss).toContain('.ai-assistant-glass');
    expect(indexCss).toContain('.ai-launcher-public');
    expect(indexCss).toContain('.ai-launcher-interns');

    for (const assistant of [publicAssistant, internsAssistant]) {
      expect(assistant).toContain('ai-assistant-glass');
      expect(assistant).toContain('Recent Chats');
      expect(assistant).toContain('role="list"');
      expect(assistant).toContain('minimizePanel()');
      expect(assistant).toContain('data-corner={drag.corner}');
    }
  });
});
