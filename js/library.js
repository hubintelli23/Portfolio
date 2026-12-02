/* Portfolio library.js v1.15 (2026-12-02) : 첫 화면 대표 영상을 관리자가 직접 지정 (「첫 화면에 걸기」)
   v1.14 (2026-12-02) : 첫 화면 대표 이펙트 영상(가장 최근 미리보기) 표시
   v1.13 (2026-12-02) : 갤러리형 카드(미리보기 중심), 영상은 마우스를 올리면 재생, 방문자에게는 파일 정보 숨김
   v1.12 (2026-12-02) : 사용 프로그램(tools) 선택·표시, 확장자로 자동 체크
   v1.11.1 (2026-12-01) : 업로드 실패 원인을 실제 오류로 표시, 같은 이유로 연속 실패하면 중단
   v1.11 (2026-12-01) : 여러 파일 한 번에 올리기 (일괄 업로드)
   v1.10.1 (2026-12-01) : 연결 실패 원인을 구체적으로 표시
   v1.10 (2026-12-01) : 관리자 모드를 단축키(` 또는 F2)로 진입, 휴대폰은 LIBRARY 제목 5번 탭
   v1.9 (2026-12-01) : 올린 파일 수정 기능 (제목·분류·프로젝트·설명, 원본·미리보기 교체), 관리자 모드는 비밀번호만 입력
   v1.8 : 라이브러리 첫 버전
   라이브러리 : 모델링·이펙트 영상·블렌더 파일 보관함 (Supabase 사용)
   - 방문자   : 목록, 설명, 미리보기(이미지·영상) 보기
   - 관리자   : 로그인 후 업로드, 원본 다운로드, 수정, 삭제
   실제 권한(업로드·다운로드·삭제)은 Supabase 보안 규칙(RLS)이 막기 때문에,
   이 코드를 누가 보더라도 관리자 계정 없이는 원본을 받을 수 없어요. */
