/**
 * Google Apps Script 백엔드 API 통신 모듈
 * - SITE_CONFIG.GAS_WEB_APP_URL이 설정되어 있으면 실제 GAS 서버와 통신합니다.
 * - 설정되어 있지 않으면 localStorage 기반의 데모 모드로 동작하여 즉시 테스트할 수 있습니다.
 */
const API = (() => {
  const STORAGE_KEYS = {
    EVENTS: 'ai_edu_demo_events_v1',
    RESOURCES: 'ai_edu_demo_resources_v1',
    TOKEN: 'ai_edu_admin_token'
  };

  function isDemoMode() {
    return !SITE_CONFIG.GAS_WEB_APP_URL || SITE_CONFIG.GAS_WEB_APP_URL.trim() === '';
  }

  function getToken() {
    return sessionStorage.getItem(STORAGE_KEYS.TOKEN) || '';
  }

  function setToken(token) {
    if (token) {
      sessionStorage.setItem(STORAGE_KEYS.TOKEN, token);
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
    }
  }

  /* ===========================
   * 데모 모드 로컬 저장소 헬퍼
   * =========================== */
  function loadDemoData(key, fallback) {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return JSON.parse(JSON.stringify(fallback));
    }
    try {
      return JSON.parse(raw);
    } catch {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function saveDemoData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  /* ===========================
   * 실제 GAS 요청 헬퍼
   * =========================== */
  async function gasGet(action) {
    const url = `${SITE_CONFIG.GAS_WEB_APP_URL}?action=${encodeURIComponent(action)}&_t=${Date.now()}`;
    const res = await fetch(url, { method: 'GET', redirect: 'follow' });
    if (!res.ok) throw new Error('서버 응답 오류 (' + res.status + ')');
    return await res.json();
  }

  async function gasPost(payload) {
    // CORS 프리플라이트(OPTIONS)를 피하기 위해 text/plain으로 전송
    const res = await fetch(SITE_CONFIG.GAS_WEB_APP_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('서버 응답 오류 (' + res.status + ')');
    return await res.json();
  }

  /* ===========================
   * 공개 API 메서드
   * =========================== */
  async function getAll() {
    if (isDemoMode()) {
      return {
        success: true,
        demo: true,
        data: {
          events: loadDemoData(STORAGE_KEYS.EVENTS, SITE_CONFIG.DEMO_EVENTS),
          resources: loadDemoData(STORAGE_KEYS.RESOURCES, SITE_CONFIG.DEMO_RESOURCES)
        }
      };
    }
    return await gasGet('getAll');
  }

  async function login(password) {
    if (isDemoMode()) {
      if (password === 'demo1234') {
        const token = 'demo_token_' + Date.now();
        setToken(token);
        return { success: true, token, demo: true };
      }
      return { success: false, error: '데모 모드 비밀번호는 demo1234 입니다.' };
    }
    const result = await gasPost({ action: 'login', password });
    if (result.success && result.token) {
      setToken(result.token);
    }
    return result;
  }

  async function verifySession() {
    const token = getToken();
    if (!token) return false;
    if (isDemoMode()) return token.startsWith('demo_token_');
    try {
      const result = await gasPost({ action: 'verifyToken', token });
      if (!result.success) setToken('');
      return !!result.success;
    } catch {
      return false;
    }
  }

  async function logout() {
    const token = getToken();
    if (!isDemoMode() && token) {
      try { await gasPost({ action: 'logout', token }); } catch {}
    }
    setToken('');
  }

  async function saveEvent(eventData) {
    if (isDemoMode()) {
      const events = loadDemoData(STORAGE_KEYS.EVENTS, SITE_CONFIG.DEMO_EVENTS);
      const now = new Date().toISOString().slice(0, 10);
      const saved = {
        ...eventData,
        id: eventData.id || ('evt_' + Date.now()),
        createdAt: eventData.createdAt || now
      };
      const idx = events.findIndex(e => e.id === saved.id);
      if (idx >= 0) events[idx] = saved;
      else events.unshift(saved);
      saveDemoData(STORAGE_KEYS.EVENTS, events);
      return { success: true, data: saved, demo: true };
    }
    return await gasPost({ action: 'saveEvent', token: getToken(), data: eventData });
  }

  async function deleteEvent(id) {
    if (isDemoMode()) {
      const events = loadDemoData(STORAGE_KEYS.EVENTS, SITE_CONFIG.DEMO_EVENTS).filter(e => e.id !== id);
      saveDemoData(STORAGE_KEYS.EVENTS, events);
      return { success: true, demo: true };
    }
    return await gasPost({ action: 'deleteEvent', token: getToken(), id });
  }

  async function saveResource(resourceData, filePayload = null) {
    if (isDemoMode()) {
      const resources = loadDemoData(STORAGE_KEYS.RESOURCES, SITE_CONFIG.DEMO_RESOURCES);
      const now = new Date().toISOString().slice(0, 10);
      const saved = {
        ...resourceData,
        id: resourceData.id || ('res_' + Date.now()),
        fileName: filePayload ? filePayload.name : (resourceData.fileName || ''),
        fileUrl: filePayload ? (resourceData.fileUrl || '#demo-file') : (resourceData.fileUrl || ''),
        createdAt: resourceData.createdAt || now
      };
      const idx = resources.findIndex(r => r.id === saved.id);
      if (idx >= 0) resources[idx] = saved;
      else resources.unshift(saved);
      saveDemoData(STORAGE_KEYS.RESOURCES, resources);
      return { success: true, data: saved, demo: true };
    }
    return await gasPost({
      action: 'saveResource',
      token: getToken(),
      data: resourceData,
      file: filePayload
    });
  }

  async function deleteResource(id) {
    if (isDemoMode()) {
      const resources = loadDemoData(STORAGE_KEYS.RESOURCES, SITE_CONFIG.DEMO_RESOURCES).filter(r => r.id !== id);
      saveDemoData(STORAGE_KEYS.RESOURCES, resources);
      return { success: true, demo: true };
    }
    return await gasPost({ action: 'deleteResource', token: getToken(), id });
  }

  return {
    isDemoMode,
    getToken,
    getAll,
    login,
    verifySession,
    logout,
    saveEvent,
    deleteEvent,
    saveResource,
    deleteResource
  };
})();
