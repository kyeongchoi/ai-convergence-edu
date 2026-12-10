/**
 * AI 융합교육 연구회 - 관리자 페이지 스크립트
 */
(() => {
  const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB
  let events = [];
  let resources = [];

  const els = {
    demoBanner: document.getElementById('demoBanner'),
    loginDemoHint: document.getElementById('loginDemoHint'),
    loginError: document.getElementById('loginError'),
    loginSection: document.getElementById('loginSection'),
    dashboardSection: document.getElementById('dashboardSection'),
    logoutBtn: document.getElementById('logoutBtn'),
    loginForm: document.getElementById('loginForm'),
    adminPassword: document.getElementById('adminPassword'),
    loginSubmitBtn: document.getElementById('loginSubmitBtn'),

    tabs: document.querySelectorAll('.admin-tab'),
    tabEvents: document.getElementById('tab-events'),
    tabResources: document.getElementById('tab-resources'),

    // 일정 폼
    eventForm: document.getElementById('eventForm'),
    eventFormTitle: document.getElementById('eventFormTitle'),
    eventResetBtn: document.getElementById('eventResetBtn'),
    eventSubmitBtn: document.getElementById('eventSubmitBtn'),
    evtId: document.getElementById('evtId'),
    evtTitle: document.getElementById('evtTitle'),
    evtCategory: document.getElementById('evtCategory'),
    evtStatus: document.getElementById('evtStatus'),
    evtStartDate: document.getElementById('evtStartDate'),
    evtEndDate: document.getElementById('evtEndDate'),
    evtTime: document.getElementById('evtTime'),
    evtLocation: document.getElementById('evtLocation'),
    evtSummary: document.getElementById('evtSummary'),
    evtDetails: document.getElementById('evtDetails'),
    evtRegisterUrl: document.getElementById('evtRegisterUrl'),
    eventCountBadge: document.getElementById('eventCountBadge'),
    adminEventsList: document.getElementById('adminEventsList'),

    // 자료 폼
    resourceForm: document.getElementById('resourceForm'),
    resourceFormTitle: document.getElementById('resourceFormTitle'),
    resourceResetBtn: document.getElementById('resourceResetBtn'),
    resourceSubmitBtn: document.getElementById('resourceSubmitBtn'),
    resId: document.getElementById('resId'),
    resFileId: document.getElementById('resFileId'),
    resFileName: document.getElementById('resFileName'),
    resTitle: document.getElementById('resTitle'),
    resSubject: document.getElementById('resSubject'),
    resAuthor: document.getElementById('resAuthor'),
    resDescription: document.getElementById('resDescription'),
    resTags: document.getElementById('resTags'),
    resFile: document.getElementById('resFile'),
    resFileUrl: document.getElementById('resFileUrl'),
    resourceCountBadge: document.getElementById('resourceCountBadge'),
    adminResourcesList: document.getElementById('adminResourcesList'),

    toast: document.getElementById('toast')
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove('show'), 2800);
  }

  function showLoginError(msg) {
    els.loginError.textContent = msg;
    els.loginError.classList.add('show');
  }

  function clearLoginError() {
    els.loginError.classList.remove('show');
  }

  function showDashboard() {
    els.loginSection.style.display = 'none';
    els.dashboardSection.style.display = 'block';
    els.logoutBtn.style.display = 'inline-flex';
    loadAllData();
  }

  function showLogin() {
    els.dashboardSection.style.display = 'none';
    els.logoutBtn.style.display = 'none';
    els.loginSection.style.display = 'flex';
    els.adminPassword.value = '';
  }

  /* ===========================
   * 데이터 로드 & 목록 렌더링
   * =========================== */
  async function loadAllData() {
    try {
      const res = await API.getAll();
      if (!res.success) throw new Error(res.error || '데이터 조회 실패');
      events = res.data.events || [];
      resources = res.data.resources || [];
      renderEventList();
      renderResourceList();
    } catch (err) {
      showToast('데이터를 불러오지 못했습니다: ' + err.message);
    }
  }

  function renderEventList() {
    els.eventCountBadge.textContent = `${events.length}건`;
    if (events.length === 0) {
      els.adminEventsList.innerHTML = '<div class="empty-state">등록된 일정이 없습니다.</div>';
      return;
    }

    const sorted = [...events].sort((a, b) => String(b.startDate || '').localeCompare(String(a.startDate || '')));
    els.adminEventsList.innerHTML = sorted.map(evt => `
      <div class="admin-item">
        <div>
          <div style="display:flex; gap:6px; align-items:center;">
            <span class="badge badge-blue">${escapeHtml(evt.category || '행사')}</span>
            <span class="badge badge-gray">${escapeHtml(evt.status || '예정')}</span>
            <span style="font-size:0.8rem; color:#64748b;">${escapeHtml(evt.startDate || '')}</span>
          </div>
          <h3>${escapeHtml(evt.title)}</h3>
          <p>${escapeHtml(evt.location || '')} ${evt.time ? '· ' + escapeHtml(evt.time) : ''}</p>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="btn btn-outline btn-sm" data-edit-evt="${escapeHtml(evt.id)}">수정</button>
          <button type="button" class="btn btn-danger btn-sm" data-del-evt="${escapeHtml(evt.id)}">삭제</button>
        </div>
      </div>
    `).join('');

    els.adminEventsList.querySelectorAll('[data-edit-evt]').forEach(btn => {
      btn.addEventListener('click', () => fillEventForm(btn.dataset.editEvt));
    });
    els.adminEventsList.querySelectorAll('[data-del-evt]').forEach(btn => {
      btn.addEventListener('click', () => handleDeleteEvent(btn.dataset.delEvt));
    });
  }

  function renderResourceList() {
    els.resourceCountBadge.textContent = `${resources.length}건`;
    if (resources.length === 0) {
      els.adminResourcesList.innerHTML = '<div class="empty-state">등록된 자료가 없습니다.</div>';
      return;
    }

    const sorted = [...resources].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    els.adminResourcesList.innerHTML = sorted.map(res => `
      <div class="admin-item">
        <div>
          <div style="display:flex; gap:6px; align-items:center;">
            <span class="badge badge-indigo">${escapeHtml(res.subject || '융합')}</span>
            <span style="font-size:0.8rem; color:#64748b;">${escapeHtml(res.createdAt || '')}</span>
          </div>
          <h3>${escapeHtml(res.title)}</h3>
          <p>${escapeHtml(res.fileName || res.fileUrl || '링크 없음')}</p>
        </div>
        <div class="admin-item-actions">
          ${res.fileUrl && res.fileUrl !== '#demo-file'
            ? `<a href="${escapeHtml(res.fileUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">열기</a>`
            : ''}
          <button type="button" class="btn btn-outline btn-sm" data-edit-res="${escapeHtml(res.id)}">수정</button>
          <button type="button" class="btn btn-danger btn-sm" data-del-res="${escapeHtml(res.id)}">삭제</button>
        </div>
      </div>
    `).join('');

    els.adminResourcesList.querySelectorAll('[data-edit-res]').forEach(btn => {
      btn.addEventListener('click', () => fillResourceForm(btn.dataset.editRes));
    });
    els.adminResourcesList.querySelectorAll('[data-del-res]').forEach(btn => {
      btn.addEventListener('click', () => handleDeleteResource(btn.dataset.delRes));
    });
  }

  /* ===========================
   * 일정 폼 제어
   * =========================== */
  function resetEventForm() {
    els.eventForm.reset();
    els.evtId.value = '';
    els.eventFormTitle.textContent = '새 일정 등록';
    els.eventResetBtn.style.display = 'none';
  }

  function fillEventForm(id) {
    const evt = events.find(e => String(e.id) === String(id));
    if (!evt) return;
    els.evtId.value = evt.id;
    els.evtTitle.value = evt.title || '';
    els.evtCategory.value = evt.category || '세미나';
    els.evtStatus.value = evt.status || '예정';
    els.evtStartDate.value = evt.startDate || '';
    els.evtEndDate.value = evt.endDate || '';
    els.evtTime.value = evt.time || '';
    els.evtLocation.value = evt.location || '';
    els.evtSummary.value = evt.summary || '';
    els.evtDetails.value = evt.details || '';
    els.evtRegisterUrl.value = evt.registerUrl || '';

    els.eventFormTitle.textContent = '일정 수정';
    els.eventResetBtn.style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteEvent(id) {
    if (!confirm('이 일정을 삭제하시겠습니까?')) return;
    try {
      const res = await API.deleteEvent(id);
      if (!res.success) throw new Error(res.error || '삭제 실패');
      showToast('일정이 삭제되었습니다.');
      if (els.evtId.value === id) resetEventForm();
      await loadAllData();
    } catch (err) {
      showToast('오류: ' + err.message);
    }
  }

  els.eventResetBtn.addEventListener('click', resetEventForm);
  els.eventForm.addEventListener('submit', async e => {
    e.preventDefault();
    els.eventSubmitBtn.disabled = true;
    els.eventSubmitBtn.textContent = '저장 중...';

    try {
      const payload = {
        id: els.evtId.value || undefined,
        title: els.evtTitle.value.trim(),
        category: els.evtCategory.value,
        status: els.evtStatus.value,
        startDate: els.evtStartDate.value,
        endDate: els.evtEndDate.value || els.evtStartDate.value,
        time: els.evtTime.value.trim(),
        location: els.evtLocation.value.trim(),
        summary: els.evtSummary.value.trim(),
        details: els.evtDetails.value.trim(),
        registerUrl: els.evtRegisterUrl.value.trim()
      };
      const res = await API.saveEvent(payload);
      if (!res.success) throw new Error(res.error || '저장 실패');
      showToast('일정이 저장되었습니다.');
      resetEventForm();
      await loadAllData();
    } catch (err) {
      showToast('오류: ' + err.message);
    } finally {
      els.eventSubmitBtn.disabled = false;
      els.eventSubmitBtn.textContent = '일정 저장';
    }
  });

  /* ===========================
   * 자료 폼 제어 (파일 Base64 변환 포함)
   * =========================== */
  function resetResourceForm() {
    els.resourceForm.reset();
    els.resId.value = '';
    els.resFileId.value = '';
    els.resFileName.value = '';
    els.resAuthor.value = 'AI 융합교육 연구회';
    els.resourceFormTitle.textContent = '새 자료 등록';
    els.resourceResetBtn.style.display = 'none';
  }

  function fillResourceForm(id) {
    const res = resources.find(r => String(r.id) === String(id));
    if (!res) return;
    els.resId.value = res.id;
    els.resFileId.value = res.fileId || '';
    els.resFileName.value = res.fileName || '';
    els.resTitle.value = res.title || '';
    els.resSubject.value = res.subject || '수학';
    els.resAuthor.value = res.author || 'AI 융합교육 연구회';
    els.resDescription.value = res.description || '';
    els.resTags.value = res.tags || '';
    els.resFileUrl.value = (res.fileUrl && res.fileUrl !== '#demo-file') ? res.fileUrl : '';
    els.resFile.value = '';

    els.resourceFormTitle.textContent = '자료 수정';
    els.resourceResetBtn.style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64
        });
      };
      reader.onerror = () => reject(new Error('파일을 읽는 중 오류가 발생했습니다.'));
      reader.readAsDataURL(file);
    });
  }

  async function handleDeleteResource(id) {
    if (!confirm('이 자료를 삭제하시겠습니까? (Google Drive 첨부 파일도 휴지통으로 이동됩니다)')) return;
    try {
      const res = await API.deleteResource(id);
      if (!res.success) throw new Error(res.error || '삭제 실패');
      showToast('자료가 삭제되었습니다.');
      if (els.resId.value === id) resetResourceForm();
      await loadAllData();
    } catch (err) {
      showToast('오류: ' + err.message);
    }
  }

  els.resourceResetBtn.addEventListener('click', resetResourceForm);
  els.resourceForm.addEventListener('submit', async e => {
    e.preventDefault();
    const file = els.resFile.files[0];
    if (file && file.size > MAX_FILE_SIZE_BYTES) {
      showToast('파일 크기는 15MB 이하만 직접 업로드할 수 있습니다. 대용량 파일은 Google Drive 링크로 등록해 주세요.');
      return;
    }

    els.resourceSubmitBtn.disabled = true;
    els.resourceSubmitBtn.textContent = file ? '파일 업로드 및 저장 중...' : '저장 중...';

    try {
      let filePayload = null;
      if (file) {
        filePayload = await readFileAsBase64(file);
      }

      const payload = {
        id: els.resId.value || undefined,
        title: els.resTitle.value.trim(),
        subject: els.resSubject.value,
        author: els.resAuthor.value.trim() || 'AI 융합교육 연구회',
        description: els.resDescription.value.trim(),
        tags: els.resTags.value.trim(),
        fileUrl: els.resFileUrl.value.trim(),
        fileName: els.resFileName.value || '',
        fileId: els.resFileId.value || ''
      };

      const res = await API.saveResource(payload, filePayload);
      if (!res.success) throw new Error(res.error || '저장 실패');
      showToast('자료가 저장되었습니다.');
      resetResourceForm();
      await loadAllData();
    } catch (err) {
      showToast('오류: ' + err.message);
    } finally {
      els.resourceSubmitBtn.disabled = false;
      els.resourceSubmitBtn.textContent = '자료 저장';
    }
  });

  /* ===========================
   * 탭 전환 & 로그인/로그아웃
   * =========================== */
  els.tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      els.tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      els.tabEvents.style.display = target === 'events' ? 'grid' : 'none';
      els.tabResources.style.display = target === 'resources' ? 'grid' : 'none';
    });
  });

  els.loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    clearLoginError();
    els.loginSubmitBtn.disabled = true;
    els.loginSubmitBtn.textContent = '확인 중...';

    try {
      const res = await API.login(els.adminPassword.value);
      if (!res.success) {
        showLoginError(res.error || '로그인에 실패했습니다.');
        return;
      }
      showDashboard();
      showToast('관리자 모드로 로그인했습니다.');
    } catch (err) {
      showLoginError('서버 연결 오류: ' + err.message);
    } finally {
      els.loginSubmitBtn.disabled = false;
      els.loginSubmitBtn.textContent = '로그인';
    }
  });

  els.logoutBtn.addEventListener('click', async () => {
    await API.logout();
    showLogin();
    showToast('로그아웃되었습니다.');
  });

  /* ===========================
   * 초기화
   * =========================== */
  async function init() {
    if (API.isDemoMode()) {
      els.demoBanner.classList.add('visible');
      els.loginDemoHint.classList.add('show');
    }
    const ok = await API.verifySession();
    if (ok) showDashboard();
    else showLogin();
  }

  init();
})();