document.addEventListener('DOMContentLoaded', () => {
    const cfg = window.LIBRARY_CONFIG || {};
    const section = document.getElementById('library-section');
    if (!section) return;

    const $ = (id) => document.getElementById(id);
    const listEl = $('library-list');
    const filterEl = $('library-filter');
    const statusEl = $('library-status');
    const adminBar = $('library-admin-bar');
    const adminEmailEl = $('library-admin-email');
    const logoutBtn = $('library-logout-btn');
    const uploadForm = $('library-upload-form');
    const uploadMsg = $('library-upload-msg');
    const projectSelect = $('library-project');
    const loginDialog = $('library-login');
    const loginForm = $('library-login-form');
    const loginMsg = $('library-login-msg');

    const CATEGORIES = {
        model: '모델링',
        effect: '이펙트 영상',
        blend: '블렌더 파일',
        etc: '기타'
    };
    const MAX_BYTES = (cfg.MAX_FILE_MB || 50) * 1024 * 1024;

    // 사용 프로그램 목록 (체크 칩) — 목록에 없는 건 직접 입력 칸에
    const TOOLS = ['Blender', 'Unity', 'Unreal Engine', 'Maya', '3ds Max', 'ZBrush', 'Substance Painter',
        'Houdini', 'EmberGen', 'Photoshop', 'After Effects', 'Premiere Pro', 'Clip Studio', 'Spine'];
    // 확장자로 알 수 있는 프로그램은 자동 체크
    const TOOL_BY_EXT = {
        blend: 'Blender', unitypackage: 'Unity', prefab: 'Unity', uasset: 'Unreal Engine', umap: 'Unreal Engine',
        ma: 'Maya', mb: 'Maya', max: '3ds Max', ztl: 'ZBrush', zpr: 'ZBrush', spp: 'Substance Painter', sbsar: 'Substance Painter',
        hip: 'Houdini', hiplc: 'Houdini', hipnc: 'Houdini', psd: 'Photoshop', aep: 'After Effects', prproj: 'Premiere Pro',
        clip: 'Clip Studio', spine: 'Spine'
    };
    let toolsColumnMissing = false;   // Supabase에 tools 칸이 아직 없으면 true (프로그램 없이 저장)

    function autoTool(fileName) {
        const ext = (fileName.split('.').pop() || '').toLowerCase().replace(/\d+$/, '');
        return TOOL_BY_EXT[ext] || '';
    }

    function renderToolPicker(el) {
        el.innerHTML = TOOLS.map(t =>
            `<label class="tool-chip"><input type="checkbox" value="${esc(t)}"><span>${esc(t)}</span></label>`
        ).join('');
    }

    function readTools(pickerEl, otherInput) {
        const picked = [...pickerEl.querySelectorAll('input:checked')].map(i => i.value);
        const other = String(otherInput?.value || '').split(/[,，、]/).map(t => t.trim()).filter(Boolean);
        return [...new Set([...picked, ...other])].slice(0, 12);
    }

    function setTools(pickerEl, otherInput, tools) {
        const list = Array.isArray(tools) ? tools : [];
        pickerEl.querySelectorAll('input').forEach(i => { i.checked = list.includes(i.value); });
        if (otherInput) otherInput.value = list.filter(t => !TOOLS.includes(t)).join(', ');
    }

    function checkTool(pickerEl, tool) {
        const box = [...pickerEl.querySelectorAll('input')].find(i => i.value === tool);
        if (box) box.checked = true;
    }

    // tools 칸이 없는 예전 설정이면 tools를 빼고 다시 저장
    const isMissingToolsColumn = (err) => /tools/i.test(String(err?.message || '')) && /column|schema cache/i.test(String(err?.message || ''));
    async function saveRow(run, row) {
        let res = await run(toolsColumnMissing ? withoutTools(row) : row);
        if (res.error && !toolsColumnMissing && isMissingToolsColumn(res.error)) {
            toolsColumnMissing = true;
            console.warn('[라이브러리] tools 칸이 없어 사용 프로그램 없이 저장했어요. SQL로 칸을 추가해 주세요.');
            res = await run(withoutTools(row));
        }
        return res;
    }
    function withoutTools(row) { const { tools, ...rest } = row; return rest; }

    let client = null;
    let setupProblem = '';   // 연결이 안 될 때 이유 (관리자 입력창에 표시)
    let session = null;
    let items = [];
    let filter = 'all';
    let projectNames = {};
    const projectColors = {};   // 코드명 → 작품 고유 색

    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));

    function formatSize(bytes) {
        if (!bytes) return '';
        const units = ['B', 'KB', 'MB', 'GB'];
        let v = bytes, i = 0;
        while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
        return `${v >= 10 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
    }

    function formatDate(iso) {
        const d = new Date(iso);
        if (isNaN(d)) return '';
        return d.toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })
            .replace(/\s/g, '').replace(/\.$/, '');
    }

    // 확장자로 분류 추측
    function guessCategory(fileName) {
        const ext = (fileName.split('.').pop() || '').toLowerCase();
        if (ext === 'blend' || /^blend\d+$/.test(ext)) return 'blend';
        if (['fbx', 'obj', 'glb', 'gltf', 'stl', 'dae', 'usd', 'usdz', 'abc', 'ply', '3ds'].includes(ext)) return 'model';
        if (['mp4', 'webm', 'mov', 'mkv', 'avi', 'gif'].includes(ext)) return 'effect';
        return 'etc';
    }

    const previewKind = (file) => file?.type?.startsWith('video/') ? 'video'
        : file?.type?.startsWith('image/') ? 'image' : null;

    // Supabase 저장소 경로는 영문·숫자 위주로 (원래 이름은 DB에 보관)
    function safeKey(name) {
        const dot = name.lastIndexOf('.');
        const base = (dot > 0 ? name.slice(0, dot) : name).normalize('NFKD').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'file';
        const ext = dot > 0 ? name.slice(dot + 1).replace(/[^A-Za-z0-9]/g, '').toLowerCase() : '';
        const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        return `${stamp}-${base.slice(0, 60)}${ext ? '.' + ext : ''}`;
    }

    const setStatus = (text) => { statusEl.textContent = text || ''; };

    // ---------------------------------------------------------
    // 시작
    // ---------------------------------------------------------
    async function init() {
        renderFilter();
        loadProjectNames();

        setupProblem = !window.LIBRARY_CONFIG
            ? 'js/library-config.js를 불러오지 못했어요. 파일 위치(js 폴더)와, 고친 부분의 따옴표·쉼표가 빠지지 않았는지 확인해 주세요.'
            : !cfg.SUPABASE_URL
                ? 'library-config.js의 SUPABASE_URL이 비어 있어요.'
                : !cfg.SUPABASE_KEY
                    ? 'library-config.js의 SUPABASE_KEY가 비어 있어요. 키를 넣었다면 예전 파일이 남아 있는 거예요. 1~10분 뒤 Ctrl+Shift+R로 새로고침해 주세요.'
                    : /^sb_secret_/.test(cfg.SUPABASE_KEY)
                        ? 'Secret 키가 들어가 있어요! 바로 지우고 Publishable 키를 넣어 주세요. (Supabase에서 Secret 키도 새로 발급받는 게 안전해요)'
                        : !window.supabase?.createClient
                            ? 'Supabase 프로그램(cdn.jsdelivr.net)을 불러오지 못했어요. 광고 차단 확장 프로그램을 끄거나 인터넷 연결을 확인해 주세요.'
                            : '';
        if (setupProblem) {
            console.warn('[라이브러리]', setupProblem);
            listEl.innerHTML = `<p class="library-empty">공개된 작업이 아직 없습니다.</p>`;
            return;
        }

        client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
        const { data } = await client.auth.getSession();
        setSession(data?.session || null);
        client.auth.onAuthStateChange((_event, s) => setSession(s));
        await loadItems();
    }

    async function loadProjectNames() {
        try {
            const res = await fetch('data/links.json?v=1.15');
            const links = await res.json();
            const seen = new Set();
            const options = '<option value="">프로젝트 없음</option>' + links
                .filter(l => { const k = l.code; if (seen.has(k)) return false; seen.add(k); return true; })
                .map(l => {
                    const name = l.title.replace(/[《》『』]/g, '');
                    projectNames[l.code] = name;
                    if (l.color) projectColors[l.code] = l.color;
                    return `<option value="${esc(l.code)}">${esc(l.code)} · ${esc(name)}</option>`;
                }).join('');
            projectSelect.innerHTML = options;
            editForm.elements.project.innerHTML = options;
            if (items.length) renderItems();
        } catch { /* 프로젝트 선택 없이도 업로드 가능 */ }
    }

    // ---------------------------------------------------------
    // 관리자 로그인 상태
    // ---------------------------------------------------------
    function setSession(s) {
        session = s;
        const isAdmin = !!session;
        section.classList.toggle('is-admin', isAdmin);
        document.body.classList.toggle('is-admin', isAdmin);   // 숨김 섹션 미리 보기
        adminBar.hidden = !isAdmin;
        uploadForm.hidden = !isAdmin;
        if (adminEmailEl) adminEmailEl.textContent = '';
        renderItems();
    }

    // 관리자 모드 열기 : 이미 관리자면 나갈지 물어봄
    async function toggleAdmin() {
        if (loginDialog.open || editDialog.open) return;
        if (session) {
            if (confirm('관리자 모드에서 나갈까요?')) await client.auth.signOut();
            return;
        }
        loginForm.reset();
        loginMsg.textContent = client ? '' : (setupProblem || '라이브러리 연결 설정(library-config.js)이 아직 끝나지 않았어요.');
        loginDialog.showModal();
        loginForm.querySelector('input[type="password"]').focus();
    }

    // 단축키 : ` (숫자 1 왼쪽 키) 또는 F2
    // ` 는 검색창 등 글을 쓰는 중에는 무시 (F2는 어디서든 동작)
    document.addEventListener('keydown', (e) => {
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
        const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
        const isF2 = e.key === 'F2';
        const isBackquote = e.code === 'Backquote' || e.key === '`';
        if (!isF2 && !(isBackquote && !typing)) return;
        e.preventDefault();
        toggleAdmin();
    });

    // 휴대폰 : LIBRARY 제목을 2초 안에 5번 탭
    let taps = [];
    $('library-section-title').addEventListener('click', () => {
        const now = Date.now();
        taps = taps.filter(t => now - t < 2000).concat(now);
        if (taps.length >= 5) {
            taps = [];
            toggleAdmin();
        }
    });
    $('library-login-cancel').addEventListener('click', () => loginDialog.close());

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!client) return;
        const fd = new FormData(loginForm);
        loginMsg.textContent = '로그인 중…';
        const { error } = await client.auth.signInWithPassword({
            email: cfg.ADMIN_EMAIL,
            password: String(fd.get('password') || '')
        });
        if (error) {
            loginMsg.textContent = '비밀번호가 맞지 않아요.';
            return;
        }
        loginForm.reset();
        loginDialog.close();
    });

    logoutBtn.addEventListener('click', async () => {
        if (client) await client.auth.signOut();
    });

    // ---------------------------------------------------------
    // 목록
    // ---------------------------------------------------------
    async function loadItems() {
        setStatus('불러오는 중…');
        const { data, error } = await client
            .from(cfg.TABLE)
            .select('*')
            .order('created_at', { ascending: false });
        if (error) {
            console.error(error);
            setStatus('');
            listEl.innerHTML = `<p class="library-empty">라이브러리를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>`;
            return;
        }
        items = data || [];
        setStatus('');
        renderItems();
    }

    function renderFilter() {
        const tabs = [['all', '전체'], ...Object.entries(CATEGORIES)];
        filterEl.innerHTML = tabs.map(([key, label]) =>
            `<button type="button" class="filter-btn ${filter === key ? 'active' : ''}" data-cat="${key}">${label}</button>`
        ).join('');
    }

    filterEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        filter = btn.getAttribute('data-cat');
        renderFilter();
        renderItems();
    });

    function previewHTML(item) {
        if (!item.preview_path || !client) {
            return `<div class="library-thumb is-empty"><span class="library-ext">${esc((item.file_name.split('.').pop() || 'FILE').toUpperCase())}</span></div>`;
        }
        const url = client.storage.from(cfg.PREVIEW_BUCKET).getPublicUrl(item.preview_path).data.publicUrl;
        if (item.preview_type === 'video') {
            // 마우스를 올리거나 눌렀을 때만 재생
            return `<div class="library-thumb is-video"><video src="${esc(url)}#t=0.1" muted loop playsinline preload="metadata" aria-label="${esc(item.title)} 미리보기 영상"></video></div>`;
        }
        return `<div class="library-thumb"><img src="${esc(url)}" alt="${esc(item.title)} 미리보기" loading="lazy"></div>`;
    }

    // 첫 화면 대표 이펙트 : 관리자가 「첫 화면에 걸기」로 고른 작업
    //   → 고른 게 없으면 미리보기 영상 중 가장 최근 것 → 없으면 이미지 → 둘 다 없으면 숨김
    const heroReel = document.getElementById('hero-reel');
    const heroSection = document.getElementById('top');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let heroReelKey = '';
    function updateHeroReel() {
        if (!heroReel || !client) return;
        const pick = items.find(i => i.hero && i.preview_path)
                  || items.find(i => i.preview_path && i.preview_type === 'video')
                  || items.find(i => i.preview_path && i.preview_type === 'image');
        const key = pick ? pick.id + pick.preview_path : '';
        if (key === heroReelKey) return;
        heroReelKey = key;
        if (!pick) { heroReel.hidden = true; heroReel.innerHTML = ''; heroSection?.classList.remove('has-reel'); return; }
        const url = client.storage.from(cfg.PREVIEW_BUCKET).getPublicUrl(pick.preview_path).data.publicUrl;
        heroReel.innerHTML = (pick.preview_type === 'video'
            ? `<video src="${esc(url)}" muted loop playsinline ${reduceMotion ? 'controls preload="metadata"' : 'autoplay'} aria-label="${esc(pick.title)} 이펙트 영상"></video>`
            : `<img src="${esc(url)}" alt="${esc(pick.title)} 이펙트">`)
            + `<figcaption>${esc(pick.title)}${Array.isArray(pick.tools) && pick.tools.length ? `<span>${pick.tools.map(esc).join(', ')}</span>` : ''}</figcaption>`;
        heroReel.hidden = false;
        heroSection?.classList.add('has-reel');
    }

    function renderItems() {
        if (!client) return;
        updateHeroReel();
        const list = items.filter(i => filter === 'all' || i.category === filter);
        const isAdmin = !!session;
        if (!list.length) {
            listEl.innerHTML = `<p class="library-empty">${items.length ? '이 분류에 해당하는 작업이 없습니다.'
                : isAdmin ? '위의 파일 올리기에서 첫 작업을 올려 보세요.' : '공개된 작업이 아직 없습니다.'}</p>`;
            return;
        }
        listEl.innerHTML = list.map(item => {
            const color = projectColors[item.project];
            const tools = Array.isArray(item.tools) ? item.tools : [];
            return `
            <article class="library-card" data-id="${esc(item.id)}" style="${color ? `--world: ${esc(color)}` : ''}">
                ${previewHTML(item)}
                <div class="library-info">
                    <h3 class="library-title">${esc(item.title)}${isAdmin && item.hero ? ' <span class="library-hero-badge">첫 화면</span>' : ''}</h3>
                    <p class="library-meta">
                        <span>${esc(CATEGORIES[item.category] || '기타')}</span>
                        ${item.project ? `<span class="library-project">${esc(projectNames[item.project] || item.project)}</span>` : ''}
                        <span class="library-date">${formatDate(item.created_at)}</span>
                    </p>
                    ${tools.length ? `<p class="library-tools">${tools.map(esc).join(', ')}</p>` : ''}
                    ${item.description ? `<p class="library-desc">${esc(item.description)}</p>` : ''}
                    ${isAdmin ? `
                    <p class="library-file">
                        <span class="library-filename" title="${esc(item.file_name)}">${esc(item.file_name)}</span>
                        <span class="library-size">${formatSize(item.file_size)}</span>
                    </p>
                    <div class="library-actions">
                        <button type="button" class="library-btn primary" data-action="download">다운로드</button>
                        <button type="button" class="library-btn ${item.hero ? 'is-hero' : ''}" data-action="hero"
                                title="${item.preview_path ? '첫 화면 대표 영상으로 지정' : '미리보기 영상이나 이미지가 있어야 지정할 수 있어요'}">${item.hero ? '첫 화면에서 내리기' : '첫 화면에 걸기'}</button>
                        <button type="button" class="library-btn" data-action="edit">수정</button>
                        <button type="button" class="library-btn danger" data-action="delete">삭제</button>
                    </div>` : ''}
                </div>
            </article>`;
        }).join('');
    }

    // 미리보기 영상 : 마우스를 올리면 재생, 떼면 정지 / 터치는 눌러서 재생·정지
    const playVideo = (v) => { const p = v.play(); if (p) p.catch(() => {}); };
    listEl.addEventListener('pointerover', (e) => {
        if (e.pointerType !== 'mouse') return;
        const v = e.target.closest('.library-thumb.is-video')?.querySelector('video');
        if (v) playVideo(v);
    });
    listEl.addEventListener('pointerout', (e) => {
        if (e.pointerType !== 'mouse') return;
        const thumb = e.target.closest('.library-thumb.is-video');
        if (thumb && !thumb.contains(e.relatedTarget)) thumb.querySelector('video')?.pause();
    });
    listEl.addEventListener('click', (e) => {
        const v = e.target.closest('.library-thumb.is-video')?.querySelector('video');
        if (!v) return;
        if (v.paused) playVideo(v); else v.pause();
    });

    // ---------------------------------------------------------
    // 다운로드 / 삭제 (관리자)
    // ---------------------------------------------------------
    listEl.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn || !client || !session) return;
        const id = btn.closest('.library-card')?.getAttribute('data-id');
        const item = items.find(i => String(i.id) === id);
        if (!item) return;

        if (btn.dataset.action === 'download') {
            btn.disabled = true;
            btn.textContent = '준비 중…';
            // 60초 동안만 쓸 수 있는 임시 다운로드 주소를 받아서 내려받기
            const { data, error } = await client.storage.from(cfg.FILE_BUCKET)
                .createSignedUrl(item.file_path, 60, { download: item.file_name });
            btn.disabled = false;
            btn.textContent = '다운로드';
            if (error || !data?.signedUrl) {
                console.error(error);
                alertInline(btn, '다운로드 주소를 만들지 못했어요.');
                return;
            }
            const a = document.createElement('a');
            a.href = data.signedUrl;
            a.download = item.file_name;
            document.body.appendChild(a);
            a.click();
            a.remove();
        }

        if (btn.dataset.action === 'edit') {
            openEdit(item);
        }

        // 첫 화면 대표 영상 지정 / 해제 (한 번에 하나만)
        if (btn.dataset.action === 'hero') {
            if (!item.preview_path) {
                alertInline(btn, '미리보기 영상이나 이미지가 있어야 첫 화면에 걸 수 있어요. 「수정」에서 미리보기를 추가해 주세요.');
                return;
            }
            const turnOn = !item.hero;
            btn.disabled = true;
            let error = null;
            if (turnOn) {
                ({ error } = await client.from(cfg.TABLE).update({ hero: false }).eq('hero', true));
            }
            if (!error) ({ error } = await client.from(cfg.TABLE).update({ hero: turnOn }).eq('id', item.id));
            btn.disabled = false;
            if (error) {
                console.error(error);
                alertInline(btn, /hero/i.test(String(error.message || ''))
                    ? 'Supabase에 첫 화면 칸(hero)이 아직 없어요. SQL Editor에서 한 줄을 실행해 주세요 (README 참고).'
                    : '첫 화면 설정을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.');
                return;
            }
            items.forEach(i => { i.hero = turnOn && i.id === item.id; });
            renderItems();
        }

        if (btn.dataset.action === 'delete') {
            if (!confirm(`「${item.title}」을(를) 라이브러리에서 삭제할까요?\n원본과 미리보기 파일도 함께 지워져요.`)) return;
            btn.disabled = true;
            await client.storage.from(cfg.FILE_BUCKET).remove([item.file_path]);
            if (item.preview_path) await client.storage.from(cfg.PREVIEW_BUCKET).remove([item.preview_path]);
            const { error } = await client.from(cfg.TABLE).delete().eq('id', item.id);
            if (error) {
                console.error(error);
                btn.disabled = false;
                alertInline(btn, '삭제하지 못했어요.');
                return;
            }
            items = items.filter(i => i !== item);
            renderItems();
        }
    });

    function alertInline(anchor, text) {
        const box = anchor.closest('.library-info');
        let msg = box.querySelector('.library-error');
        if (!msg) {
            msg = document.createElement('p');
            msg.className = 'library-error';
            box.appendChild(msg);
        }
        msg.textContent = text;
    }

    // ---------------------------------------------------------
    // 업로드 (관리자)
    // - 파일 하나 : 제목·분류·미리보기를 직접 정할 수 있음
    // - 여러 개   : 파일마다 하나씩 등록, 제목은 파일 이름, 분류는 확장자로 자동
    //               (프로젝트·설명은 모든 파일에 똑같이 적용)
    // ---------------------------------------------------------
    const fileInput = $('library-file');
    const previewInput = $('library-preview');
    const previewWrap = $('library-preview-wrap');
    const sameAsPreview = $('library-same-preview');
    const sameAsPreviewWrap = $('library-same-preview-wrap');
    const sameAsPreviewText = $('library-same-preview-text');
    const categorySelect = $('library-category');
    const titleInput = $('library-title');
    const titleWrap = $('library-title-wrap');
    const multiNote = $('library-multi-note');
    const autoOption = categorySelect.querySelector('option[value="auto"]');
    const toolPicker = $('library-tools');
    const toolsOther = $('library-tools-other');
    renderToolPicker(toolPicker);

    function syncUploadForm() {
        const files = [...fileInput.files];
        const multi = files.length > 1;
        titleWrap.hidden = multi;
        titleInput.required = !multi;
        previewWrap.hidden = multi;
        if (multi) previewInput.value = '';
        autoOption.hidden = !multi;
        multiNote.hidden = !multi;

        const media = files.filter(f => previewKind(f));
        sameAsPreviewWrap.hidden = media.length === 0;
        sameAsPreview.checked = media.length > 0;
        sameAsPreviewText.textContent = multi
            ? `이미지·영상 파일(${media.length}개)은 미리보기로도 공개 (방문자가 재생·감상 가능)`
            : '이 파일을 미리보기로도 공개 (방문자가 재생·감상 가능)';

        if (!multi && categorySelect.value === 'auto') categorySelect.value = 'model';
        if (multi) {
            categorySelect.value = 'auto';
            const total = files.reduce((n, f) => n + f.size, 0);
            const tooBig = files.filter(f => f.size > MAX_BYTES);
            multiNote.textContent = `${files.length}개 선택 · 합계 ${formatSize(total)} — 파일마다 따로 등록되고, 제목은 파일 이름, 분류는 확장자로 정해져요.`
                + (tooBig.length ? ` (${cfg.MAX_FILE_MB || 50}MB가 넘는 ${tooBig.length}개는 건너뛰어요)` : '');
            uploadMsg.textContent = '';
        } else if (files.length === 1) {
            const file = files[0];
            if (categorySelect.value === 'auto' || !categorySelect.value) categorySelect.value = guessCategory(file.name);
            else categorySelect.value = guessCategory(file.name);
            if (!titleInput.value.trim()) titleInput.value = file.name.replace(/\.[^.]+$/, '');
            const t = autoTool(file.name);
            if (t) checkTool(toolPicker, t);
            uploadMsg.textContent = file.size > MAX_BYTES
                ? `이 파일은 ${formatSize(file.size)}라서 올릴 수 없어요. (최대 ${cfg.MAX_FILE_MB || 50}MB)`
                : '';
        }
    }
    fileInput.addEventListener('change', syncUploadForm);

    // 파일 하나를 올리고 목록에 등록 (실패하면 올라간 파일 정리)
    async function uploadOne(file, { title, category, project, description, tools, previewFile, usePreviewFromFile }) {
        const uploaded = { file: null, preview: null };
        try {
            const filePath = `${category}/${safeKey(file.name)}`;
            const up = await client.storage.from(cfg.FILE_BUCKET).upload(filePath, file, {
                contentType: file.type || 'application/octet-stream',
                upsert: false
            });
            if (up.error) throw up.error;
            uploaded.file = filePath;

            const pv = previewFile || (usePreviewFromFile && previewKind(file) ? file : null);
            let previewType = null;
            if (pv) {
                const previewPath = safeKey(pv.name);
                const upPv = await client.storage.from(cfg.PREVIEW_BUCKET).upload(previewPath, pv, {
                    contentType: pv.type, upsert: false
                });
                if (upPv.error) throw upPv.error;
                uploaded.preview = previewPath;
                previewType = previewKind(pv);
            }

            const { data, error } = await saveRow(row => client.from(cfg.TABLE).insert(row).select().single(), {
                title: title || file.name.replace(/\.[^.]+$/, ''),
                category,
                project,
                description,
                tools,
                file_path: uploaded.file,
                file_name: file.name,
                file_size: file.size,
                preview_path: uploaded.preview,
                preview_type: previewType
            });
            if (error) throw error;
            return data;
        } catch (error) {
            if (uploaded.file) await client.storage.from(cfg.FILE_BUCKET).remove([uploaded.file]).catch(() => {});
            if (uploaded.preview) await client.storage.from(cfg.PREVIEW_BUCKET).remove([uploaded.preview]).catch(() => {});
            throw error;
        }
    }

    // Supabase 오류를 알아보기 쉬운 말로 (모르는 오류는 원문을 그대로 보여줌)
    function uploadErrorText(error) {
        const msg = String(error?.message || error?.error || error || '');
        const code = String(error?.statusCode || error?.status || error?.code || '');
        if (/bucket not found/i.test(msg)) return '저장 공간(library-files / library-previews)이 없어요 → supabase-setup.sql을 SQL Editor에서 실행해 주세요';
        if (/relation .*does not exist|could not find the table|schema cache/i.test(msg)) return '목록 테이블(library_items)이 없어요 → supabase-setup.sql을 실행해 주세요';
        if (/row-level security|violates|unauthorized|not allowed/i.test(msg) || code === '403')
            return '권한이 없어요 → 관리자 계정 이메일이 admin@portfolio.local인지, SQL의 이메일과 같은지 확인해 주세요';
        if (/jwt|expired|invalid.*token/i.test(msg)) return '로그인이 만료됐어요 → ` 또는 F2로 나갔다가 다시 로그인해 주세요';
        if (/exceeded|too large|maximum|payload/i.test(msg) || code === '413') return '용량 제한 초과';
        if (/mime|content.?type/i.test(msg)) return '허용되지 않는 파일 형식이에요 (Supabase 저장 공간 설정의 Allowed MIME types 확인)';
        if (/failed to fetch|network/i.test(msg)) return '인터넷 연결이 끊겼거나 Supabase에 닿지 못했어요';
        return `알 수 없는 오류: ${msg || code || '응답 없음'}`;
    }

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!client || !session) return;
        const files = [...fileInput.files];
        const previewFile = previewInput.files[0];
        if (!files.length) { uploadMsg.textContent = '올릴 파일을 골라 주세요.'; return; }
        const multi = files.length > 1;
        if (!multi && files[0].size > MAX_BYTES) { uploadMsg.textContent = `파일이 너무 커요. (최대 ${cfg.MAX_FILE_MB || 50}MB)`; return; }
        if (!multi && previewFile && previewFile.size > MAX_BYTES) { uploadMsg.textContent = `미리보기 파일이 너무 커요. (최대 ${cfg.MAX_FILE_MB || 50}MB)`; return; }
        if (!multi && previewFile && !previewKind(previewFile)) { uploadMsg.textContent = '미리보기는 이미지나 영상 파일만 쓸 수 있어요.'; return; }

        const submitBtn = uploadForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        fileInput.disabled = true;

        const fd = new FormData(uploadForm);
        const shared = {
            project: String(fd.get('project') || ''),
            description: String(fd.get('description') || '').trim(),
            usePreviewFromFile: sameAsPreview.checked,
            tools: readTools(toolPicker, toolsOther)
        };
        const done = [];
        const failed = [];
        const reasons = {};   // 이유별 실패 개수

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const label = multi ? `(${i + 1}/${files.length}) ` : '';
            if (file.size > MAX_BYTES) {
                failed.push(file.name);
                const why = `${cfg.MAX_FILE_MB || 50}MB 초과`;
                reasons[why] = (reasons[why] || 0) + 1;
                continue;
            }
            uploadMsg.textContent = `${label}${file.name} 올리는 중… (${formatSize(file.size)})`;
            const chosen = categorySelect.value;
            try {
                const item = await uploadOne(file, {
                    ...shared,
                    title: multi ? '' : String(fd.get('title') || '').trim(),
                    // 고른 프로그램 + 이 파일 확장자로 알 수 있는 프로그램
                    tools: [...new Set([...shared.tools, autoTool(file.name)].filter(Boolean))],
                    category: !chosen || chosen === 'auto' ? guessCategory(file.name) : chosen,
                    previewFile: multi ? null : previewFile
                });
                done.push(item);
                items.unshift(item);
                renderItems();
            } catch (error) {
                console.error(file.name, error);
                const why = uploadErrorText(error);
                failed.push(file.name);
                reasons[why] = (reasons[why] || 0) + 1;
                // 처음 3개가 같은 이유로 실패하면 설정 문제이므로 나머지는 올리지 않음
                if (!done.length && failed.length >= 3 && Object.keys(reasons).length === 1) {
                    const left = files.length - i - 1;
                    if (left > 0) reasons[`나머지 ${left}개는 같은 이유일 것 같아 올리지 않았어요`] = 0;
                    break;
                }
            }
        }

        submitBtn.disabled = false;
        fileInput.disabled = false;
        if (done.length) {
            uploadForm.reset();
            syncUploadForm();
        }
        const reasonText = Object.entries(reasons)
            .map(([why, n]) => n ? `${why}${n > 1 ? ` (${n}개)` : ''}` : why)
            .join(' / ');
        uploadMsg.textContent = (multi || failed.length
            ? `${done.length}개 올림${failed.length ? ` · ${failed.length}개 실패 — ${reasonText}` : ''}`
            : `「${done[0].title}」을(를) 올렸어요.`)
            + (done.length && toolsColumnMissing ? ' (사용 프로그램은 저장되지 않았어요 → Supabase에 tools 칸을 추가해 주세요)' : '');
    });

    // ---------------------------------------------------------
    // 수정 (관리자)
    // - 글 정보만 바꾸거나, 원본·미리보기 파일을 새 파일로 교체할 수 있음
    // - 새 파일을 먼저 올리고 목록을 고친 뒤, 예전 파일을 지움 (중간에 실패해도 기존 파일은 안전)
    // ---------------------------------------------------------
    const editDialog = $('library-edit');
    const editForm = $('library-edit-form');
    const editMsg = $('library-edit-msg');
    const editPreviewInfo = $('library-edit-preview-info');
    const editRemovePreviewWrap = $('library-edit-remove-preview-wrap');
    let editing = null;
    const editToolPicker = $('library-edit-tools');
    renderToolPicker(editToolPicker);

    function openEdit(item) {
        editing = item;
        editForm.reset();
        editForm.elements.title.value = item.title || '';
        editForm.elements.category.value = item.category || 'etc';
        editForm.elements.project.value = item.project || '';
        editForm.elements.description.value = item.description || '';
        setTools(editToolPicker, editForm.elements.toolsOther, item.tools);
        $('library-edit-file-info').textContent = `현재: ${item.file_name} (${formatSize(item.file_size)})`;
        editPreviewInfo.textContent = item.preview_path
            ? `현재: ${item.preview_type === 'video' ? '영상' : '이미지'} 미리보기 있음`
            : '현재: 미리보기 없음';
        editRemovePreviewWrap.hidden = !item.preview_path;
        editMsg.textContent = '';
        editDialog.showModal();
        editForm.elements.title.focus();
    }

    $('library-edit-cancel').addEventListener('click', () => editDialog.close());

    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!client || !session || !editing) return;
        const item = editing;
        const oldFilePath = item.file_path;        // 저장 뒤 지울 예전 파일 경로를 미리 기억
        const oldPreviewPath = item.preview_path;
        const newFile = editForm.elements.file.files[0];
        const newPreview = editForm.elements.preview.files[0];
        const removePreview = editForm.elements.removePreview.checked;
        const limit = `최대 ${cfg.MAX_FILE_MB || 50}MB`;
        if (newFile && newFile.size > MAX_BYTES) { editMsg.textContent = `새 원본 파일이 너무 커요. (${limit})`; return; }
        if (newPreview && newPreview.size > MAX_BYTES) { editMsg.textContent = `새 미리보기 파일이 너무 커요. (${limit})`; return; }
        if (newPreview && !previewKind(newPreview)) { editMsg.textContent = '미리보기는 이미지나 영상 파일만 쓸 수 있어요.'; return; }

        const saveBtn = editForm.querySelector('button[type="submit"]');
        saveBtn.disabled = true;
        const added = { file: null, preview: null };
        const category = editForm.elements.category.value;
        const changes = {
            title: editForm.elements.title.value.trim() || item.title,
            category,
            project: editForm.elements.project.value,
            description: editForm.elements.description.value.trim(),
            tools: readTools(editToolPicker, editForm.elements.toolsOther)
        };

        try {
            if (newFile) {
                editMsg.textContent = `새 원본 올리는 중… (${formatSize(newFile.size)})`;
                const path = `${category}/${safeKey(newFile.name)}`;
                const up = await client.storage.from(cfg.FILE_BUCKET).upload(path, newFile, {
                    contentType: newFile.type || 'application/octet-stream', upsert: false
                });
                if (up.error) throw up.error;
                added.file = path;
                Object.assign(changes, { file_path: path, file_name: newFile.name, file_size: newFile.size });
            }
            if (newPreview) {
                editMsg.textContent = '새 미리보기 올리는 중…';
                const path = safeKey(newPreview.name);
                const up = await client.storage.from(cfg.PREVIEW_BUCKET).upload(path, newPreview, {
                    contentType: newPreview.type, upsert: false
                });
                if (up.error) throw up.error;
                added.preview = path;
                Object.assign(changes, { preview_path: path, preview_type: previewKind(newPreview) });
            } else if (removePreview) {
                Object.assign(changes, { preview_path: null, preview_type: null });
            }

            editMsg.textContent = '저장하는 중…';
            const { data, error } = await saveRow(
                row => client.from(cfg.TABLE).update(row).eq('id', item.id).select().single(), changes);
            if (error) throw error;

            // 저장이 끝난 뒤 예전 파일 정리
            if (added.file && oldFilePath) await client.storage.from(cfg.FILE_BUCKET).remove([oldFilePath]).catch(() => {});
            if ((added.preview || removePreview) && oldPreviewPath) {
                await client.storage.from(cfg.PREVIEW_BUCKET).remove([oldPreviewPath]).catch(() => {});
            }

            const idx = items.findIndex(i => i.id === item.id);
            if (idx >= 0) items[idx] = data || { ...item, ...(toolsColumnMissing ? withoutTools(changes) : changes) };
            renderItems();
            editDialog.close();
        } catch (error) {
            console.error(error);
            if (added.file) await client.storage.from(cfg.FILE_BUCKET).remove([added.file]).catch(() => {});
            if (added.preview) await client.storage.from(cfg.PREVIEW_BUCKET).remove([added.preview]).catch(() => {});
            const msg = String(error?.message || '');
            editMsg.textContent = /exceeded|too large|maximum/i.test(msg)
                ? 'Supabase 용량 제한에 걸렸어요. 파일 크기를 줄여 주세요.'
                : /row-level security|unauthorized|403/i.test(msg)
                    ? '권한이 없어요. 관리자 계정 설정을 확인해 주세요.'
                    : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.';
        } finally {
            saveBtn.disabled = false;
        }
    });

    init();
});
