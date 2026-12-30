/* Portfolio skill-outline.js v1.28 (2026-12-30) : 연출 가안 단계 그림(steps), 기본 공격 칸(basic)
   v1.27 (2026-12-30) : 헤일로 탭 — live가 있으면 「움직이는 이펙트 보기」, 속성·수치가 없으면 그 줄은 숨김
   v1.26.1 (2026-12-29) : 맨 아래 안내 문구 제거
   v1.26 (2026-12-29) : 새 파일 — 세계관 상세 창의 「스킬 이펙트 아웃라인」
   - projects.json의 "skillOutline"에 적힌 데이터 파일(예: data/skills-ats0.json)을 읽어서 보여 줌
   - 무기 탭을 누르면 그 무기의 스킬만 나옴. 내용은 JSON만 고치면 바뀜 */
window.SkillOutline = (() => {
    const VERSION = '1.28';
    const cache = {};
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
    const num = (n) => String(n).replace('-', '−');

    function load(path) {
        cache[path] ||= fetch(`${path}?v=${VERSION}`).then(res => {
            if (!res.ok) throw new Error(`${path}: ${res.status}`);
            return res.json();
        }).catch(error => { delete cache[path]; throw error; });   // 실패하면 다음에 다시 시도
        return cache[path];
    }

    // 성질 막대 : 0~1, 「무게」만 가운데가 0인 −1~1
    function traitRow([name, value]) {
        const bar = name === '무게'
            ? `<u></u><i style="left:${value < 0 ? 50 + value * 50 : 50}%;width:${Math.abs(value) * 50}%"></i>`
            : `<i style="width:${value * 100}%"></i>`;
        return `<div class="so-trait"><dt>${esc(name)}</dt><dd><span class="so-bar" aria-hidden="true">${bar}</span><span>${num(value)}</span></dd></div>`;
    }

    function settings(skill) {
        if (skill.stages) {
            // 표 하나 : list의 이름이 열, rows의 [이름, 값 꺼내는 함수]가 줄
            const table = (corner, list, rows) => `<div class="so-table"><table>
                <thead><tr><th scope="col">${corner}</th>${list.map(x => `<th scope="col">${esc(x.name)}</th>`).join('')}</tr></thead>
                <tbody>${rows.map(([label, get]) => `<tr><th scope="row">${esc(label)}</th>${list.map(x => `<td>${esc(num(get(x)))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
            const first = skill.stages[0];
            return table('타격', skill.stages, [
                ['참격 거리', s => s.range],
                ...Object.keys(first.traits).map(k => [k, s => s.traits[k]]),
                ...Object.keys(first.shape).map(k => [k, s => s.shape[k]])
            ]);
        }
        return `<dl class="so-traits">${Object.entries(skill.traits).map(traitRow).join('')}</dl>
            <dl class="so-shape">${Object.entries(skill.shape).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(num(v))}</dd></div>`).join('')}</dl>`;
    }

    // 모으는 단계별 타수와 피해 (폭풍 해방)
    function levelsHTML(levels) {
        const rows = [['모으는 시간', 'charge'], ['돌진 참격', 'hits'], ['타격별 피해', 'damage'], ['피해 합계', 'total']];
        return `<div class="so-table so-levels"><table>
            <thead><tr><th scope="col">단계</th>${levels.map(l => `<th scope="col">${esc(l.name)}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(([label, key]) => `<tr><th scope="row">${label}</th>${levels.map(l => `<td>${esc(l[key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }

    // 연출 가안 : 예고부터 마무리까지 단계별 그림
    function stepsHTML(skill) {
        return `<h5 class="so-sub">연출 가안</h5>
            <div class="so-steps">${skill.steps.map(s => `<figure><img src="${esc(s.image)}?v=${VERSION}" alt="${esc(skill.name)} ${esc(s.name)}" width="840" height="525" loading="lazy"><figcaption><b>${esc(s.name)}</b> ${esc(s.time)}<span>${esc(s.text)}</span></figcaption></figure>`).join('')}</div>`;
    }

    function skillHTML(skill) {
        const images = skill.stages
            ? `<div class="so-stages">${skill.stages.map(s => `<figure><img src="${esc(s.image)}?v=${VERSION}" alt="${esc(skill.name)} ${esc(s.name)} 미리보기" width="603" height="338"><figcaption>${esc(s.name)}${s.when ? ` <span>${esc(s.when)}</span>` : ''}</figcaption></figure>`).join('')}</div>`
            : `<img class="so-image" src="${esc(skill.image)}?v=${VERSION}" alt="${esc(skill.name)} 미리보기" width="603" height="338">`;
        return `
            <article class="so-skill">
                ${images}
                <h4 class="so-name"><span class="so-key">${esc(skill.key)}</span>${esc(skill.name)}${skill.temporary ? ' <small>임시 이름</small>' : ''}</h4>
                <p class="so-summary">${esc(skill.summary)}</p>
                ${skill.live ? `<a class="so-live" href="${esc(skill.live)}" target="_blank" rel="noopener">움직이는 이펙트 보기</a>` : ''}
                ${skill.timeline.length ? `<ol class="so-timeline">${skill.timeline.map(t => `<li><b>${esc(t.time)}</b><span>${esc(t.text)}</span></li>`).join('')}</ol>` : ''}
                ${skill.steps ? stepsHTML(skill) : ''}
                ${skill.levels ? levelsHTML(skill.levels) : ''}
                ${skill.element ? `<p class="so-kind"><span>속성 <b>${esc(skill.element)}</b></span><span>궤적 <b>${esc(skill.path)}</b></span></p>` : ''}
                <ul class="so-colors" aria-label="색">${skill.colors.map(c => `<li><i style="background:${esc(c.hex)}"></i>${esc(c.name)}<code>${esc(c.hex)}</code></li>`).join('')}</ul>
                ${skill.traits || skill.stages ? `<details class="so-more"><summary>성질과 모양 수치 보기</summary>${settings(skill)}</details>` : ''}
            </article>`;
    }

    // 기본 공격 이펙트 (label이 없으면 「Blender로 직접 제작」으로 표시) : weapon.basic = { label, summary, media: [{ src, poster, caption }] }
    // src가 mp4·webm이면 소리 없이 반복 재생(움직임 줄이기 설정이면 재생 단추), 아니면 그림. basic이 없으면 칸이 안 나옴
    function basicHTML(weapon) {
        if (!weapon.basic?.media?.length) return '';
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const label = (m) => esc(`${weapon.name} 기본 공격${m.caption ? ` ${m.caption}` : ''}`);
        const item = (m) => /\.(mp4|webm)$/i.test(m.src)
            ? `<video src="${esc(m.src)}?v=${VERSION}"${m.poster ? ` poster="${esc(m.poster)}?v=${VERSION}"` : ''} aria-label="${label(m)}" muted loop playsinline ${still ? 'controls preload="metadata"' : 'autoplay'}></video>`
            : `<img src="${esc(m.src)}?v=${VERSION}" alt="${label(m)}">`;
        return `
            <article class="so-skill so-basic">
                <div class="so-media">${weapon.basic.media.map(m => `<figure>${item(m)}${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`).join('')}</div>
                <h4 class="so-name">기본 공격 <small>${esc(weapon.basic.label || 'Blender로 직접 제작')}</small></h4>
                ${weapon.basic.summary ? `<p class="so-summary">${esc(weapon.basic.summary)}</p>` : ''}
            </article>`;
    }

    function show(box, data, index, focus) {
        const weapon = data.weapons[index];
        box.querySelectorAll('.so-tab').forEach((tab, i) => {
            tab.setAttribute('aria-selected', String(i === index));
            tab.tabIndex = i === index ? 0 : -1;
            if (i === index && focus) tab.focus();
        });
        const panel = box.querySelector('.so-panel');
        panel.style.setProperty('--so', weapon.color);
        panel.setAttribute('aria-labelledby', `so-tab-${weapon.id}`);
        // 직접 만든 기본 공격은 맨 위, 가안(label 있음)은 스킬 아래
        panel.innerHTML = `<p class="so-weapon-desc">${esc(weapon.desc)}</p>${weapon.basic?.label ? '' : basicHTML(weapon)}${(weapon.skills || []).map(skillHTML).join('')}${weapon.basic?.label ? basicHTML(weapon) : ''}`;
    }

    // 상세 창 안의 빈 자리(box)에 아웃라인을 그림
    async function mount(box, path) {
        box.innerHTML = '<p class="so-status">스킬 이펙트 아웃라인을 불러오는 중…</p>';
        let data;
        try {
            data = await load(path);
        } catch (error) {
            console.error(error);
            box.innerHTML = '<p class="so-status">스킬 이펙트 아웃라인을 불러오지 못했습니다.</p>';
            return;
        }
        if (!box.isConnected) return;   // 불러오는 사이에 창을 닫음
        box.innerHTML = `
            <h3 class="so-title">${esc(data.title)}</h3>
            <p class="so-desc">${esc(data.desc)}</p>
            <div class="so-tabs" role="tablist" aria-label="무기">
                ${data.weapons.map(w => `<button type="button" class="so-tab" role="tab" id="so-tab-${esc(w.id)}" aria-controls="so-panel" style="--so:${esc(w.color)}">${esc(w.name)}</button>`).join('')}
            </div>
            <div class="so-panel" id="so-panel" role="tabpanel"></div>`;
        const tabs = [...box.querySelectorAll('.so-tab')];
        tabs.forEach((tab, i) => tab.addEventListener('click', () => {
            show(box, data, i);
            tab.scrollIntoView({ block: 'nearest', inline: 'center' });
            // 아래까지 읽다가 무기를 바꾸면 그 무기의 처음부터 보이게
            const panel = box.querySelector('.so-panel');
            if (panel.getBoundingClientRect().top < box.querySelector('.so-tabs').getBoundingClientRect().bottom) {
                panel.scrollIntoView({ block: 'start', behavior: 'instant' });
            }
        }));
        box.querySelector('.so-tabs').addEventListener('keydown', (e) => {
            const now = tabs.indexOf(document.activeElement);
            const next = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[e.key];
            if (now < 0 || next === undefined) return;
            e.preventDefault();
            show(box, data, (next + tabs.length) % tabs.length, true);
        });
        show(box, data, 0);
    }

    return { mount };
})();
