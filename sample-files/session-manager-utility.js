// Sample: Session Management Utility
// Location: utils/sessionManager.js
// Demonstrates browser fingerprinting and session handling

// Generate browser fingerprint for device identification
export function generateBrowserFingerprint() {
  if (typeof window === 'undefined') return null;
  
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';
  ctx.font = '14px Arial';
  ctx.fillText('Browser fingerprint', 2, 2);
  
  const fingerprint = [
    navigator.userAgent,
    navigator.language,
    screen.width + 'x' + screen.height,
    new Date().getTimezoneOffset(),
    canvas.toDataURL(),
    navigator.platform,
    navigator.cookieEnabled
  ].join('|');
  
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < fingerprint.length; i++) {
    const char = fingerprint.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  return 'fp_' + Math.abs(hash).toString(36);
}

// Session storage management
export const SessionManager = {
  
  // Set session data in localStorage
  setSession: (sessionData) => {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem('senadrive_session', JSON.stringify({
        ...sessionData,
        browserFingerprint: generateBrowserFingerprint(),
        timestamp: Date.now()
      }));
      
      localStorage.setItem('senadrive_current_role', sessionData.userType || 'user');
      
      // Dispatch event to notify components
      window.dispatchEvent(new CustomEvent('admin-auth-update'));
    } catch (error) {
      console.error('Error saving session:', error);
    }
  },

  // Get session data from localStorage
  getSession: () => {
    if (typeof window === 'undefined') return null;
    
    try {
      const sessionData = localStorage.getItem('senadrive_session');
      if (!sessionData) return null;
      
      const parsed = JSON.parse(sessionData);
      
      // Check if session has expired (2 hours)
      if (Date.now() - parsed.timestamp > 2 * 60 * 60 * 1000) {
        SessionManager.clearSessionSync();
        return null;
      }
      
      return parsed;
    } catch (error) {
      console.error('Error getting session:', error);
      SessionManager.clearSessionSync();
      return null;
    }
  },

  // Clear session from localStorage and backend
  clearSession: async () => {
    if (typeof window === 'undefined') return;
    
    try {
      const currentSession = SessionManager.getSession();
      
      localStorage.removeItem('senadrive_session');
      localStorage.removeItem('senadrive_current_role');
      
      window.dispatchEvent(new CustomEvent('admin-auth-update'));
      
      // Notify backend to clear session
      if (currentSession && currentSession.sessionId) {
        try {
          await fetch('/api/logout', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
              sessionId: currentSession.sessionId,
              userId: currentSession.userId,
              userType: currentSession.userType
            }),
          });
        } catch (error) {
          console.error('Error clearing session from backend:', error);
        }
      }
    } catch (error) {
      console.error('Error clearing session:', error);
    }
  },

  // Check if user is logged in
  isLoggedIn: () => {
    const session = SessionManager.getSession();
    return session && session.sessionId && session.userId;
  },

  // Validate session with server
  validateSessionWithServer: async () => {
    if (typeof window === 'undefined') return false;
    
    try {
      const response = await fetch('/api/session/check', {
        method: 'GET',
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.success;
      }
      
      return false;
    } catch (error) {
      console.error('Session validation error:', error);
      return false;
    }
  },

  // Get current user info
  getCurrentUser: () => {
    const session = SessionManager.getSession();
    return session ? {
      userId: session.userId,
      userType: session.userType,
      sessionId: session.sessionId,
      browserFingerprint: session.browserFingerprint
    } : null;
  },

  // Check if browser has any active login
  hasBrowserSession: () => {
    if (typeof window === 'undefined') return false;
    
    const session = SessionManager.getSession();
    const role = localStorage.getItem('senadrive_current_role');
    
    return session && session.sessionId && role;
  },
};

// Full implementation includes:
// - Server-side session validation
// - IP address tracking
// - Device information logging
// - Session expiry handling
// - Automatic token refresh
// - Concurrent session detection
// - Session displacement logic
// - Activity timestamp updates
