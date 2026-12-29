/* Portfolio app.js v1.26.3 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.26.1 (2026-12-29) : 변경 없음 (버전 맞춤)
   v1.26 (2026-12-29) : 세계관 정리에 「스킬 이펙트 아웃라인」 — 목록 줄 버튼, 상세 창 (projects.json의 skillOutline)
   v1.25 (2026-12-03) : 세계관 정리 「VFX & Art」에 VFX가 걸린 세계관도 나옴, VFX 제목으로도 검색
   v1.24 (2026-12-03) : 세계관 정리에 VFX — 목록 줄에 미리보기 3개, 상세 창에 그 세계관 VFX 모음 (누르면 크게 보기)
   v1.23 (2026-12-03) : 게임 플레이 「위에 보이기 / 접어 두기」 (관리자 모드, Supabase 저장)
   v1.22 (2026-12-03) : 변경 없음 (버전 맞춤)
   v1.21 (2026-12-03) : 링크 열기/닫기 즉시 반영·저장 결과 안내, 닫힌 링크는 어디서든 클릭 차단, 마지막 상태 기억
   v1.20 (2026-12-03) : 프로젝트 링크 열림/닫힘 (닫힌 링크는 누를 수 없음, 관리자 모드에서 켜고 끔)
   v1.19 (2026-12-03) : 세계관 상세 창에 「이 세계관의 VFX 작업 보기」 (라이브러리 연동)
   v1.18 (2026-12-03) : 변경 없음 (버전 맞춤)
   v1.17 (2026-12-02) : 변경 없음 (버전 맞춤)
   v1.16 (2026-12-02) : 변경 없음 (버전 맞춤)
   v1.15 (2026-12-02) : 변경 없음 (버전 맞춤)
   v1.14 (2026-12-02) : VFX 아티스트 중심 — 대표작(featured)만 크게, 나머지는 「다른 작업」으로 접기, 첫 화면 세계관 목록 제거
   v1.13 (2026-12-02) : 디자인 개편 — 첫 화면 세계관 제목 목록, 세계관 정리 목록형, 게임 플레이·업데이트 로그 간결화, 작품별 고유 색
   v1.12 (2026-12-02) : 업데이트 로그 처음 표시 개수 5 → 3 (레이아웃 정리)
   v1.11 (2026-12-01) : 변경 없음 (버전 맞춤)
   v1.10 (2026-12-01) : 변경 없음 (버전 맞춤)
   v1.9 (2026-12-01) : 변경 없음 (버전 맞춤)
   v1.8 (2026-12-01) : 썸네일 없는 작업물은 코드명 아이콘, 밝은 로고 배경(thumbnailBg), 날짜 없는 작업물 표시 정리
   v1.7 : GitHub 커밋을 열 때마다 새로 확인 (1시간 캐시 제거), 마지막 확인 시각 표시
   v1.6 : 업데이트 시간(시:분) 표시 — GitHub 커밋 시각, 기록의 time 칸
   v1.5 : 다른 프로젝트 업데이트 자동 수집 (프로젝트 updates.json → 없으면 GitHub 커밋)
   v1.4 : 업데이트 로그(data/updates.json) + 바로가기 NEW·마지막 업데이트 표시
   v1.3 : 작업물 카드 썸네일 맞춤(thumbnailFit) 지원, 데이터 캐시 갱신
   v1.2 : 로고 배경(logoBg) 지원, 바로가기 데이터 캐시 갱신
   v1.1 : 프로젝트 바로가기 렌더링 추가, 썸네일 대체 이미지 수정 */
