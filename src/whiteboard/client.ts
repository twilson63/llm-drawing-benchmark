import type { WhiteboardElement } from '../types/index.js';

export interface WhiteboardSession {
  sessionId: string;
  elements: WhiteboardElement[];
  createdAt: string;
}

export class WhiteboardClient {
  private baseUrl: string;

  constructor(baseUrl: string = 'https://whiteboard-75tz.onrender.com') {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
  }

  /**
   * Generate session ID following naming convention:
   * {model}-{category}-{difficulty}-{challenge}-{run}
   */
  generateSessionId(
    modelId: string,
    challengeId: string,
    run: number
  ): string {
    return `${modelId}-${challengeId}-r${run}`;
  }

  /**
   * Get the URL to view a session
   */
  getSessionUrl(sessionId: string): string {
    return `${this.baseUrl}/${sessionId}`;
  }

  /**
   * Create multiple elements in a batch
   */
  async createElements(
    sessionId: string,
    elements: WhiteboardElement[]
  ): Promise<{ success: boolean; count: number }> {
    const url = `${this.baseUrl}/api/sessions/${sessionId}/elements/batch`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(elements),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to create elements: ${response.status} ${error}`);
    }

    const result = await response.json();
    return { success: true, count: elements.length };
  }

  /**
   * Get all elements in a session
   */
  async getSession(sessionId: string): Promise<WhiteboardSession> {
    const url = `${this.baseUrl}/api/sessions/${sessionId}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get session: ${response.status} ${error}`);
    }

    return await response.json();
  }

  /**
   * Get all elements in a session
   */
  async getElements(sessionId: string): Promise<WhiteboardElement[]> {
    const url = `${this.baseUrl}/api/sessions/${sessionId}/elements`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get elements: ${response.status} ${error}`);
    }

    return await response.json();
  }

  /**
   * Clear all elements in a session
   */
  async clearSession(sessionId: string): Promise<void> {
    const url = `${this.baseUrl}/api/sessions/${sessionId}/elements`;
    
    const response = await fetch(url, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to clear session: ${response.status} ${error}`);
    }
  }

  /**
   * Delete a specific element
   */
  async deleteElement(sessionId: string, elementId: string): Promise<void> {
    const url = `${this.baseUrl}/api/sessions/${sessionId}/elements/${elementId}`;
    
    const response = await fetch(url, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to delete element: ${response.status} ${error}`);
    }
  }
}

// Export singleton instance with default URL
export const whiteboardClient = new WhiteboardClient();
