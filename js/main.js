/**
 * AI 융합교육 연구회 - 메인 페이지 스크립트
 */
(() => {
  let allEvents = [];
  let allResources = [];
  let selectedEventStatus = '전체';
  let selectedSubject = '전체';
  let searchQuery = '';

  const els = {
    demoBanner: document.getElementById('demoBanner'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    navLinks: document.getElementById('navLinks'),
    statEvents: document.getElementById('statEvents'),
    statResources: document.getElementById('statResources'),
    eventFilters: document.getElementById('eventFilters'),
    eventsContainer: document.getElementById('eventsContainer'),
    resourceFilters: document.getElementById('resourceFilters'),
    resourceSearch: document.getElementById('resourceSearch'),
    resourcesContainer: document.getElementById('resourcesContainer'),
    copyEmailBtn: document.getElementById('copyEmailBtn'),
    eventModal: document.getElementById('eventModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    modalBadges: document.getElementById('modalBadges'),
    modalTitle: document.getElementById('modalTitle'),
    modalMeta: document.getElementById('modalMeta'),
    modalDetails: document.getElementById('modalDetails'),
    modalFooter: document.getElementById('modalFooter'),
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
    showToast._t = setTimeout(() => els.toast.classList.remove('show'), 2600);
  }

  function statusBadgeClass(status) {
    if (status === '모집중') return 'badge-green';
    if (status === '예정') return 'badge-blue';
    return 'badge-gray';
  }

  function subjectBadgeClass(subject) {
    if (subject === '수학') return 'badge-indigo';
    if (subject === '과학') return 'badge-teal';
    if (subject === '융합') return 'badge-blue';
    if (subject === '정보/AI') return 'badge-amber';
    return 'badge-gray';
  }

  function formatDateRange(start, end) {
    if (!start) return '일정 미정';
    if (!end || start === end) return start;
    return `${start} ~ ${end}`;
  }

  /* ===========================
   * 일정 렌더링
   * =========================== */
  function renderEvents() {
    const filtered = allEvents
      .filter(evt => selectedEventStatus === '전체' || evt.status === selectedEventStatus)
      .sort((a, b) => String(b.startDate || '').localeCompare(String(a.startDate || '')));

    if (filtered.length === 0) {
      els.eventsContainer.innerHTML = '<div class="empty-state">해당 조건의 일정이 없습니다.</div>';
      return;
    }

    els.eventsContainer.innerHTML = filtered.map(evt => `
      <article class="event-card">
        <div class="card-meta">
          <span class="badge badge-blue">${escapeHtml(evt.category || '행사')}</span>
          <span class="badge ${statusBadgeClass(evt.status)}">${escapeHtml(evt.status || '예정')}</span>
        </div>
        <div class="event-date">📅 ${escapeHtml(formatDateRange(evt.startDate, evt.endDate))}</div>
        <h3>${escapeHtml(evt.title)}</h3>
        <div class="event-info">
          ${evt.time ? `<span>🕒 ${escapeHtml(evt.time)}</span>` : ''}
          ${evt.location ? `<span>📍 ${escapeHtml(evt.location)}</span>` : ''}
        </div>
        <p class="event-summary">${escapeHtml(evt.summary || '')}</p>
        <div class="card-footer">
          <button type="button" class="btn btn-outline btn-sm" data-event-id="${escapeHtml(evt.id)}">상세 보기</button>
          ${evt.registerUrl
            ? `<a href="${escapeHtml(evt.registerUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">참가 신청 ↗</a>`
            : ''}
        </div>
      </article>
    `).join('');

    els.eventsContainer.querySelectorAll('[data-event-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const evt = allEvents.find(e => String(e.id) === btn.dataset.eventId);
        if (evt) openEventModal(evt);
      });
    });
  }

  function openEventModal(evt) {
    els.modalBadges.innerHTML = `
      <span class="badge badge-blue">${escapeHtml(evt.category || '행사')}</span>
      <span class="badge ${statusBadgeClass(evt.status)}">${escapeHtml(evt.status || '예정')}</span>
    `;
    els.modalTitle.textContent = evt.title || '';
    els.modalMeta.innerHTML = `
      <div><strong>일시:</strong> ${escapeHtml(formatDateRange(evt.startDate, evt.endDate))} ${evt.time ? `(${escapeHtml(evt.time)})` : ''}</div>
      <div><strong>장소:</strong> ${escapeHtml(evt.location || '추후 공지')}</div>
    `;
    els.modalDetails.textContent = evt.details || evt.summary || '상세 안내 내용이 없습니다.';
    els.modalFooter.innerHTML = `
      ${evt.registerUrl
        ? `<a href="${escapeHtml(evt.registerUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">참가 신청 바로가기 ↗</a>`
        : ''}
      <button type="button" class="btn btn-outline" id="modalCloseFooterBtn">닫기</button>
    `;
    document.getElementById('modalCloseFooterBtn').addEventListener('click', closeEventModal);
    els.eventModal.classList.add('open');
  }

  function closeEventModal() {
    els.eventModal.classList.remove('open');
  }

  /* ===========================
   * 자료실 렌더링
   * =========================== */
  function renderResources() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allResources
      .filter(res => selectedSubject === '전체' || res.subject === selectedSubject)
      .filter(res => {
        if (!q) return true;
        const haystack = [res.title, res.description, res.tags, res.author, res.subject].join(' ').toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    if (filtered.length === 0) {
      els.resourcesContainer.innerHTML = '<div class="empty-state">검색 조건에 맞는 자료가 없습니다.</div>';
      return;
    }

    els.resourcesContainer.innerHTML = filtered.map(res => {
      const tags = String(res.tags || '').split(',').map(t => t.trim()).filter(Boolean);
      const hasLink = res.fileUrl && res.fileUrl !== '#demo-file';
      return `
        <article class="resource-card">
          <div class="card-meta">
            <span class="badge ${subjectBadgeClass(res.subject)}">${escapeHtml(res.subject || '융합')}</span>
            <span class="resource-author">${escapeHtml(res.createdAt || '')}</span>
          </div>
          <h3>${escapeHtml(res.title)}</h3>
          <p class="resource-desc">${escapeHtml(res.description || '')}</p>
          ${tags.length ? `<div class="tag-list">${tags.map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}</div>` : ''}
          <div class="card-footer">
            <span class="resource-author">작성: ${escapeHtml(res.author || '연구회')}</span>
            ${hasLink
              ? `<a href="${escapeHtml(res.fileUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">자료 열기 ↗</a>`
              : `<button type="button" class="btn btn-outline btn-sm" disabled>${escapeHtml(res.fileName || '링크 없음')}</button>`}
          </div>
        </article>
      `;
    }).join('');
  }

  /* ===========================
   * 데이터 로드 & 이벤트 바인딩
   * =========================== */
  async function loadData() {
    if (API.isDemoMode()) {
      els.demoBanner.classList.add('visible');
    }
    try {
      const res = await API.getAll();
      if (!res.success) throw new Error(res.error || '데이터를 불러오지 못했습니다.');
      allEvents = res.data.events || [];
      allResources = res.data.resources || [];

      els.statEvents.textContent = `${allEvents.length}건`;
      els.statResources.textContent = `${allResources.length}건`;

      renderEvents();
      renderResources();
    } catch (err) {
      els.eventsContainer.innerHTML = `<div class="empty-state">일정을 불러오는 중 오류가 발생했습니다.<br/><small>${escapeHtml(err.message)}</small></div>`;
      els.resourcesContainer.innerHTML = `<div class="empty-state">자료를 불러오는 중 오류가 발생했습니다.<br/><small>${escapeHtml(err.message)}</small></div>`;
    }
  }

  // 모바일 메뉴
  els.mobileMenuBtn.addEventListener('click', () => {
    els.navLinks.classList.toggle('open');
  });
  els.navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => els.navLinks.classList.remove('open'));
  });

  // 일정 필터
  els.eventFilters.addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    els.eventFilters.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    selectedEventStatus = btn.dataset.status;
    renderEvents();
  });

  // 자료실 필터 & 검색
  els.resourceFilters.addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    els.resourceFilters.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    selectedSubject = btn.dataset.subject;
    renderResources();
  });

  els.resourceSearch.addEventListener('input', e => {
    searchQuery = e.target.value;
    renderResources();
  });

  // 이메일 복사
  els.copyEmailBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.CONTACT_EMAIL);
      showToast('이메일 주소가 복사되었습니다: ' + SITE_CONFIG.CONTACT_EMAIL);
    } catch {
      showToast('이메일 주소: ' + SITE_CONFIG.CONTACT_EMAIL);
    }
  });

  // 모달 닫기
  els.closeModalBtn.addEventListener('click', closeEventModal);
  els.eventModal.addEventListener('click', e => {
    if (e.target === els.eventModal) closeEventModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeEventModal();
  });

  loadData();
})();
