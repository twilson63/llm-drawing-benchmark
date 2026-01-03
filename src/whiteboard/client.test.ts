import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WhiteboardClient } from './client.js';

describe('WhiteboardClient', () => {
  let client: WhiteboardClient;

  beforeEach(() => {
    client = new WhiteboardClient('https://whiteboard-75tz.onrender.com');
  });

  describe('constructor', () => {
    it('should remove trailing slash from base URL', () => {
      const clientWithSlash = new WhiteboardClient('https://example.com/');
      expect(clientWithSlash.getSessionUrl('test')).toBe('https://example.com/test');
    });

    it('should use default URL when not provided', () => {
      const defaultClient = new WhiteboardClient();
      expect(defaultClient.getSessionUrl('test')).toBe('https://whiteboard-75tz.onrender.com/test');
    });
  });

  describe('generateSessionId', () => {
    it('should generate correct session ID format', () => {
      const sessionId = client.generateSessionId('gpt4o', 'geo-esy-01', 1);
      expect(sessionId).toBe('gpt4o-geo-esy-01-r1');
    });

    it('should handle different run numbers', () => {
      const sessionId1 = client.generateSessionId('claude-sonnet', 'obj-hrd-01', 1);
      const sessionId2 = client.generateSessionId('claude-sonnet', 'obj-hrd-01', 2);
      const sessionId3 = client.generateSessionId('claude-sonnet', 'obj-hrd-01', 3);
      
      expect(sessionId1).toBe('claude-sonnet-obj-hrd-01-r1');
      expect(sessionId2).toBe('claude-sonnet-obj-hrd-01-r2');
      expect(sessionId3).toBe('claude-sonnet-obj-hrd-01-r3');
    });

    it('should handle all model IDs correctly', () => {
      const models = ['gpt4o', 'gpt4o-mini', 'claude-sonnet', 'claude-haiku', 'gemini-pro', 'gemini-flash'];
      for (const model of models) {
        const sessionId = client.generateSessionId(model, 'dia-med-01', 2);
        expect(sessionId).toBe(`${model}-dia-med-01-r2`);
      }
    });
  });

  describe('getSessionUrl', () => {
    it('should generate correct view URL', () => {
      const url = client.getSessionUrl('gpt4o-geo-esy-01-r1');
      expect(url).toBe('https://whiteboard-75tz.onrender.com/gpt4o-geo-esy-01-r1');
    });

    it('should work with custom base URL', () => {
      const customClient = new WhiteboardClient('https://custom.example.com');
      const url = customClient.getSessionUrl('test-session');
      expect(url).toBe('https://custom.example.com/test-session');
    });
  });
});

describe('WhiteboardClient API methods', () => {
  let client: WhiteboardClient;

  beforeEach(() => {
    client = new WhiteboardClient('https://whiteboard-75tz.onrender.com');
    vi.resetAllMocks();
  });

  describe('createElements', () => {
    it('should send POST request with correct payload', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });
      global.fetch = mockFetch;

      const elements = [
        { type: 'rectangle' as const, x: 100, y: 100, width: 50, height: 50 },
      ];
      
      await client.createElements('test-session', elements);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://whiteboard-75tz.onrender.com/api/sessions/test-session/elements/batch',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(elements),
        })
      );
    });

    it('should throw error on failed request', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: () => Promise.resolve('Internal Server Error'),
      });
      global.fetch = mockFetch;

      await expect(client.createElements('test-session', [])).rejects.toThrow(
        'Failed to create elements: 500 Internal Server Error'
      );
    });
  });

  describe('getSession', () => {
    it('should send GET request to correct URL', async () => {
      const mockSession = { sessionId: 'test', elements: [] };
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockSession),
      });
      global.fetch = mockFetch;

      const result = await client.getSession('test-session');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://whiteboard-75tz.onrender.com/api/sessions/test-session',
        expect.objectContaining({
          method: 'GET',
        })
      );
      expect(result).toEqual(mockSession);
    });
  });

  describe('clearSession', () => {
    it('should send DELETE request to correct URL', async () => {
      const mockFetch = vi.fn().mockResolvedValue({ ok: true });
      global.fetch = mockFetch;

      await client.clearSession('test-session');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://whiteboard-75tz.onrender.com/api/sessions/test-session/elements',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });
});