document.addEventListener('DOMContentLoaded', () => {
    let projectsData = [];
    let currentCategory = 'all';
    let searchQuery = '';

    const gridEl = document.getElementById('project-grid');
    const filterNav = document.getElementById('filter-nav');
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    const themeToggle = document.getElementById('theme-toggle');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalBody = document.getElementById('modal-body');
    const modalClose = document.getElementById('modal-close');

    // 테마 초기화 및 전환
    function initTheme() {
        const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
        applyTheme(savedTheme);
    }

    function applyTheme(theme) {
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            themeToggle.textContent = '어둡게 보기';
        } else {
            document.documentElement.removeAttribute('data-theme');
            themeToggle.textContent = '밝게 보기';
        }
        localStorage.setItem('portfolio-theme', theme);
    }

    themeToggle.addEventListener('click', () => {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        applyTheme(isLight ? 'dark' : 'light');
    });

    // 데이터 로딩
    async function fetchProjects() {
        try {
            const response = await fetch('data/projects.json?v=1.26.3');
            if (!response.ok) throw new Error('데이터 로드 실패');
            projectsData = await response.json();
            renderHero(projectsData);
            applyFilters();
        } catch (error) {
            console.error(error);
            gridEl.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #ef4444;">데이터를 불러오지 못했습니다.</p>`;
        }
    }

    // 공통: HTML 이스케이프
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));

    // 공통: 상대 시간 표시 (오늘 / 어제 / n일 전 / n주 전 / 날짜)
    function relativeDay(dateLike) {
        const d = new Date(dateLike);
        if (isNaN(d)) return '';
        const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
        const days = Math.round((startOf(new Date()) - startOf(d)) / 86400000);
        if (days <= 0) return '오늘';
        if (days === 1) return '어제';
        if (days < 7) return `${days}일 전`;
        if (days < 35) return `${Math.floor(days / 7)}주 전`;
        return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    }

    // 한국 시간 HH:MM
    const kstTime = (iso) => new Date(iso).toLocaleTimeString('ko-KR', {
        timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false
    });

    // 기록의 date(+time)를 하나의 시각으로 (time 없으면 null)
    function entryMoment(u) {
        if (u.at) return u.at;                                   // GitHub 커밋 (ISO)
        if (u.time && /^\d{1,2}:\d{2}$/.test(u.time)) {
            const [h, m] = u.time.split(':');
            return `${u.date}T${h.padStart(2, '0')}:${m}:00+09:00`; // 한국 시간 기준
        }
        return null;
    }

    // 바로가기용: 방금 / n분 전 / 오늘 14:30 / 어제 09:10 / n일 전
    function relativeMoment(iso) {
        const d = new Date(iso);
        if (isNaN(d)) return '';
        const mins = Math.floor((Date.now() - d.getTime()) / 60000);
        if (mins < 1) return '방금';
        if (mins < 60) return `${mins}분 전`;
        const day = relativeDay(d);
        return (day === '오늘' || day === '어제') ? `${day} ${kstTime(iso)}` : day;
    }

    // =========================================================
    // 프로젝트 바로가기 (data/links.json)
    // logo 값이 비어 있으면 코드명(code) 아이콘을 대신 보여줌
    // =========================================================
    const linkGrid = document.getElementById('link-grid');
    let linksData = [];

    async function fetchLinks() {
        if (!linkGrid) return;
        try {
            const response = await fetch('data/links.json?v=1.26.3');
            if (!response.ok) throw new Error('링크 데이터 로드 실패');
            linksData = await response.json();
            renderLinks(linksData);
        } catch (error) {
            console.error(error);
            linkGrid.innerHTML = `<p class="link-error">바로가기를 불러오지 못했습니다.</p>`;
        }
    }

    // 작품 고유 색 (links.json의 color, 코드명으로 찾음)
    function worldColor(code) {
        const link = linksData.find(l => l.code === code && l.color);
        return link ? link.color : '';
    }

    // ---------------------------------------------------------
    // 링크 열림/닫힘
    // - 기본값 : links.json의 "open" (false면 닫힘, 없으면 열림)
    // - 관리자 모드에서 바꾼 값은 Supabase(library_settings 'links')에 저장되고 library.js가 알려 줌
    // ---------------------------------------------------------
    const LINK_CACHE = 'portfolio-link-states';
    let linkOverrides = {};   // { 링크 id: true/false }
    try { linkOverrides = JSON.parse(localStorage.getItem(LINK_CACHE) || '{}') || {}; } catch (_) { linkOverrides = {}; }
    const FEATURED_CACHE = 'portfolio-link-featured';
    let featuredOverrides = {};   // { 링크 id: true(위에 크게) / false(접어 둠) }
    try { featuredOverrides = JSON.parse(localStorage.getItem(FEATURED_CACHE) || '{}') || {}; } catch (_) { featuredOverrides = {}; }
    let pending = {};         // 저장 중인 값 { 'links:Y': true, 'featured:OO': true … }
    const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    const isPending = (kind, id) => own(pending, `${kind}:${id}`);
    let playMsgText = '';
    let playMsgOk = false;   // 안내(초록 아님, 기본 글자색) / 오류(빨강)
    let adminMode = false;
    const isLinkOpen = (link) => link
        ? (isPending('links', link.id) ? pending[`links:${link.id}`] === true
           : own(linkOverrides, link.id) ? linkOverrides[link.id] === true
           : link.open !== false)
        : false;
    // 게임 플레이 위에 크게 보일지 (기본값 : links.json의 "featured")
    const isFeatured = (link) => isPending('featured', link.id) ? pending[`featured:${link.id}`] === true
        : own(featuredOverrides, link.id) ? featuredOverrides[link.id] === true
        : !!link.featured;

    function playTile(link) {
        const open = isLinkOpen(link);
        const inner = `
                <span class="play-logo ${link.logo ? 'has-logo' : ''} ${link.logo && link.logoBg ? 'logo-bg-' + esc(link.logoBg) : ''}">
                    <span class="play-code">${esc(link.code)}</span>
                    ${link.logo ? `<img src="${esc(link.logo)}" alt="" loading="lazy"
                        onerror="this.parentElement.classList.remove('has-logo'); this.remove();">` : ''}
                </span>
                <span class="play-name">${esc(link.title)}</span>
                ${link.subtitle ? `<span class="play-sub">${esc(link.subtitle)}</span>` : ''}
                <span class="play-meta">
                    ${open ? '' : '<span class="play-closed">준비 중</span>'}
                    <span class="link-new" hidden title="최근 7일 안에 업데이트됨"></span>
                    <span class="link-updated" hidden></span>
                </span>`;
        const style = link.color ? `--world: ${esc(link.color)}` : '';
        const tile = open
            ? `<a class="link-tile play-item" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer"
                  data-id="${esc(link.id)}" data-link-id="${esc(link.id)}" style="${style}" aria-label="${esc(link.title)} ${esc(link.subtitle || '')} 플레이 (새 창)">${inner}</a>`
            : `<div class="link-tile play-item is-closed" data-id="${esc(link.id)}" style="${style}" aria-disabled="true">${inner}</div>`;
        const featured = isFeatured(link);
        const toggle = adminMode
            ? `<div class="play-toggles">
                   <button type="button" class="play-toggle ${open ? 'is-open' : ''}" data-link-toggle="${esc(link.id)}" aria-pressed="${open}"
                       ${isPending('links', link.id) ? 'disabled' : ''}>
                       ${isPending('links', link.id) ? '저장 중…' : open ? '링크 닫기' : '링크 열기'}</button>
                   <button type="button" class="play-toggle" data-feature-toggle="${esc(link.id)}" aria-pressed="${featured}"
                       title="${featured ? '「다른 프로젝트」 안에 접어 둡니다' : '게임 플레이 맨 위에 크게 보이게 합니다'}"
                       ${isPending('featured', link.id) ? 'disabled' : ''}>
                       ${isPending('featured', link.id) ? '저장 중…' : featured ? '접어 두기' : '위에 보이기'}</button>
               </div>`
            : '';
        return `<div class="play-cell">${tile}${toggle}</div>`;
    }

    // 위에 보이기로 정한 프로젝트는 크게, 나머지는 「다른 프로젝트」 안에 접어 둠
    // (관리자 모드에서 바꾼 값이 links.json의 featured보다 우선)
    function renderLinks(links) {
        const main = links.filter(isFeatured);
        const rest = links.filter(l => !isFeatured(l));
        const wasOpen = linkGrid.querySelector('details.more-block')?.open;
        linkGrid.innerHTML = `
            <p class="play-msg ${playMsgOk ? 'is-ok' : ''}" id="play-msg" aria-live="polite" ${playMsgText ? '' : 'hidden'}>${esc(playMsgText)}</p>
            <div class="play-grid is-featured">${(main.length ? main : links).map(playTile).join('')}</div>
            ${main.length && rest.length ? `
            <details class="more-block" ${wasOpen || adminMode ? 'open' : ''}>
                <summary>다른 프로젝트 ${rest.length}개 보기</summary>
                <div class="play-grid">${rest.map(playTile).join('')}</div>
            </details>` : ''}
`;
        if (projectsData.length) applyFilters();
    }

    function refreshLinks() {
        if (!linksData.length) return;
        renderLinks(linksData);
        decorateLinkTiles();
        if (updatesData.length) renderUpdates();
        refreshOpenModalLink();
    }
    function refreshOpenModalLink() {
        document.querySelectorAll('.modal-play[data-link-id]').forEach(a => {
            const link = linksData.find(l => l.id === a.dataset.linkId);
            a.hidden = !!link && !isLinkOpen(link);
        });
    }
    function setPlayMsg(text, ok = false) {
        playMsgText = text || '';
        playMsgOk = ok;
        const msg = document.getElementById('play-msg');
        if (msg) { msg.textContent = playMsgText; msg.hidden = !playMsgText; msg.classList.toggle('is-ok', ok); }
    }
    const linkName = (id) => { const l = linksData.find(x => x.id === id); return l ? l.title : id; };

    // library.js → 저장된 열림/닫힘·위에 보이기 상태와 관리자 여부
    document.addEventListener('library:links-state', (e) => {
        const d = e.detail || {};
        if (d.ready) {   // 서버에서 받은 값일 때만 덮어쓰고 이 브라우저에도 기억 (다음 방문 때 바로 적용)
            linkOverrides = d.links || {};
            featuredOverrides = d.featured || {};
            try {
                localStorage.setItem(LINK_CACHE, JSON.stringify(linkOverrides));
                localStorage.setItem(FEATURED_CACHE, JSON.stringify(featuredOverrides));
            } catch (_) {}
        }
        const wasAdmin = adminMode;
        adminMode = !!d.isAdmin;
        if (wasAdmin && !adminMode) { pending = {}; setPlayMsg(''); }
        refreshLinks();
    });
    document.addEventListener('library:link-saved', (e) => {
        const { id, kind = 'links', value } = e.detail || {};
        delete pending[`${kind}:${id}`];
        setPlayMsg(kind === 'featured'
            ? `${linkName(id)}을(를) ${value ? '게임 플레이 위에 크게 보이게 했어요.' : '「다른 프로젝트」 안에 접어 뒀어요.'}`
            : `${linkName(id)} 링크를 ${value ? '열었어요. 방문자도 들어갈 수 있어요.' : '닫았어요. 방문자는 이제 들어갈 수 없어요.'}`, true);
        refreshLinks();
    });
    document.addEventListener('library:link-error', (e) => {
        const d = e.detail || {};
        const id = typeof d === 'object' ? d.id : null;
        if (id) { delete pending[`links:${id}`]; delete pending[`featured:${id}`]; } else pending = {};
        setPlayMsg(typeof d === 'string' ? d : d.message);
        refreshLinks();
    });

    function requestSave(kind, link, value, doingText) {
        const key = `${kind}:${link.id}`;
        if (own(pending, key)) return;
        pending[key] = value;           // 화면에는 바로 반영, 저장 실패하면 되돌림
        setPlayMsg(doingText, true);
        refreshLinks();
        // library.js가 응답하지 않으면 (파일이 예전 버전이거나 불러오지 못함) 되돌리고 알려 줌
        setTimeout(() => {
            if (!own(pending, key)) return;
            delete pending[key];
            setPlayMsg('저장 응답이 없어요. js/library.js가 최신(v1.23)으로 올라가 있는지 확인하고 새로고침(Ctrl+F5)해 주세요.');
            refreshLinks();
        }, 10000);
        document.dispatchEvent(new CustomEvent('library:set-link', { detail: { id: link.id, kind, value } }));
    }

    linkGrid?.addEventListener('click', (e) => {
        const openBtn = e.target.closest('[data-link-toggle]');
        const featBtn = e.target.closest('[data-feature-toggle]');
        const id = openBtn?.dataset.linkToggle || featBtn?.dataset.featureToggle;
        const link = id && linksData.find(l => l.id === id);
        if (!link) return;
        if (openBtn) {
            const open = !isLinkOpen(link);
            requestSave('links', link, open, `${link.title} 링크를 ${open ? '여는' : '닫는'} 중…`);
        } else {
            const featured = !isFeatured(link);
            requestSave('featured', link, featured, `${link.title}을(를) ${featured ? '위로 올리는' : '접어 두는'} 중…`);
        }
    });

    // 닫힌 프로젝트로 가는 링크는 어디에 있든 누를 수 없게 막음 (게임 플레이·세계관 상세 창·업데이트 로그)
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-link-id]');
        if (!a) return;
        const link = linksData.find(l => l.id === a.dataset.linkId);
        if (link && !isLinkOpen(link)) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);

    // =========================================================
    // 업데이트 로그
    // 1) 포트폴리오 자체 기록 : data/updates.json
    // 2) 각 프로젝트 기록     : 프로젝트 주소/updates.json (있으면 우선 사용)
    // 3) 자동 기록            : GitHub 커밋 (프로젝트에 updates.json이 없을 때)
    // - project 값은 links.json의 id (ATS-0, Y, OO ...) 또는 PORTFOLIO
    // =========================================================
    const NEW_DAYS = 7;            // 이 기간 안의 기록이 있으면 바로가기에 NEW 표시
    const LOG_PAGE_SIZE = 3;       // 처음에 보여줄 기록 수
    const COMMITS_PER_REPO = 15;   // 저장소마다 가져올 최근 커밋 수
    // GitHub 커밋은 페이지를 열 때마다 새로 확인함.
    // 브라우저가 ETag로 "바뀐 게 있는지"만 묻기 때문에, 바뀐 게 없으면(304) GitHub 요청 제한에 포함되지 않음.
    // 요청 제한(시간당 60회)에 걸리면 마지막으로 받은 기록을 대신 보여줌.
    const GH_BACKUP_KEY = 'portfolio-gh-commits-backup';

    const updateList = document.getElementById('update-list');
    const updateFilter = document.getElementById('update-filter');
    const updateMore = document.getElementById('update-more');
    const updateStatus = document.getElementById('update-status');
    let updatesData = [];
    let lastPushed = {};           // { 프로젝트 id: 마지막 커밋 시각 }
    let updateProject = 'all';
    let updateShown = LOG_PAGE_SIZE;

    // 한국 시간 기준 YYYY-MM-DD
    const kstDate = (iso) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

    function repoOf(url) {
        try {
            const u = new URL(url);
            const owner = u.hostname.split('.')[0];
            const repo = u.pathname.split('/').filter(Boolean)[0];
            return owner && repo ? `${owner}/${repo}` : '';
        } catch { return ''; }
    }

    // 날짜 → 시간 순으로 최신이 위 (시간이 없는 기록은 그날의 맨 아래)
    const sortKey = (u) => {
        const m = entryMoment(u);
        return m ? new Date(m).toISOString() : `${u.date}T00:00:00.000Z`;
    };
    const sortByDate = (list) => list
        .filter(u => u && u.date)
        .sort((a, b) => b.date.localeCompare(a.date) || sortKey(b).localeCompare(sortKey(a)));

    async function fetchJson(url) {
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`${url}: ${res.status}`);
        return res.json();
    }

    // 2) 프로젝트 저장소의 updates.json
    async function fetchProjectLog(link) {
        const base = link.url.endsWith('/') ? link.url : link.url + '/';
        try {
            const list = await fetchJson(base + 'updates.json');
            if (!Array.isArray(list)) return null;
            return list.map(u => ({ ...u, project: u.project || link.id, source: 'project' }));
        } catch {
            return null; // 파일이 없으면 커밋으로 대체
        }
    }

    // 3) GitHub 커밋
    function readBackup() {
        try { return JSON.parse(localStorage.getItem(GH_BACKUP_KEY) || 'null') || { repos: {} }; }
        catch { return { repos: {} }; }
    }

    async function fetchCommits(repos) {
        const backup = readBackup();
        const data = {};
        const fromBackup = [];
        await Promise.all(repos.map(async repo => {
            try {
                const res = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=${COMMITS_PER_REPO}`, {
                    cache: 'no-cache',  // 항상 GitHub에 다시 확인 (변경 없으면 304로 빠르게 응답)
                    headers: { Accept: 'application/vnd.github+json' }
                });
                if (!res.ok) throw new Error(`${repo}: ${res.status}`);
                const list = await res.json();
                data[repo] = list.map(c => ({
                    // 저장소에 실제로 올라간 시각(committer) 우선
                    date: c.commit?.committer?.date || c.commit?.author?.date,
                    message: c.commit?.message || ''
                }));
                backup.repos[repo] = { time: Date.now(), commits: data[repo] };
            } catch (error) {
                console.warn('GitHub 커밋 불러오기 실패', error.message);
                if (backup.repos[repo]) {
                    data[repo] = backup.repos[repo].commits;
                    fromBackup.push({ repo, time: backup.repos[repo].time });
                }
            }
        }));
        try { localStorage.setItem(GH_BACKUP_KEY, JSON.stringify(backup)); } catch { /* 무시 */ }
        return { data, fromBackup, checkedAt: Date.now() };
    }

    // 커밋 메시지를 읽기 쉬운 한국어로 정리
    function tidyCommit(message) {
        const line = message.split('\n')[0].trim();
        if (!line || /^Merge (branch|pull request)/i.test(line)) return '';
        if (/^Add files via upload$/i.test(line)) return '파일 업로드';
        let m;
        if ((m = line.match(/^Create (.+)$/i))) return `${m[1]} 추가`;
        if ((m = line.match(/^Update (.+)$/i))) return `${m[1]} 수정`;
        if ((m = line.match(/^Delete (.+)$/i))) return `${m[1]} 삭제`;
        if ((m = line.match(/^Rename (.+)$/i))) return `${m[1]} 이름 변경`;
        return line;
    }

    // 커밋을 하루 단위로 묶어 로그 형식으로 변환
    function commitsToLog(link, repo, commits) {
        const byDay = {};
        commits.forEach(c => {
            if (!c.date) return;
            const text = tidyCommit(c.message);
            if (!text) return;
            const day = kstDate(c.date);
            (byDay[day] ||= []).push({ text, at: c.date });
        });
        return Object.entries(byDay).map(([date, msgs]) => {
            // 최신 커밋이 위로, 같은 메시지는 "×횟수"로 합치고 가장 최근 시각을 표시
            msgs.sort((a, b) => b.at.localeCompare(a.at));
            const merged = [];
            msgs.forEach(m => {
                const found = merged.find(x => x.text === m.text);
                if (found) found.count++;
                else merged.push({ text: m.text, at: m.at, count: 1 });
            });
            const items = merged.map(m => ({
                text: m.count > 1 ? `${m.text} ×${m.count}` : m.text,
                time: kstTime(m.at)
            }));
            return {
                date,
                at: msgs[0].at,            // 그날 마지막 커밋 시각
                project: link.id,
                type: 'GitHub',
                title: `저장소 업데이트 ${msgs.length}건`,
                items: items.length > 6 ? [...items.slice(0, 6), { text: `외 ${items.length - 6}건` }] : items,
                link: `https://github.com/${repo}/commits`,
                source: 'github'
            };
        });
    }

    async function fetchUpdates() {
        if (!updateList) return;

        // 1) 포트폴리오 기록 먼저 표시
        let local = [];
        try {
            local = (await fetchJson('data/updates.json?v=1.26.3'))
                .map(u => ({ ...u, source: 'portfolio' }));
        } catch (error) {
            console.error(error);
        }
        updatesData = sortByDate(local);
        renderUpdateFilter();
        renderUpdates();
        if (updateStatus) updateStatus.textContent = '프로젝트 업데이트를 불러오는 중…';

        // 2)·3) 각 프로젝트 기록 + GitHub 커밋
        const targets = linksData.filter(l => l.id && l.url);
        const repoMap = Object.fromEntries(targets.map(l => [l.id, repoOf(l.url)]));
        const [projectLogs, commitResult] = await Promise.all([
            Promise.all(targets.map(fetchProjectLog)),
            fetchCommits([...new Set(Object.values(repoMap).filter(Boolean))])
                .catch(() => ({ data: {}, fromBackup: [], checkedAt: Date.now() }))
        ]);
        const commits = commitResult.data;

        const remote = [];
        targets.forEach((link, i) => {
            const repo = repoMap[link.id];
            const repoCommits = commits[repo] || [];
            if (repoCommits[0]?.date) lastPushed[link.id] = repoCommits[0].date;
            if (projectLogs[i]) remote.push(...projectLogs[i]);
            else if (repoCommits.length) remote.push(...commitsToLog(link, repo, repoCommits));
        });

        updatesData = sortByDate([...local, ...remote]);
        renderUpdateFilter();
        renderUpdates();
        if (updateStatus) {
            const checked = kstTime(new Date(commitResult.checkedAt).toISOString());
            if (!Object.keys(commits).length) {
                updateStatus.textContent = 'GitHub 기록을 지금 불러올 수 없어 포트폴리오 기록만 표시합니다.';
            } else if (commitResult.fromBackup.length) {
                updateStatus.textContent = `GitHub 요청 한도에 걸려 일부 프로젝트는 마지막으로 받은 기록을 표시합니다. (확인 ${checked})`;
            } else {
                updateStatus.textContent = `GitHub 기록 확인 ${checked}`;
            }
        }
    }

    function projectInfo(id) {
        if (id === 'PORTFOLIO') return { code: 'PF', name: '포트폴리오', url: '' };
        const link = linksData.find(l => l.id === id);
        if (!link) return { code: id, name: id, url: '' };
        return {
            code: link.code,
            name: link.title + (link.subtitle ? ` ${link.subtitle}` : ''),
            url: isLinkOpen(link) ? link.url : ''   // 닫힌 링크는 업데이트 로그에서도 누를 수 없음
        };
    }

    function renderUpdateFilter() {
        if (!updateFilter) return;
        // 바로가기 순서대로 버튼 정렬, 포트폴리오는 맨 뒤
        const present = new Set(updatesData.map(u => u.project));
        const order = [...linksData.map(l => l.id), 'PORTFOLIO'];
        const ids = [...order.filter(id => present.has(id)), ...[...present].filter(id => !order.includes(id))];
        if (updateProject !== 'all' && !present.has(updateProject)) updateProject = 'all';
        updateFilter.innerHTML =
            `<button type="button" class="filter-btn ${updateProject === 'all' ? 'active' : ''}" data-project="all">전체</button>` +
            ids.map(id => {
                const info = projectInfo(id);
                return `<button type="button" class="filter-btn ${updateProject === id ? 'active' : ''}" data-project="${esc(id)}" title="${esc(info.name)}">${esc(id === 'PORTFOLIO' ? '포트폴리오' : id)}</button>`;
            }).join('');
    }

    function renderUpdates() {
        const list = updatesData.filter(u => updateProject === 'all' || u.project === updateProject);
        if (list.length === 0) {
            updateList.innerHTML = `<li class="update-empty">기록 없음</li>`;
            updateMore.hidden = true;
            return;
        }
        updateList.innerHTML = list.slice(0, updateShown).map(u => {
            const info = projectInfo(u.project);
            const moment = entryMoment(u);
            const color = worldColor(info.code);
            const when = moment ? relativeMoment(moment) : relativeDay(u.date);
            const items = (u.items || []).map(i => typeof i === 'string'
                ? `<li>${esc(i)}</li>`
                : `<li>${esc(i.text)}${i.time ? ` <time class="update-item-time">${esc(i.time)}</time>` : ''}</li>`).join('');
            return `
            <li class="update-item ${u.source === 'github' ? 'from-github' : ''}" style="${color ? `--world: ${esc(color)}` : ''}">
                <time class="update-date" datetime="${esc(moment || u.date)}" title="${esc(u.date)}${moment ? ' ' + kstTime(moment) : ''}">${esc(when)}</time>
                <div class="update-body">
                    <p class="update-head">
                        <span class="update-project">${info.url
                            ? `<a href="${esc(info.url)}" data-link-id="${esc(u.project)}" target="_blank" rel="noopener noreferrer">${esc(info.name)}</a>`
                            : esc(info.name)}</span>
                        ${u.version ? `<span class="update-version">${esc(u.version)}</span>` : ''}
                        ${u.source === 'github' && u.link ? `<a class="update-source" href="${esc(u.link)}" target="_blank" rel="noopener noreferrer">GitHub 기록</a>` : ''}
                    </p>
                    ${u.title ? `<h3 class="update-title">${esc(u.title)}</h3>` : ''}
                    ${items ? `<ul class="update-points">${items}</ul>` : ''}
                </div>
            </li>`;
        }).join('');
        updateMore.hidden = list.length <= updateShown;
        updateMore.textContent = `이전 기록 ${list.length - updateShown}개 더 보기`;
    }

    if (updateFilter) {
        updateFilter.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-project]');
            if (!btn) return;
            updateProject = btn.getAttribute('data-project');
            updateShown = LOG_PAGE_SIZE;
            renderUpdateFilter();
            renderUpdates();
        });
    }
    if (updateMore) {
        updateMore.addEventListener('click', () => {
            updateShown += LOG_PAGE_SIZE;
            renderUpdates();
        });
    }

    // 바로가기 아이콘에 NEW / 마지막 업데이트 표시
    function decorateLinkTiles() {
        if (!linkGrid || !linksData.length) return;
        const latestLog = {};    // 프로젝트별 가장 최근 기록 (시각이 있으면 시각, 없으면 날짜)
        updatesData.forEach(u => {
            const when = entryMoment(u) || u.date;
            if (!latestLog[u.project] || new Date(when) > new Date(latestLog[u.project])) latestLog[u.project] = when;
        });

        linksData.forEach(link => {
            const tile = linkGrid.querySelector(`.link-tile[data-id="${CSS.escape(link.id || '')}"]`);
            if (!tile) return;
            const logDate = latestLog[link.id];

            const newBadge = tile.querySelector('.link-new');
            if (logDate) {
                const days = (Date.now() - new Date(logDate).getTime()) / 86400000;
                newBadge.hidden = days > NEW_DAYS;
            }

            // 마지막 커밋 시각과 로그 날짜 중 더 최근 것을 표시
            const when = [lastPushed[link.id], logDate].filter(Boolean)
                .sort((a, b) => new Date(b) - new Date(a))[0];
            const updatedEl = tile.querySelector('.link-updated');
            if (when) {
                const hasTime = String(when).includes('T');
                updatedEl.textContent = `업데이트 ${hasTime ? relativeMoment(when) : relativeDay(when)}`;
                if (hasTime) updatedEl.title = new Date(when).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
                updatedEl.hidden = false;
            }
        });
    }

    // 통합 필터링
    function applyFilters() {
        const query = searchQuery.trim().toLowerCase();

        const filtered = projectsData.filter(project => {
            // 「VFX & Art」 : 분류가 VFX & Art이거나, 라이브러리에서 VFX가 걸린 세계관
            const matchesCategory = currentCategory === 'all' || project.category === currentCategory
                || (currentCategory === 'VFX & Art' && vfxOf(project.code).length > 0);
            const matchesSearch = !query || 
                project.title.toLowerCase().includes(query) ||
                vfxOf(project.code).some(v => `${v.title} ${v.tools.join(' ')}`.toLowerCase().includes(query)) ||
                project.summary.toLowerCase().includes(query) ||
                project.description.toLowerCase().includes(query) ||
                (project.tags && project.tags.some(tag => tag.toLowerCase().includes(query)));

            return matchesCategory && matchesSearch;
        });

        renderProjects(filtered);
    }

    // 제목을 한글 이름과 영문 이름으로 나눔 : "액팅소울 : 0 (ActingSoul : Zero)"
    function splitTitle(title) {
        const m = String(title || '').match(/^(.*?)\s*\((.+)\)\s*$/);
        return m ? { ko: m[1], en: m[2] } : { ko: title, en: '' };
    }

    // 첫 화면 : 세계관 제목 목록 (누르면 해당 세계관 상세 열림)
    const heroWorlds = document.getElementById('hero-worlds');
    function renderHero(items) {
        if (!heroWorlds) return;   // v1.14부터 첫 화면 세계관 목록은 쓰지 않음 (요소가 없으면 건너뜀)
        heroWorlds.innerHTML = items.map(p => {
            const color = p.color || worldColor(p.code);
            return `<li><button type="button" class="hero-world" data-id="${p.id}" style="${color ? `--world: ${esc(color)}` : ''}">${esc(splitTitle(p.title).ko)}</button></li>`;
        }).join('');
    }
    if (heroWorlds) {
        heroWorlds.addEventListener('click', (e) => {
            const btn = e.target.closest('.hero-world');
            if (!btn) return;
            const project = projectsData.find(p => p.id === Number(btn.dataset.id));
            if (project) openProject(project);
        });
    }

    // 세계관 정리 : 대표작은 크게, 나머지는 「다른 작업」으로 접기 (검색·분류 중에는 모두 펼침)
    // ---------------------------------------------------------
    // 세계관별 VFX (library.js가 라이브러리에서 골라 보내 줌)
    // ---------------------------------------------------------
    let worldVfx = window.__libraryWorldVfx || {};   // { 코드: { picked, items: [{ id, title, type, url, tools }] } }
    const vfxOf = (code) => (worldVfx[code] && worldVfx[code].items) || [];

    function vfxThumb(v, ids, extraClass = '') {
        const media = v.type === 'video'
            ? `<video src="${esc(v.url)}#t=0.1" muted loop playsinline preload="metadata" aria-hidden="true"></video>`
            : `<img src="${esc(v.url)}" alt="" loading="lazy">`;
        return `<button type="button" class="vfx-thumb ${extraClass} ${v.type === 'video' ? 'is-video' : ''}" data-vfx="${esc(v.id)}" data-vfx-ids="${esc(ids)}"
                    aria-label="${esc(v.title)} 크게 보기">${media}</button>`;
    }

    // 목록 줄 : 미리보기 최대 3개
    function worldVfxStrip(project) {
        const list = vfxOf(project.code);
        if (!list.length) return '';
        const ids = list.map(v => v.id).join(',');
        return `<div class="world-vfx" aria-label="VFX 미리보기"><span class="world-vfx-label">VFX</span>${list.slice(0, 3).map(v => vfxThumb(v, ids)).join('')}
                ${list.length > 3 ? `<span class="world-vfx-more">+${list.length - 3}</span>` : ''}</div>`;
    }

    // 상세 창 : 그 세계관의 VFX 모음
    function modalVfxHTML(project) {
        const list = vfxOf(project.code);
        if (!list.length) return '';
        const ids = list.map(v => v.id).join(',');
        return `
            <section class="modal-vfx" aria-labelledby="modal-vfx-title">
                <h3 id="modal-vfx-title">VFX</h3>
                <div class="modal-vfx-grid">
                    ${list.map(v => `
                    <figure class="modal-vfx-item">
                        ${vfxThumb(v, ids, 'is-large')}
                        <figcaption>${esc(v.title)}${v.tools.length ? `<span>${v.tools.map(esc).join(', ')}</span>` : ''}</figcaption>
                    </figure>`).join('')}
                </div>
            </section>`;
    }

    let openProjectRef = null;   // 지금 열려 있는 상세 창의 작품
    document.addEventListener('library:world-vfx', (e) => {
        worldVfx = e.detail || {};
        if (projectsData.length) applyFilters();
        const box = modalBody?.querySelector('[data-modal-vfx]');
        if (box && openProjectRef) box.innerHTML = modalVfxHTML(openProjectRef);
    });

    // VFX 미리보기 영상 : 마우스를 올리면 재생, 떼면 정지
    document.addEventListener('pointerover', (e) => {
        if (e.pointerType !== 'mouse') return;
        const v = e.target.closest('.vfx-thumb.is-video')?.querySelector('video');
        if (v) { const p = v.play(); if (p) p.catch(() => {}); }
    });
    document.addEventListener('pointerout', (e) => {
        if (e.pointerType !== 'mouse') return;
        const t = e.target.closest('.vfx-thumb.is-video');
        if (t && !t.contains(e.relatedTarget)) t.querySelector('video')?.pause();
    });

    function openVfx(btn) {
        const ids = (btn.dataset.vfxIds || '').split(',').filter(Boolean);
        document.dispatchEvent(new CustomEvent('library:open-vfx', { detail: { id: btn.dataset.vfx, ids } }));
    }

    function worldRow(project) {
        const t = splitTitle(project.title);
        const color = project.color || worldColor(project.code);
        return `
            <article class="project-card world-row ${project.featured ? 'is-featured' : ''}" data-id="${project.id}" tabindex="0" role="button"
                     aria-label="${esc(t.ko)} 자세히 보기" style="${color ? `--world: ${esc(color)}` : ''}">
                <div class="world-mark ${project.thumbnailBg === 'light' ? 'bg-light' : ''}">
                    ${project.thumbnail
                        ? `<img src="${esc(project.thumbnail)}" alt="" loading="lazy" onerror="this.remove()">`
                        : `<span class="world-code">${esc(project.code || '')}</span>`}
                </div>
                <div class="world-main">
                    <h3 class="world-title">${esc(t.ko)}${t.en ? ` <span class="world-en">${esc(t.en)}</span>` : ''}</h3>
                    <p class="world-summary">${esc(project.summary)}</p>
                    ${(project.tags || []).length ? `<p class="world-tags">${project.tags.map(esc).join(', ')}</p>` : ''}
                    ${worldVfxStrip(project)}
                    ${project.skillOutline ? `<button type="button" class="world-outline" data-outline>스킬 이펙트 아웃라인 보기</button>` : ''}
                </div>
                <p class="world-side"><span>${esc(project.category)}</span>${project.date ? `<span>${esc(project.date)}</span>` : ''}</p>
            </article>`;
    }

    function renderProjects(items) {
        if (items.length === 0) {
            gridEl.innerHTML = `<p class="world-empty">${currentCategory === 'VFX & Art' && !searchQuery.trim()
                ? '아직 VFX가 걸린 세계관이 없습니다. 라이브러리에 이펙트를 올리고 세계관을 정하면 여기에 나옵니다.'
                : '찾는 작품이 없습니다. 다른 낱말로 검색해 보세요.'}</p>`;
            return;
        }
        const filtering = currentCategory !== 'all' || searchQuery.trim() !== '';
        const main = items.filter(p => p.featured);
        const rest = items.filter(p => !p.featured);
        if (filtering || !main.length || !rest.length) {
            gridEl.innerHTML = `<div class="world-list">${items.map(worldRow).join('')}</div>`;
            return;
        }
        gridEl.innerHTML = `
            <div class="world-list">${main.map(worldRow).join('')}</div>
            <details class="more-block">
                <summary>다른 작업 ${rest.length}개 보기</summary>
                <div class="world-list">${rest.map(worldRow).join('')}</div>
            </details>`;
    }

    // 검색 및 필터 이벤트
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        if (searchClear) searchClear.classList.toggle('visible', searchQuery.length > 0);
        applyFilters();
    });

    if (searchClear) {
        searchClear.addEventListener('click', () => {
            searchInput.value = '';
            searchQuery = '';
            searchClear.classList.remove('visible');
            applyFilters();
        });
    }

    filterNav.addEventListener('click', (e) => {
        if (!e.target.classList.contains('filter-btn')) return;
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.getAttribute('data-filter');
        applyFilters();
    });

    // 상세 모달 열기 (유튜브 + 다중 이미지 갤러리 포함)
    gridEl.addEventListener('click', (e) => {
        const vfx = e.target.closest('[data-vfx]');
        if (vfx) { e.stopPropagation(); openVfx(vfx); return; }
        const card = e.target.closest('.project-card');
        if (!card) return;
        const project = projectsData.find(p => p.id === Number(card.getAttribute('data-id')));
        if (project) openProject(project, !!e.target.closest('[data-outline]'));
    });
    gridEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        if (e.target.closest('[data-vfx], [data-outline]')) return;   // 버튼 자체 동작(클릭)에 맡김
        const card = e.target.closest('.project-card');
        if (!card) return;
        e.preventDefault();
        card.click();
    });

    // toOutline : 목록의 「스킬 이펙트 아웃라인 보기」로 열면 그 자리로 바로 내려감
    function openProject(project, toOutline = false) {

        // 1. 유튜브 임베드 HTML 생성
        const videoHTML = project.youtubeId ? `
            <div class="video-container">
                <iframe 
                    src="https://www.youtube.com/embed/${project.youtubeId}" 
                    title="${project.title} Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowfullscreen>
                </iframe>
            </div>
        ` : '';

        // 2. 이미지 갤러리 HTML 생성
        const hasGallery = Array.isArray(project.gallery) && project.gallery.length > 0;
        const galleryHTML = hasGallery ? `
            <div class="gallery-viewer">
                <div class="gallery-main-wrap">
                    <img src="${project.gallery[0]}" alt="Gallery Preview" class="gallery-main-img" id="gallery-main-img">
                </div>
                ${project.gallery.length > 1 ? `
                    <div class="gallery-thumbs" id="gallery-thumbs">
                        ${project.gallery.map((imgUrl, idx) => `
                            <button type="button" class="gallery-thumb-btn ${idx === 0 ? 'active' : ''}" data-src="${imgUrl}">
                                <img src="${imgUrl}" alt="Thumbnail ${idx + 1}">
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        ` : '';

        const mediaSectionHTML = (videoHTML || galleryHTML) ? `
            <div class="modal-media-section">
                ${videoHTML}
                ${galleryHTML}
            </div>
        ` : '';

        const t = splitTitle(project.title);
        const color = project.color || worldColor(project.code);
        // 같은 코드의 링크 중 열린 것 (액팅소울처럼 시즌이 여러 개면 첫 번째 열린 링크)
        const link = project.linkId
            ? [linksData.find(l => l.id === project.linkId)].find(l => l && isLinkOpen(l))
            : linksData.find(l => l.code === project.code && isLinkOpen(l));
        const vfxCount = (window.__libraryWorldCounts || {})[project.code] || 0;   // 라이브러리(library.js)가 알려 준 작업 수
        openProjectRef = project;
        modalBody.style.setProperty('--world', color || 'currentColor');
        modalBody.innerHTML = `
            <p class="modal-meta"><span>${esc(project.category)}</span>${project.date ? `<span>${esc(project.date)}</span>` : ''}</p>
            <h2 class="modal-title">${esc(t.ko)}</h2>
            ${t.en ? `<p class="modal-en">${esc(t.en)}</p>` : ''}
            <p class="modal-lead">${esc(project.summary)}</p>
            <div data-modal-vfx>${modalVfxHTML(project)}</div>
            ${mediaSectionHTML}
            <div class="modal-text">${esc(project.description).split('\n').map(p => `<p>${p}</p>`).join('')}</div>
            ${project.skillOutline ? '<section class="skill-outline" data-skill-outline></section>' : ''}
            ${(project.tags || []).length ? `<p class="world-tags">${project.tags.map(esc).join(', ')}</p>` : ''}
            <p class="modal-actions">
                ${vfxCount ? `<button type="button" class="modal-play" data-show-world="${esc(project.code)}">라이브러리에서 전체 보기 (${vfxCount})</button>` : ''}
                ${link ? `<a class="modal-play ${vfxCount ? 'is-secondary' : ''}" href="${esc(link.url)}" data-link-id="${esc(link.id)}" target="_blank" rel="noopener noreferrer">플레이 페이지 열기</a>` : ''}
            </p>
        `;
        modalBackdrop.classList.add('active');
        modalBackdrop.querySelector('.modal-content').scrollTop = 0;
        modalClose.focus({ preventScroll: true });
        const outlineBox = modalBody.querySelector('[data-skill-outline]');
        if (outlineBox && window.SkillOutline) {
            window.SkillOutline.mount(outlineBox, project.skillOutline).then(() => {
                if (toOutline && outlineBox.isConnected) outlineBox.scrollIntoView({ block: 'start' });
            });
        }
    }

    // 모달 내 갤러리 썸네일 클릭 이벤트 위임
    modalBody.addEventListener('click', (e) => {
        const vfx = e.target.closest('[data-vfx]');
        if (vfx) { openVfx(vfx); return; }
        const worldBtn = e.target.closest('[data-show-world]');
        if (worldBtn) {
            closeModal();
            document.dispatchEvent(new CustomEvent('library:show-world', { detail: worldBtn.dataset.showWorld }));
            return;
        }
        const thumbBtn = e.target.closest('.gallery-thumb-btn');
        if (!thumbBtn) return;

        const mainImg = document.getElementById('gallery-main-img');
        if (!mainImg) return;

        // 활성 상태 변경 및 메인 이미지 교체
        modalBody.querySelectorAll('.gallery-thumb-btn').forEach(btn => btn.classList.remove('active'));
        thumbBtn.classList.add('active');
        mainImg.src = thumbBtn.getAttribute('data-src');
    });

    // 모달 닫기 및 영상 재생 강제 종료
    function closeModal() {
        openProjectRef = null;
        modalBackdrop.classList.remove('active');
        setTimeout(() => {
            modalBody.innerHTML = ''; // iframe 제거로 유튜브 소리 즉시 정지
        }, 250);
    }

    modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !document.querySelector('.library-viewer[open]')) closeModal();   // 크게 보기가 열려 있으면 그것만 닫힘
    });

    // =========================================================
    // 숨김 섹션 : 버추얼 Live2D · 에셋 판매 (data/extras.json)
    // - "enabled": true 인 섹션만 방문자에게 보임
    // - 관리자 모드(라이브러리 로그인)에서는 꺼진 섹션도 '비공개' 표시와 함께 미리 보임
    // =========================================================
    async function loadExtras() {
        let extras = {};
        try {
            const res = await fetch('data/extras.json?v=1.26.3', { cache: 'no-cache' });
            if (res.ok) extras = await res.json();
        } catch { /* 파일이 없으면 모두 숨김 */ }

        document.querySelectorAll('.private-section').forEach(sec => {
            const key = sec.dataset.extra;
            const conf = extras[key] || {};
            const on = conf.enabled === true;
            sec.classList.toggle('is-on', on);
            document.querySelectorAll(`.private-link[data-extra="${key}"]`).forEach(a => a.classList.toggle('is-on', on));
            if (conf.title) sec.querySelector('.section-title').textContent = conf.title;
            sec.querySelector('[data-extra-desc]').textContent = conf.desc || '';
            const items = Array.isArray(conf.items) ? conf.items : [];
            sec.querySelector('[data-extra-list]').innerHTML = items.length ? items.map(it => `
                <article class="extra-item">
                    ${it.image ? `<div class="extra-thumb"><img src="${esc(it.image)}" alt="" loading="lazy"></div>` : ''}
                    <h3 class="extra-name">${esc(it.name || '')}</h3>
                    ${it.price ? `<p class="extra-price">${esc(it.price)}</p>` : ''}
                    ${it.desc ? `<p class="extra-desc">${esc(it.desc)}</p>` : ''}
                    ${it.link ? `<a class="extra-link" href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">${esc(it.linkLabel || (key === 'shop' ? '판매 페이지 열기' : '자세히 보기'))}</a>` : ''}
                </article>`).join('')
                : `<p class="extra-empty">아직 등록된 항목이 없습니다. data/extras.json의 items에 추가하세요.</p>`;
        });
    }

    initTheme();
    loadExtras();
    fetchProjects();
    // 바로가기 → 업데이트 로그 순서로 불러온 뒤 아이콘에 업데이트 표시
    fetchLinks()
        .then(fetchUpdates)
        .then(decorateLinkTiles)
        .catch(console.error);
});