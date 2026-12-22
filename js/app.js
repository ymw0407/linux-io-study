(function (S) {
  'use strict';

  var STORAGE_DONE = 'linux_io_study_done_v2';
  var STORAGE_MEMO = 'linux_io_study_memo_v1';
  var STORAGE_THEME = 'linux_io_study_theme_v1';

  var state = {
    view: 'atlas',
    masterMode: 'buffered',
    masterDir: 'read',
    masterStep: -1,
    masterTimer: null,
    selectedConcept: 'page-cache',
    inspectorTab: 'explain', // 'explain' | 'sim' | 'memo'
    inspectorExpanded: false,
    modalOpen: false,
    detailScenario: 0,
    detailStep: 0,
    detailTimer: null,
    dirFilter: 'all',
    dirQuery: '',
    matrixFilter: 'all',
    done: loadJSON(STORAGE_DONE, {}),
    memos: loadJSON(STORAGE_MEMO, {}),
  };

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stopTimer(kind) {
    if (kind === 'master' && state.masterTimer) {
      clearInterval(state.masterTimer);
      state.masterTimer = null;
      var mb = document.getElementById('master-play');
      if (mb) mb.textContent = '자동 재생';
    }
    if (kind === 'detail' && state.detailTimer) {
      clearInterval(state.detailTimer);
      state.detailTimer = null;
      document.querySelectorAll('.js-detail-play').forEach(function (b) { b.textContent = '자동 재생'; });
    }
  }

  /* ---------------- Theme ---------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? '라이트 모드' : '다크 모드';
    try { localStorage.setItem(STORAGE_THEME, theme); } catch (e) {}
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_THEME); } catch (e) {}
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved);
    } else {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'light');
    }
  }

  /* ---------------- Progress ---------------- */
  function updateProgressPill() {
    var list = S.getConceptList();
    var doneCount = list.filter(function (c) { return !!state.done[c.id]; }).length;
    var el = document.getElementById('progress-pill');
    if (el) el.textContent = '완료 ' + doneCount + '/' + list.length;
    syncDoneDotsOnStack();
  }

  function syncDoneDotsOnStack() {
    var svg = document.querySelector('#master-svg-stage svg');
    if (!svg) return;
    svg.querySelectorAll('.svg-done-dot').forEach(function (d) { d.remove(); });
    svg.querySelectorAll('.svg-node[data-concept]').forEach(function (node) {
      var cid = node.getAttribute('data-concept');
      if (!state.done[cid]) return;
      var box = node.querySelector('.node-box');
      if (!box) return;
      var x = Number(box.getAttribute('x')) + Number(box.getAttribute('width')) - 11;
      var y = Number(box.getAttribute('y')) + 11;
      var dot = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      dot.setAttribute('class', 'svg-done-dot');
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', String(x));
      c.setAttribute('cy', String(y));
      c.setAttribute('r', '7');
      c.setAttribute('fill', 'var(--ok)');
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('x', String(x));
      t.setAttribute('y', String(y + 4));
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', '12');
      t.setAttribute('font-weight', '800');
      t.setAttribute('fill', 'var(--primary-fg)');
      t.textContent = '✓';
      dot.appendChild(c);
      dot.appendChild(t);
      node.appendChild(dot);
    });
  }

  /* ---------------- SVG Step Highlight ---------------- */
  function applySvgStep(container, stepObj, selectedConceptId) {
    if (!container) return;
    var nodes = container.querySelectorAll('.svg-node');
    var edges = container.querySelectorAll('.svg-edge');
    var badges = container.querySelectorAll('.svg-badge');

    if (!stepObj) {
      nodes.forEach(function (n) {
        n.classList.remove('is-dim', 'is-active', 'is-bypassed');
        var isSel = selectedConceptId && n.getAttribute('data-concept') === selectedConceptId;
        n.classList.toggle('is-selected', !!isSel);
      });
      edges.forEach(function (e) { e.classList.remove('is-dim', 'flow-active'); });
      badges.forEach(function (b) { b.classList.add('is-hidden-badge'); });
      return;
    }

    var activeN = stepObj.nodes || [];
    var bypassN = stepObj.bypassNodes || [];
    var activeE = stepObj.edges || [];
    var activeB = stepObj.badges || [];

    nodes.forEach(function (n) {
      var id = n.getAttribute('data-node');
      var isBypass = bypassN.indexOf(id) !== -1;
      var hit = !isBypass && activeN.indexOf(id) !== -1;
      n.classList.toggle('is-bypassed', isBypass);
      n.classList.toggle('is-active', hit);
      n.classList.toggle('is-dim', activeN.length > 0 && !hit && !isBypass);
      var isSel = selectedConceptId && n.getAttribute('data-concept') === selectedConceptId;
      n.classList.toggle('is-selected', !!isSel);
    });

    edges.forEach(function (e) {
      var id = e.getAttribute('data-edge');
      var hit = activeE.indexOf(id) !== -1;
      e.classList.toggle('flow-active', hit);
      e.classList.toggle('is-dim', activeE.length > 0 && !hit);
    });

    badges.forEach(function (b) {
      var id = b.getAttribute('data-badge');
      b.classList.toggle('is-hidden-badge', activeB.indexOf(id) === -1);
    });
  }

  /* ---------------- View Switch ---------------- */
  function setView(viewName, skipHash) {
    state.view = viewName;
    stopTimer('master');
    stopTimer('detail');
    closeSimModal();

    ['atlas', 'directory', 'layers'].forEach(function (v) {
      var panel = document.getElementById('view-' + v);
      var btn = document.getElementById('nav-' + v);
      if (panel) panel.classList.toggle('is-hidden', v !== viewName);
      if (btn) btn.classList.toggle('is-active', v === viewName);
    });

    if (viewName === 'directory') renderDirectory();
    if (viewName === 'layers') renderLayerMatrix();
    if (!skipHash) syncHash();
  }

  function syncHash() {
    var parts = [];
    if (state.view !== 'atlas') parts.push('view=' + encodeURIComponent(state.view));
    if (state.view === 'atlas' && state.selectedConcept) {
      parts.push('concept=' + encodeURIComponent(state.selectedConcept));
    }
    var hash = parts.length ? '#' + parts.join('&') : '';
    if (window.location.hash !== hash) {
      history.replaceState(null, '', hash || window.location.pathname + window.location.search);
    }
  }

  function parseHash() {
    var raw = (window.location.hash || '').replace(/^#/, '');
    if (!raw) return;
    var kv = {};
    raw.split('&').forEach(function (pair) {
      var idx = pair.indexOf('=');
      if (idx > 0) kv[decodeURIComponent(pair.slice(0, idx))] = decodeURIComponent(pair.slice(idx + 1));
    });
    if (kv.concept && S.CONCEPTS[kv.concept]) {
      state.selectedConcept = kv.concept;
      state.inspectorTab = 'explain';
      state.detailScenario = 0;
      state.detailStep = 0;
    }
    if (kv.view === 'directory' || kv.view === 'layers' || kv.view === 'atlas') {
      state.view = kv.view;
    }
  }

  /* ---------------- Master Linux I/O Stack ---------------- */
  function getMasterSteps() {
    return S.MASTER_SCENARIOS[state.masterMode][state.masterDir];
  }

  function renderMasterPipeline() {
    document.querySelectorAll('#master-mode-bar .seg-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-mode') === state.masterMode);
    });
    document.querySelectorAll('#master-dir-bar .seg-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-dir') === state.masterDir);
    });

    var stage = document.getElementById('master-svg-stage');
    if (!stage.querySelector('svg')) {
      stage.innerHTML = S.renderMasterSVG();
      stage.querySelectorAll('.svg-node[data-concept]').forEach(function (node) {
        node.addEventListener('click', function () {
          var cid = node.getAttribute('data-concept');
          if (cid && S.CONCEPTS[cid]) {
            selectConcept(cid, window.innerWidth <= 1080);
          }
        });
      });
      syncDoneDotsOnStack();
    }

    updateMasterStepUI();
  }

  function updateMasterStepUI() {
    var steps = getMasterSteps();
    if (state.masterStep >= steps.length) state.masterStep = steps.length - 1;
    var stage = document.getElementById('master-svg-stage');
    var stepObj = state.masterStep >= 0 ? steps[state.masterStep] : null;
    applySvgStep(stage, stepObj, state.selectedConcept);

    var pillsWrap = document.getElementById('master-step-pills');
    pillsWrap.innerHTML = steps.map(function (st, idx) {
      var cls = 'step-pill' + (idx === state.masterStep ? ' is-active' : '');
      return '<button type="button" class="' + cls + '" data-step="' + idx + '">' + (idx + 1) + '</button>';
    }).join('');
    pillsWrap.querySelectorAll('.step-pill').forEach(function (p) {
      p.addEventListener('click', function () {
        stopTimer('master');
        state.masterStep = Number(p.getAttribute('data-step'));
        updateMasterStepUI();
      });
    });

    document.getElementById('master-prev').disabled = state.masterStep <= 0;
    document.getElementById('master-next').disabled = state.masterStep >= steps.length - 1;

    var narr = document.getElementById('master-narration');
    if (!stepObj) {
      narr.innerHTML =
        '<div class="narration-head"><span class="narration-title">전체 스택 구조 보기 (선택: ' + esc(S.CONCEPTS[state.selectedConcept].shortTitle) + ')</span>' +
        '<span class="tag tag-primary">' + esc(state.masterMode.toUpperCase()) + ' · ' + esc(state.masterDir.toUpperCase()) + '</span></div>' +
        '<p class="narration-detail">단계 번호나 <strong>다음</strong>을 눌러 경로를 추적하거나, 아래 SVG의 아무 박스나 클릭해 오른쪽 패널에서 READ/WRITE 상세 설명을 확인하세요.</p>';
    } else {
      var chips = (stepObj.symbols || []).map(function (sym) {
        return '<span class="symbol-chip">' + esc(sym) + '</span>';
      }).join('');
      narr.innerHTML =
        '<div class="narration-head"><span class="narration-title">' + esc(stepObj.title) + '</span>' +
        '<span class="tag tag-primary">단계 ' + (state.masterStep + 1) + ' / ' + steps.length + '</span></div>' +
        '<p class="narration-detail">' + esc(stepObj.detail) + '</p>' +
        (chips ? '<div class="symbol-row">' + chips + '</div>' : '');
    }
  }

  /* ---------------- Mini Simulator Renderer (Shared: Inspector & Modal) ---------------- */
  function buildSimMarkup(concept, wrapClass) {
    var sc = concept.scenarios[state.detailScenario];
    var html = '';
    html += '<div class="control-bar" style="margin-bottom:8px">';
    if (concept.scenarios.length > 1) {
      html += '<div class="segmented js-sim-sc-bar" role="tablist">';
      concept.scenarios.forEach(function (s, idx) {
        html += '<button type="button" class="seg-btn' + (idx === state.detailScenario ? ' is-active' : '') + '" data-sc="' + idx + '">' + esc(s.label) + '</button>';
      });
      html += '</div>';
    } else {
      html += '<span class="tag">' + esc(sc.label) + '</span>';
    }
    if (wrapClass === 'inspector-svg-wrap') {
      html += '<button id="open-sim-modal" type="button" class="btn">크게 보기</button>';
    }
    html += '</div>';

    html += '<div class="svg-wrap ' + wrapClass + ' js-sim-stage">' + sc.svg + '</div>';
    html += '<div class="stepper"><div class="step-pills js-sim-pills"></div>';
    html += '<div class="step-actions">';
    html += '<button type="button" class="btn js-detail-prev">이전</button>';
    html += '<button type="button" class="btn btn-primary js-detail-next">다음</button>';
    html += '<button type="button" class="btn js-detail-play">' + (state.detailTimer ? '일시정지' : '자동 재생') + '</button>';
    html += '<button type="button" class="btn js-detail-reset">전체</button>';
    html += '</div></div>';
    html += '<div class="narration-box js-sim-narration"></div>';
    return html;
  }

  function wireSimContainer(rootEl) {
    var c = S.CONCEPTS[state.selectedConcept];
    if (!c || !c.scenarios || !c.scenarios.length || !rootEl) return;

    rootEl.querySelectorAll('.js-sim-sc-bar .seg-btn').forEach(function (sb) {
      sb.addEventListener('click', function () {
        stopTimer('detail');
        state.detailScenario = Number(sb.getAttribute('data-sc'));
        state.detailStep = 0;
        renderConceptDetail();
        if (state.modalOpen) renderSimModalBody();
      });
    });

    var modalBtn = rootEl.querySelector('#open-sim-modal');
    if (modalBtn) {
      modalBtn.addEventListener('click', openSimModal);
    }

    rootEl.querySelectorAll('.js-detail-prev').forEach(function (b) {
      b.addEventListener('click', function () {
        stopTimer('detail');
        if (state.detailStep > 0) { state.detailStep--; updateDetailStepUI(); }
      });
    });
    rootEl.querySelectorAll('.js-detail-next').forEach(function (b) {
      b.addEventListener('click', function () {
        stopTimer('detail');
        var steps = c.scenarios[state.detailScenario].steps;
        if (state.detailStep < steps.length - 1) { state.detailStep++; updateDetailStepUI(); }
      });
    });
    rootEl.querySelectorAll('.js-detail-reset').forEach(function (b) {
      b.addEventListener('click', function () {
        stopTimer('detail');
        state.detailStep = -1;
        updateDetailStepUI();
      });
    });
    rootEl.querySelectorAll('.js-detail-play').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.detailTimer) { stopTimer('detail'); return; }
        var steps = c.scenarios[state.detailScenario].steps;
        if (state.detailStep < 0 || state.detailStep >= steps.length - 1) state.detailStep = 0;
        updateDetailStepUI();
        document.querySelectorAll('.js-detail-play').forEach(function (x) { x.textContent = '일시정지'; });
        state.detailTimer = setInterval(function () {
          if (state.detailStep < steps.length - 1) {
            state.detailStep++;
            updateDetailStepUI();
          } else {
            stopTimer('detail');
          }
        }, 2300);
      });
    });
  }

  function updateDetailStepUI() {
    var c = S.CONCEPTS[state.selectedConcept];
    if (!c || !c.scenarios || !c.scenarios.length) return;
    var steps = c.scenarios[state.detailScenario].steps;
    if (state.detailStep >= steps.length) state.detailStep = steps.length - 1;
    var stepObj = state.detailStep >= 0 ? steps[state.detailStep] : null;

    document.querySelectorAll('.js-sim-stage').forEach(function (stage) {
      applySvgStep(stage, stepObj, null);
    });

    document.querySelectorAll('.js-sim-pills').forEach(function (wrap) {
      wrap.innerHTML = steps.map(function (st, idx) {
        return '<button type="button" class="step-pill' + (idx === state.detailStep ? ' is-active' : '') + '" data-dstep="' + idx + '">' + (idx + 1) + '</button>';
      }).join('');
      wrap.querySelectorAll('.step-pill').forEach(function (p) {
        p.addEventListener('click', function () {
          stopTimer('detail');
          state.detailStep = Number(p.getAttribute('data-dstep'));
          updateDetailStepUI();
        });
      });
    });

    document.querySelectorAll('.js-detail-prev').forEach(function (b) { b.disabled = state.detailStep <= 0; });
    document.querySelectorAll('.js-detail-next').forEach(function (b) { b.disabled = state.detailStep >= steps.length - 1; });

    document.querySelectorAll('.js-sim-narration').forEach(function (narr) {
      if (!stepObj) {
        narr.innerHTML =
          '<div class="narration-head"><span class="narration-title">전체 도식 보기</span></div>' +
          '<p class="narration-detail">번호나 다음 버튼을 눌러 단계별로 흐름을 따라가 보세요.</p>';
      } else {
        var chips = (stepObj.symbols || []).map(function (sym) {
          return '<span class="symbol-chip">' + esc(sym) + '</span>';
        }).join('');
        narr.innerHTML =
          '<div class="narration-head"><span class="narration-title">' + esc(stepObj.title) + '</span>' +
          '<span class="tag tag-primary">단계 ' + (state.detailStep + 1) + ' / ' + steps.length + '</span></div>' +
          '<p class="narration-detail">' + esc(stepObj.detail) + '</p>' +
          (chips ? '<div class="symbol-row">' + chips + '</div>' : '');
      }
    });
  }

  /* ---------------- Simulator Modal ---------------- */
  function openSimModal() {
    var c = S.CONCEPTS[state.selectedConcept];
    if (!c || !c.scenarios || !c.scenarios.length) return;
    state.modalOpen = true;
    document.getElementById('sim-modal-title').textContent = c.title + ' 시뮬레이터';
    document.getElementById('sim-modal').classList.remove('is-hidden');
    renderSimModalBody();
  }

  function renderSimModalBody() {
    var c = S.CONCEPTS[state.selectedConcept];
    var body = document.getElementById('sim-modal-body');
    if (!c || !c.scenarios || !body) return;
    body.innerHTML = buildSimMarkup(c, 'modal-svg-wrap');
    wireSimContainer(body);
    updateDetailStepUI();
  }

  function closeSimModal() {
    state.modalOpen = false;
    var m = document.getElementById('sim-modal');
    if (m) m.classList.add('is-hidden');
    var b = document.getElementById('sim-modal-body');
    if (b) b.innerHTML = '';
  }

  /* ---------------- Detailed Component Inspector ---------------- */
  function selectConcept(conceptId, scrollIntoView) {
    if (!S.CONCEPTS[conceptId]) return;
    stopTimer('detail');
    closeSimModal();
    state.selectedConcept = conceptId;
    state.detailScenario = 0;
    state.detailStep = 0;
    var hasSim = !!(S.CONCEPTS[conceptId].scenarios && S.CONCEPTS[conceptId].scenarios.length);
    if (state.inspectorTab === 'sim' && !hasSim) {
      state.inspectorTab = 'explain';
    }

    if (state.view !== 'atlas') setView('atlas', true);
    renderConceptDetail();
    updateMasterStepUI();
    syncHash();

    if (scrollIntoView) {
      var card = document.getElementById('concept-detail-card');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderConceptDetail() {
    var c = S.CONCEPTS[state.selectedConcept];
    var card = document.getElementById('concept-detail-card');
    if (!c || !card) return;

    var hasSim = !!(c.scenarios && c.scenarios.length);
    var axisTag = c.axis === 'mem'
      ? '<span class="tag tag-mem">메모리 축</span>'
      : c.axis === 'io'
        ? '<span class="tag tag-io">스토리지 축</span>'
        : '<span class="tag tag-primary">두 축 연결</span>';
    var zoneTag = '<span class="tag">' + esc(c.zone) + '</span>';
    var layerTags = (c.layers || []).map(function (l) { return '<span class="tag">' + esc(l) + '</span>'; }).join('');
    var isDone = !!state.done[c.id];

    var html = '';
    html += '<div class="inspector-top-row">';
    html += '<div class="tag-row">' + zoneTag + axisTag + layerTags + '</div>';
    html += '<div class="step-actions">';
    html += '<button id="expand-btn" type="button" class="btn">' + (state.inspectorExpanded ? '나란히 보기' : '넓게 보기') + '</button>';
    html += '<button id="detail-done-btn" type="button" class="btn ' + (isDone ? 'btn-ok' : '') + '">' + (isDone ? '완료됨 ✓' : '완료 체크') + '</button>';
    html += '</div></div>';

    html += '<div class="card-head compact-head" style="display:block">';
    html += '<h2 class="card-title">' + esc(c.title) + '</h2>';
    html += '<p class="card-desc">' + esc(c.summary) + '</p>';
    html += '</div>';

    if (c.dataUnit) {
      html += '<div class="unit-bar">데이터 단위: ' + esc(c.dataUnit) + '</div>';
    }

    html += '<div class="inspector-tabs" role="tablist">';
    html += '<button type="button" class="itab-btn' + (state.inspectorTab === 'explain' ? ' is-active' : '') + '" data-itab="explain">상세 설명 (READ/WRITE)</button>';
    if (hasSim) {
      html += '<button type="button" class="itab-btn' + (state.inspectorTab === 'sim' ? ' is-active' : '') + '" data-itab="sim">미니 시뮬레이터</button>';
    }
    html += '<button type="button" class="itab-btn' + (state.inspectorTab === 'memo' ? ' is-active' : '') + '" data-itab="memo">내 메모</button>';
    html += '</div>';

    if (state.inspectorTab === 'explain') {
      html += '<div class="rw-grid">';
      html += '<div class="rw-box is-read"><h4>READ (읽기) 시 하는 일</h4><p>' + esc(c.readRole) + '</p></div>';
      html += '<div class="rw-box is-write"><h4>WRITE (쓰기) 시 하는 일</h4><p>' + esc(c.writeRole) + '</p></div>';
      html += '</div>';

      html += '<div class="sub-card"><h3>내부 핵심 구조 · 커널 함수</h3><ul>';
      (c.internals || []).forEach(function (item) { html += '<li>' + esc(item) + '</li>'; });
      html += '</ul></div>';

      if (c.tools && c.tools.length) {
        html += '<div class="sub-card"><h3>실전 관측 · 확인 도구</h3><div class="tool-chips">';
        c.tools.forEach(function (t) { html += '<span class="tool-chip">' + esc(t) + '</span>'; });
        html += '</div></div>';
      }

      if (c.symmetryTable) {
        html += '<div class="sub-card"><h3>CPU vs 장치 (1:1 대칭 구조)</h3><div class="data-table-wrap"><table class="data-table"><thead><tr>';
        c.symmetryTable.headers.forEach(function (h) { html += '<th>' + h + '</th>'; });
        html += '</tr></thead><tbody>';
        c.symmetryTable.rows.forEach(function (r) {
          html += '<tr>' + r.map(function (cell) { return '<td>' + cell + '</td>'; }).join('') + '</tr>';
        });
        html += '</tbody></table></div></div>';
      }

      html += '<div class="sub-card"><h3>동급 짝꿍 &amp; 연결된 계층</h3><div class="peer-chips" style="margin-bottom:7px">';
      (c.peers || []).forEach(function (p) {
        if (p.id && S.CONCEPTS[p.id]) {
          html += '<button type="button" class="peer-chip is-link" data-jump="' + esc(p.id) + '">' + esc(p.label) + ' &rarr;</button>';
        } else {
          html += '<span class="peer-chip peer-chip-static">' + esc(p.label) + '</span>';
        }
      });
      html += '</div>';
      if (c.related && c.related.length) {
        html += '<div style="font-size:12px;color:var(--text-muted);margin-bottom:4px">위/아래 연결 개념:</div><div class="peer-chips">';
        c.related.forEach(function (rid) {
          var rc = S.CONCEPTS[rid];
          if (rc) html += '<button type="button" class="peer-chip" data-jump="' + esc(rid) + '">' + esc(rc.shortTitle) + '</button>';
        });
        html += '</div>';
      }
      html += '</div>';

      html += '<div class="sub-card"><h3>자주 헷갈리는 포인트</h3><ul>';
      (c.pitfalls || []).forEach(function (pf) { html += '<li>' + esc(pf) + '</li>'; });
      html += '</ul></div>';
    } else if (state.inspectorTab === 'sim' && hasSim) {
      if (state.detailScenario >= c.scenarios.length) state.detailScenario = 0;
      html += buildSimMarkup(c, 'inspector-svg-wrap');
    } else if (state.inspectorTab === 'memo') {
      var memoVal = state.memos[c.id] || '';
      html += '<div class="sub-card"><div class="inspector-top-row">';
      html += '<h3 style="margin:0">내 정리 메모 (브라우저 저장)</h3>';
      html += '<div class="step-actions"><span id="memo-status" class="memo-status"></span>';
      html += '<button id="memo-copy" type="button" class="btn">Markdown 복사</button></div></div>';
      html += '<textarea id="memo-textarea" class="memo-textarea" placeholder="직접 이해한 내용, 헷갈렸던 지점, 추가로 정리할 링크를 적어 두세요.">' + esc(memoVal) + '</textarea>';
      html += '</div>';
    }

    card.innerHTML = html;

    document.getElementById('expand-btn').addEventListener('click', function () {
      state.inspectorExpanded = !state.inspectorExpanded;
      document.getElementById('split-layout').classList.toggle('is-expanded', state.inspectorExpanded);
      renderConceptDetail();
      if (state.inspectorExpanded) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.getElementById('detail-done-btn').addEventListener('click', function () {
      state.done[c.id] = !state.done[c.id];
      if (!state.done[c.id]) delete state.done[c.id];
      saveJSON(STORAGE_DONE, state.done);
      updateProgressPill();
      renderConceptDetail();
    });

    card.querySelectorAll('.itab-btn').forEach(function (tb) {
      tb.addEventListener('click', function () {
        stopTimer('detail');
        state.inspectorTab = tb.getAttribute('data-itab');
        renderConceptDetail();
      });
    });

    card.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectConcept(btn.getAttribute('data-jump'), false);
      });
    });

    var memoEl = document.getElementById('memo-textarea');
    if (memoEl) {
      var memoStatus = document.getElementById('memo-status');
      memoEl.addEventListener('input', function () {
        state.memos[c.id] = memoEl.value;
        saveJSON(STORAGE_MEMO, state.memos);
        memoStatus.textContent = '저장됨';
        clearTimeout(memoEl._t);
        memoEl._t = setTimeout(function () { memoStatus.textContent = ''; }, 1400);
      });
      document.getElementById('memo-copy').addEventListener('click', function () {
        var md = '## ' + c.title + '\n\n' + (memoEl.value || c.summary) + '\n';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(md).then(function () {
            memoStatus.textContent = '복사 완료';
          }).catch(function () { memoStatus.textContent = '복사 실패'; });
        } else {
          memoStatus.textContent = '브라우저 미지원';
        }
      });
    }

    if (state.inspectorTab === 'sim' && hasSim) {
      wireSimContainer(card);
      updateDetailStepUI();
    }
  }

  /* ---------------- View 2: Concept Directory ---------------- */
  function renderDirectory() {
    var grid = document.getElementById('dir-grid');
    if (!grid) return;
    var q = state.dirQuery.trim().toLowerCase();
    var f = state.dirFilter;

    var list = S.getConceptList().filter(function (c) {
      var hasSim = !!(c.scenarios && c.scenarios.length);
      if (f === 'sim' && !hasSim) return false;
      if (/^L[1-6]$/.test(f) && (c.layers || []).indexOf(f) === -1) return false;
      if (q) {
        var blob = [
          c.title, c.summary, c.readRole, c.writeRole, c.dataUnit,
          (c.layers || []).join(' '),
          (c.internals || []).join(' '),
          (c.tools || []).join(' '),
          (c.peers || []).map(function (p) { return p.label; }).join(' '),
        ].join(' ').toLowerCase();
        return blob.indexOf(q) !== -1;
      }
      return true;
    });

    if (!list.length) {
      grid.innerHTML = '<p style="color:var(--text-muted)">조건에 맞는 개념이 없습니다.</p>';
      return;
    }

    grid.innerHTML = list.map(function (c) {
      var isDone = !!state.done[c.id];
      var hasSim = !!(c.scenarios && c.scenarios.length);
      var layers = (c.layers || []).map(function (l) { return '<span class="tag">' + esc(l) + '</span>'; }).join('');
      return (
        '<button type="button" class="dir-card" data-open="' + esc(c.id) + '">' +
        '<div>' +
        '<div class="tag-row" style="margin-bottom:7px">' + layers +
        (hasSim ? '<span class="tag tag-done">시뮬레이터</span>' : '<span class="tag">상세 설명</span>') +
        (isDone ? '<span class="tag tag-primary">완료</span>' : '') + '</div>' +
        '<h3 class="dir-card-title">' + esc(c.title) + '</h3>' +
        '<p class="dir-card-desc">' + esc(c.summary) + '</p>' +
        '</div>' +
        '<span style="font-size:12px;font-weight:700;color:var(--primary)">스택 지도에서 보기 &rarr;</span>' +
        '</button>'
      );
    }).join('');

    grid.querySelectorAll('[data-open]').forEach(function (card) {
      card.addEventListener('click', function () {
        state.inspectorTab = 'explain';
        selectConcept(card.getAttribute('data-open'), true);
      });
    });
  }

  /* ---------------- View 3: 6-Layer Peer Matrix ---------------- */
  var MATRIX_FILTERS = {
    all: { dim: [], bypass: [], footer: '같은 가로줄이 동일한 높이(동급)입니다. 칩을 누르면 스택 지도와 상세 설명이 열립니다.' },
    odirect: { dim: ['l1-mem', 'l2-mem'], bypass: ['l3-io'], footer: 'O_DIRECT는 L3의 OS Page Cache만 우회합니다. L4(FS·DM·blk-mq·드라이버)와 유저 버퍼용 Page Table/TLB는 그대로 통과합니다.' },
    mmap: { dim: ['l1-io', 'l5-io'], bypass: [], footer: 'mmap은 L2(VMA <-> VFS)와 L3(Page Table <-> Page Cache)를 직접 연결해 TLB Hit 시 하위 스토리지 계층 없이 DRAM을 읽습니다.' },
    caches: { dim: ['l1-mem', 'l1-io', 'l2-mem', 'l2-io', 'l3-mem', 'l4-mem', 'l4-io', 'l5-io', 'l6-mem'], bypass: [], footer: 'L5(TLB · L1~L3 · IOTLB)는 CPU SRAM 캐시, L3(Page Cache · dcache · DB Buffer Pool)는 DRAM 캐시, L6는 SSD 내부 캐시입니다.' },
  };

  function renderLayerMatrix() {
    document.querySelectorAll('#matrix-filter-bar .seg-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-mfilter') === state.matrixFilter);
    });
    var cfg = MATRIX_FILTERS[state.matrixFilter];
    var wrap = document.getElementById('layer-matrix');

    function cellHtml(cell, axisClass) {
      var isDim = cfg.dim.indexOf(cell.key) !== -1;
      var isBypass = cfg.bypass.indexOf(cell.key) !== -1;
      var cls = 'layer-axis-cell ' + axisClass + (isDim ? ' is-dim' : '') + (isBypass ? ' is-bypass' : '');
      var links = (cell.links || []).map(function (cid) {
        var c = S.CONCEPTS[cid];
        return c ? '<button type="button" class="peer-chip is-link" data-mjump="' + esc(cid) + '">' + esc(c.shortTitle) + ' &rarr;</button>' : '';
      }).join('');
      return (
        '<div class="' + cls + '">' +
        '<div class="layer-cell-title"><span>' + esc(cell.title) + '</span>' +
        (isBypass ? '<span class="tag" style="color:var(--err);border-color:var(--err);background:var(--card)">우회 (Bypass)</span>' : '') +
        '</div>' +
        '<div class="layer-cell-peers">' + esc(cell.peers) + '</div>' +
        (links ? '<div class="layer-cell-links">' + links + '</div>' : '') +
        '</div>'
      );
    }

    var html =
      '<div class="layer-matrix-head">' +
      '<span>계층</span>' +
      '<span style="color:var(--axis-mem)">축 A · 가상 메모리 &amp; 주소 변환</span>' +
      '<span style="color:var(--axis-io)">축 B · 파일 &amp; 스토리지 I/O</span>' +
      '</div>';

    S.LAYER_META.forEach(function (row) {
      html +=
        '<div class="layer-row">' +
        '<div class="layer-label-cell"><strong>' + esc(row.layer) + ' ' + esc(row.name) + '</strong><span>' + esc(row.sub) + '</span></div>' +
        cellHtml(row.mem, 'is-mem') +
        cellHtml(row.io, 'is-io') +
        '</div>';
    });

    wrap.innerHTML = html;
    wrap.querySelectorAll('[data-mjump]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.inspectorTab = 'explain';
        selectConcept(b.getAttribute('data-mjump'), true);
      });
    });

    document.getElementById('matrix-footer').textContent = cfg.footer;
  }

  /* ---------------- Boot & Events ---------------- */
  function init() {
    initTheme();
    parseHash();
    updateProgressPill();

    document.getElementById('theme-toggle').addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('nav-atlas').addEventListener('click', function () { setView('atlas'); });
    document.getElementById('nav-directory').addEventListener('click', function () { setView('directory'); });
    document.getElementById('nav-layers').addEventListener('click', function () { setView('layers'); });

    document.getElementById('sim-modal-close').addEventListener('click', closeSimModal);
    document.getElementById('sim-modal-backdrop').addEventListener('click', closeSimModal);

    document.querySelectorAll('#master-mode-bar .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        stopTimer('master');
        state.masterMode = b.getAttribute('data-mode');
        state.masterStep = 0;
        renderMasterPipeline();
      });
    });

    document.querySelectorAll('#master-dir-bar .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        stopTimer('master');
        state.masterDir = b.getAttribute('data-dir');
        state.masterStep = 0;
        renderMasterPipeline();
      });
    });

    document.getElementById('master-prev').addEventListener('click', function () {
      stopTimer('master');
      if (state.masterStep > 0) { state.masterStep--; updateMasterStepUI(); }
    });

    document.getElementById('master-next').addEventListener('click', function () {
      stopTimer('master');
      var steps = getMasterSteps();
      if (state.masterStep < steps.length - 1) { state.masterStep++; updateMasterStepUI(); }
    });

    document.getElementById('master-reset').addEventListener('click', function () {
      stopTimer('master');
      state.masterStep = -1;
      updateMasterStepUI();
    });

    document.getElementById('master-play').addEventListener('click', function () {
      if (state.masterTimer) { stopTimer('master'); return; }
      var steps = getMasterSteps();
      if (state.masterStep < 0 || state.masterStep >= steps.length - 1) state.masterStep = 0;
      updateMasterStepUI();
      document.getElementById('master-play').textContent = '일시정지';
      state.masterTimer = setInterval(function () {
        if (state.masterStep < steps.length - 1) {
          state.masterStep++;
          updateMasterStepUI();
        } else {
          stopTimer('master');
        }
      }, 2400);
    });

    document.getElementById('dir-search').addEventListener('input', function (e) {
      state.dirQuery = e.target.value;
      renderDirectory();
    });

    document.querySelectorAll('#dir-filter-bar .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.dirFilter = b.getAttribute('data-filter');
        document.querySelectorAll('#dir-filter-bar .seg-btn').forEach(function (x) {
          x.classList.toggle('is-active', x === b);
        });
        renderDirectory();
      });
    });

    document.querySelectorAll('#matrix-filter-bar .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.matrixFilter = b.getAttribute('data-mfilter');
        renderLayerMatrix();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.modalOpen) {
        closeSimModal();
        return;
      }
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || state.view !== 'atlas') return;

      if (state.modalOpen) {
        var c = S.CONCEPTS[state.selectedConcept];
        if (!c || !c.scenarios) return;
        var dSteps = c.scenarios[state.detailScenario].steps;
        if (e.key === 'ArrowRight' && state.detailStep < dSteps.length - 1) {
          stopTimer('detail'); state.detailStep++; updateDetailStepUI();
        } else if (e.key === 'ArrowLeft' && state.detailStep > 0) {
          stopTimer('detail'); state.detailStep--; updateDetailStepUI();
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        var steps = getMasterSteps();
        if (state.masterStep < steps.length - 1) {
          stopTimer('master'); state.masterStep++; updateMasterStepUI();
        }
      } else if (e.key === 'ArrowLeft') {
        if (state.masterStep > 0) {
          stopTimer('master'); state.masterStep--; updateMasterStepUI();
        }
      }
    });

    renderMasterPipeline();
    renderConceptDetail();
    setView(state.view, true);
  }

  document.addEventListener('DOMContentLoaded', init);
})(window.LinuxIOStudy);
