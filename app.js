/* ==========================================================================
   3D 魔方小助手 · 核心引擎 (GitHub Pages 静态版 · iPad 触控 & 6岁儿童引导)
   保留 ref/cube.html 全部功能，增强：
   1. iPad 多点触控（单指旋转 / 双指缩放 / 触控防误滚 / 竖横屏适配）
   2. 6岁儿童操作引导（图文四步课堂 / 大卡片大白话提示 / 3D高亮层 / 语音朗读 / 彩带庆祝）
   3. 复原魔方时自动保存当前颜色、复原前快照及历史记录，支持一键恢复
   4. 可扩展选择更多颜色（5套主题 + 20色扩展库 + 自定义调色盘 + 动态求解兼容）
   ========================================================================== */

'use strict';

/* ==========================================================================
   1. 配色系统：默认马卡龙（与 ref/cube.html 一致）+ 多主题 + 可扩展色库
   ========================================================================== */
const BASE_COLOR_KEYS = ['W', 'G', 'B', 'P', 'O', 'Y'];
const FACE_ORDER = ['U', 'F', 'R', 'L', 'B', 'D'];
const FACE_LABELS = {
    U: 'U(顶面)',
    D: 'D(底面)',
    F: 'F(正面)',
    B: 'B(背面)',
    L: 'L(左面)',
    R: 'R(右面)'
};
const FACE_KID_NAME = {
    U: '最上面',
    D: '最下面',
    F: '正前面',
    B: '最背后',
    L: '最左边',
    R: '最右边'
};

const COLOR_THEMES = {
    macaron: {
        id: 'macaron',
        label: '🌸 马卡龙粉彩',
        colors: {
            W: { hex: '#FFFFFF', name: '白色' },
            G: { hex: '#52D69A', name: '薄荷绿' },
            B: { hex: '#55B2E6', name: '天蓝' },
            P: { hex: '#F6B2C6', name: '浅粉' },
            O: { hex: '#F7B48E', name: '蜜桃橙' },
            Y: { hex: '#F5EA92', name: '奶油黄' }
        }
    },
    classic: {
        id: 'classic',
        label: '🎲 经典标准',
        colors: {
            W: { hex: '#FFFFFF', name: '纯白' },
            G: { hex: '#16A34A', name: '翠绿' },
            B: { hex: '#2563EB', name: '宝石蓝' },
            P: { hex: '#DC2626', name: '正红' },
            O: { hex: '#F97316', name: '亮橙' },
            Y: { hex: '#FACC15', name: '明黄' }
        }
    },
    candy: {
        id: 'candy',
        label: '🍬 彩虹糖果',
        colors: {
            W: { hex: '#FFFDF7', name: '奶白' },
            G: { hex: '#4ADE80', name: '苹果绿' },
            B: { hex: '#38BDF8', name: '湖水蓝' },
            P: { hex: '#F43F5E', name: '草莓红' },
            O: { hex: '#FB923C', name: '芒果橙' },
            Y: { hex: '#FDE047', name: '柠檬黄' }
        }
    },
    unicorn: {
        id: 'unicorn',
        label: '🦄 梦幻独角兽',
        colors: {
            W: { hex: '#F8FAFC', name: '雪白' },
            G: { hex: '#2DD4BF', name: '蒂芙尼青' },
            B: { hex: '#60A5FA', name: '星空蓝' },
            P: { hex: '#C084FC', name: '薰衣草紫' },
            O: { hex: '#F9A8D4', name: '樱花粉' },
            Y: { hex: '#FEF08A', name: '香草黄' }
        }
    },
    neon: {
        id: 'neon',
        label: '⚡ 酷黑荧光',
        colors: {
            W: { hex: '#1E293B', name: '酷黑' },
            G: { hex: '#22C55E', name: '荧光绿' },
            B: { hex: '#0EA5E9', name: '电光蓝' },
            P: { hex: '#EF4444', name: '烈焰红' },
            O: { hex: '#FB923C', name: '活力橙' },
            Y: { hex: '#EAB308', name: '荧光黄' }
        }
    }
};

// 20 种扩展色库：用户可随时点击添加到调色板中
const EXTENDED_COLOR_LIBRARY = [
    { id: 'LIB_RED', hex: '#DC2626', name: '正红' },
    { id: 'LIB_ROSE', hex: '#EC4899', name: '玫红' },
    { id: 'LIB_CORAL', hex: '#FB7185', name: '珊瑚红' },
    { id: 'LIB_ORANGE', hex: '#F97316', name: '亮橙' },
    { id: 'LIB_GOLD', hex: '#EAB308', name: '金黄' },
    { id: 'LIB_LEMON', hex: '#FDE047', name: '柠檬黄' },
    { id: 'LIB_GREEN', hex: '#16A34A', name: '翠绿' },
    { id: 'LIB_LIME', hex: '#84CC16', name: '青柠绿' },
    { id: 'LIB_TEAL', hex: '#14B8A6', name: '蒂芙尼青' },
    { id: 'LIB_CYAN', hex: '#06B6D4', name: '海蓝青' },
    { id: 'LIB_ROYAL', hex: '#2563EB', name: '宝石蓝' },
    { id: 'LIB_NAVY', hex: '#3730A3', name: '深靛蓝' },
    { id: 'LIB_LAVENDER', hex: '#C084FC', name: '薰衣草紫' },
    { id: 'LIB_PURPLE', hex: '#9333EA', name: '葡萄紫' },
    { id: 'LIB_WHITE', hex: '#FFFFFF', name: '纯白' },
    { id: 'LIB_CREAM', hex: '#FEF3C7', name: '奶油白' },
    { id: 'LIB_SILVER', hex: '#CBD5E1', name: '银灰' },
    { id: 'LIB_BROWN', hex: '#92400E', name: '巧克力棕' },
    { id: 'LIB_BLACK', hex: '#1E293B', name: '酷黑' },
    { id: 'LIB_PEACH', hex: '#FDBA74', name: '杏子橙' }
];

function hexToInt(hex) {
    const clean = String(hex || '#FFFFFF').replace('#', '');
    const parsed = parseInt(clean, 16);
    return Number.isNaN(parsed) ? 0xFFFFFF : parsed;
}

function getContrastTextColor(hex) {
    const clean = String(hex || '#FFFFFF').replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) || 255;
    const g = parseInt(clean.slice(2, 4), 16) || 255;
    const b = parseInt(clean.slice(4, 6), 16) || 255;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#0f172a' : '#ffffff';
}

function makeColorEntry(key, hex, name) {
    const normHex = (hex || '#FFFFFF').toUpperCase();
    const safeName = (name || key).trim() || key;
    return {
        key,
        hex: normHex,
        int: hexToInt(normHex),
        name: safeName,
        text: getContrastTextColor(normHex)
    };
}

function buildDefaultColorCatalog(themeId = 'macaron') {
    const theme = COLOR_THEMES[themeId] || COLOR_THEMES.macaron;
    const catalog = {};
    BASE_COLOR_KEYS.forEach(k => {
        catalog[k] = makeColorEntry(k, theme.colors[k].hex, theme.colors[k].name);
    });
    return catalog;
}

function createPhotoState() {
    return {
        U: ['W', 'W', 'W', 'W', 'W', 'W', 'W', 'W', 'W'],
        F: ['B', 'G', 'P', 'O', 'B', 'O', 'B', 'O', 'Y'],
        R: ['P', 'O', 'G', 'B', 'O', 'G', 'Y', 'B', 'P'],
        L: ['P', 'G', 'P', 'P', 'P', 'O', 'Y', 'O', 'B'],
        B: ['O', 'G', 'Y', 'O', 'Y', 'B', 'G', 'P', 'Y'],
        D: ['G', 'B', 'G', 'P', 'G', 'Y', 'G', 'P', 'O']
    };
}

function cloneState(s) {
    return {
        U: [...s.U],
        D: [...s.D],
        F: [...s.F],
        B: [...s.B],
        L: [...s.L],
        R: [...s.R]
    };
}

function cloneCatalog(cat) {
    const out = {};
    Object.keys(cat).forEach(k => {
        out[k] = { ...cat[k] };
    });
    return out;
}

/* ==========================================================================
   2. 全局状态与持久化（复原时自动保存颜色 + 快照历史）
   ========================================================================== */
const STORAGE_KEY_V2 = 'magic_cube_assistant_v2';
const LEGACY_STORAGE_KEY = 'macaron_rubik_cube_state_v1';
const GUIDE_SEEN_KEY = 'magic_cube_kid_guide_seen_v1';
const CAM_DIST_STORAGE_KEY = 'magic_cube_cam_dist_v1';

let activeThemeId = 'macaron';
let colorCatalog = buildDefaultColorCatalog('macaron');
let paletteKeys = [...BASE_COLOR_KEYS];
let selectedColor = 'W';
let focusedFace = null;

let isEditMode = false;
let isAnimating = false;
let isPlaying = false;
let playTimer = null;
let voiceEnabled = true;
let cubejsInitialized = false;

let cubeState = createPhotoState();
let moveHistory = [];
let solutionMoves = [];
let solutionIndex = 0;
let savedInitialState = null;
let preSolveSnapshot = null;
let savedSnapshots = [];
let errorStickerKeys = new Set();
let studioEditingKey = null;

function getColorInfo(key) {
    return colorCatalog[key] || colorCatalog.W || makeColorEntry('W', '#FFFFFF', '白色');
}

function createSolvedState() {
    return {
        U: Array(9).fill(cubeState.U[4]),
        D: Array(9).fill(cubeState.D[4]),
        F: Array(9).fill(cubeState.F[4]),
        B: Array(9).fill(cubeState.B[4]),
        L: Array(9).fill(cubeState.L[4]),
        R: Array(9).fill(cubeState.R[4])
    };
}

function formatTimeShort(ts) {
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
}

function stateFingerprint(state) {
    return FACE_ORDER.map(f => state[f].join(',')).join('|');
}

function getDefaultStatusPillText() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return '✈️ 离线运行';
    }
    return '💾 已保存';
}

function flashAutosavePill(text = '💾 已保存') {
    const pill = document.getElementById('autosave-pill');
    if (!pill) return;
    pill.textContent = text;
    clearTimeout(pill._t);
    pill._t = setTimeout(() => {
        pill.textContent = getDefaultStatusPillText();
    }, 2400);
}

function saveAppState(labelText) {
    try {
        const slider = document.getElementById('speed-slider');
        const payload = {
            version: 2,
            updatedAt: Date.now(),
            activeThemeId,
            colorCatalog,
            paletteKeys,
            selectedColor,
            voiceEnabled,
            savedCamDist,
            animSpeed: slider ? parseInt(slider.value, 10) : 600,
            cubeState,
            solutionMoves,
            solutionIndex,
            savedInitialState,
            preSolveSnapshot,
            savedSnapshots
        };
        localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(payload));
        flashAutosavePill(labelText || '💾 已自动保存');
    } catch (e) {
        console.warn('保存到 localStorage 失败:', e);
    }
}

function recordColorSnapshot(label, isPreSolve = false) {
    const snap = {
        id: 'snap_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        label,
        savedAt: Date.now(),
        fingerprint: stateFingerprint(cubeState),
        cubeState: cloneState(cubeState),
        colorCatalog: cloneCatalog(colorCatalog),
        paletteKeys: [...paletteKeys],
        activeThemeId,
        centerHexes: FACE_ORDER.map(f => getColorInfo(cubeState[f][4]).hex)
    };

    if (isPreSolve) {
        preSolveSnapshot = snap;
    }

    // 避免连续保存完全相同的状态导致列表重复
    const top = savedSnapshots[0];
    if (!top || top.fingerprint !== snap.fingerprint || top.activeThemeId !== snap.activeThemeId) {
        savedSnapshots.unshift(snap);
        if (savedSnapshots.length > 6) savedSnapshots = savedSnapshots.slice(0, 6);
    } else {
        savedSnapshots[0] = { ...snap, label };
    }

    renderSnapshotBar();
    saveAppState('💾 已存配色');
}

function loadSavedAppState() {
    try {
        const rawCam = localStorage.getItem(CAM_DIST_STORAGE_KEY);
        if (rawCam !== null) {
            const parsedCam = parseFloat(rawCam);
            if (Number.isFinite(parsedCam)) {
                savedCamDist = clampCamDist(parsedCam);
            }
        }
    } catch (e) { /* ignore */ }

    try {
        const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
        if (rawV2) {
            const p = JSON.parse(rawV2);
            if (p && p.colorCatalog && typeof p.colorCatalog === 'object') {
                const rebuilt = {};
                Object.keys(p.colorCatalog).forEach(k => {
                    const c = p.colorCatalog[k];
                    if (c && c.hex) rebuilt[k] = makeColorEntry(k, c.hex, c.name || k);
                });
                BASE_COLOR_KEYS.forEach(k => {
                    if (!rebuilt[k]) rebuilt[k] = buildDefaultColorCatalog('macaron')[k];
                });
                colorCatalog = rebuilt;
            }
            if (Array.isArray(p.paletteKeys) && p.paletteKeys.length >= 6) {
                paletteKeys = p.paletteKeys.filter(k => Boolean(colorCatalog[k]));
                BASE_COLOR_KEYS.forEach(k => {
                    if (!paletteKeys.includes(k)) paletteKeys.unshift(k);
                });
            }
            if (p.activeThemeId) activeThemeId = p.activeThemeId;
            if (p.selectedColor && colorCatalog[p.selectedColor]) selectedColor = p.selectedColor;
            if (typeof p.voiceEnabled === 'boolean') voiceEnabled = p.voiceEnabled;
            if (typeof p.savedCamDist === 'number' && Number.isFinite(p.savedCamDist)) {
                savedCamDist = clampCamDist(p.savedCamDist);
            }
            if (typeof p.animSpeed === 'number') {
                const slider = document.getElementById('speed-slider');
                if (slider) slider.value = String(Math.max(150, Math.min(1400, p.animSpeed)));
            }
            if (isValidStateObject(p.cubeState)) {
                cubeState = cloneState(p.cubeState);
            }
            if (Array.isArray(p.solutionMoves)) solutionMoves = p.solutionMoves;
            if (typeof p.solutionIndex === 'number') solutionIndex = Math.max(0, Math.min(p.solutionIndex, solutionMoves.length));
            if (isValidStateObject(p.savedInitialState)) savedInitialState = cloneState(p.savedInitialState);
            if (p.preSolveSnapshot && isValidStateObject(p.preSolveSnapshot.cubeState)) {
                preSolveSnapshot = p.preSolveSnapshot;
            }
            if (Array.isArray(p.savedSnapshots)) {
                savedSnapshots = p.savedSnapshots.filter(s => s && isValidStateObject(s.cubeState));
            }
            return true;
        }

        // 兼容旧版 ref/cube.html 保存的数据
        const rawLegacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (rawLegacy) {
            const parsed = JSON.parse(rawLegacy);
            const s = parsed && parsed.cubeState ? parsed.cubeState : parsed;
            if (isValidStateObject(s)) {
                cubeState = cloneState(s);
                return true;
            }
        }
    } catch (e) {
        console.warn('读取已保存配置失败:', e);
    }
    return false;
}

function isValidStateObject(s) {
    if (!s || typeof s !== 'object') return false;
    return FACE_ORDER.every(f =>
        Array.isArray(s[f]) &&
        s[f].length === 9 &&
        s[f].every(c => Boolean(colorCatalog[c]))
    );
}

/* ==========================================================================
   3. 语音朗读 + 轻快音效（为 6 岁儿童设计，零外部音频文件）
   ========================================================================== */
let audioCtx = null;

function playSound(type) {
    if (!voiceEnabled) return;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'paint') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(760, now + 0.07);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.09);
        } else if (type === 'turn') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(340, now);
            osc.frequency.exponentialRampToValueAtTime(480, now + 0.09);
            gain.gain.setValueAtTime(0.07, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
            osc.start(now);
            osc.stop(now + 0.12);
        } else if (type === 'win') {
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((freq, idx) => {
                const o = audioCtx.createOscillator();
                const g = audioCtx.createGain();
                o.type = 'sine';
                o.connect(g);
                g.connect(audioCtx.destination);
                const t = now + idx * 0.11;
                o.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(0.11, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
                o.start(t);
                o.stop(t + 0.3);
            });
            return;
        }
    } catch (e) {
        // 忽略静默失败
    }
}

function speakText(text) {
    if (!voiceEnabled || !text) return;
    try {
        if (typeof window.speechSynthesis === 'undefined') return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-CN';
        utter.rate = 0.96;
        utter.pitch = 1.08;
        window.speechSynthesis.speak(utter);
    } catch (e) {
        // iPad 无语音包时静默跳过
    }
}

function toggleVoice() {
    voiceEnabled = !voiceEnabled;
    updateVoiceButtonUI();
    saveAppState();
    if (voiceEnabled) {
        playSound('paint');
        speakText('语音小助手已打开');
        showToast('🔊 语音朗读和音效已打开');
    } else {
        if (typeof window.speechSynthesis !== 'undefined') window.speechSynthesis.cancel();
        showToast('🔇 已静音');
    }
}

function updateVoiceButtonUI() {
    const btn = document.getElementById('btn-voice-toggle');
    const icon = document.getElementById('voice-icon');
    if (!btn || !icon) return;
    icon.textContent = voiceEnabled ? '🔊' : '🔇';
    const lbl = btn.querySelector('.btn-label');
    if (lbl) lbl.textContent = voiceEnabled ? '语音开' : '已静音';
}

/* ==========================================================================
   4. Toast 轻提示与 6 岁儿童大白话动作说明
   ========================================================================== */
function showToast(msg) {
    const box = document.getElementById('toast-box');
    const text = document.getElementById('toast-msg');
    if (!box || !text) return;
    text.textContent = msg;
    box.classList.remove('hidden', 'toast-anim');
    void box.offsetWidth;
    box.classList.add('toast-anim');
}

function getMoveArrow(move) {
    if (move.endsWith('2')) return '↻↻';
    if (move.endsWith("'")) return '↺';
    return '↻';
}

function getMoveInfo(move) {
    const face = move[0];
    const mod = move.slice(1);
    const centerKey = cubeState[face][4];
    const color = getColorInfo(centerKey);
    const arrow = getMoveArrow(move);

    const kidMap = {
        "U":  { action: '往左拧 1 格 ⬅️', speech: '往左拧一格' },
        "U'": { action: '往右拧 1 格 ➡️', speech: '往右拧一格' },
        "U2": { action: '转半圈（拧 2 格）🔄', speech: '转半圈，连拧两格' },
        "D":  { action: '往右拧 1 格 ➡️', speech: '往右拧一格' },
        "D'": { action: '往左拧 1 格 ⬅️', speech: '往左拧一格' },
        "D2": { action: '转半圈（拧 2 格）🔄', speech: '转半圈，连拧两格' },
        "R":  { action: '往上推 1 格 ⬆️', speech: '往上推一格' },
        "R'": { action: '往下拉 1 格 ⬇️', speech: '往下拉一格' },
        "R2": { action: '转半圈（转 2 格）🔄', speech: '转半圈，连转两格' },
        "L":  { action: '往下拉 1 格 ⬇️', speech: '往下拉一格' },
        "L'": { action: '往上推 1 格 ⬆️', speech: '往上推一格' },
        "L2": { action: '转半圈（转 2 格）🔄', speech: '转半圈，连转两格' },
        "F":  { action: '顺时针向右转 1 格 ↻', speech: '顺时针向右转一格' },
        "F'": { action: '逆时针向左转 1 格 ↺', speech: '逆时针向左转一格' },
        "F2": { action: '转半圈（转 2 格）🔄', speech: '转半圈，连转两格' },
        "B":  { action: '背面顺时针往左转 1 格 ↻', speech: '最背后往左转一格' },
        "B'": { action: '背面逆时针往右转 1 格 ↺', speech: '最背后往右转一格' },
        "B2": { action: '背面转半圈（转 2 格）🔄', speech: '最背后转半圈' }
    };

    const layerNameMap = { U: '顶层', D: '底层', F: '前层', B: '后层', L: '左层', R: '右层' };
    const turnDirMap = { '': '顺时针转 90°', "'": '逆时针转 90°', '2': '转 180°' };
    const kid = kidMap[move] || { action: '转 1 格', speech: '转一格' };

    return {
        move,
        face,
        arrow,
        color,
        kidFace: FACE_KID_NAME[face],
        kidAction: kid.action,
        kidSpeech: `把${FACE_KID_NAME[face]}的${color.name}，${kid.speech}`,
        standardDesc: `${layerNameMap[face]}(${color.name})${turnDirMap[mod] || ''}`
    };
}

/* ==========================================================================
   5. 魔方状态旋转逻辑与公式化简
   ========================================================================== */
function rotateFaceCW(arr) {
    return [
        arr[6], arr[3], arr[0],
        arr[7], arr[4], arr[1],
        arr[8], arr[5], arr[2]
    ];
}

function applySingleMoveToState(state, move) {
    const face = move[0];
    const mod = move.slice(1);
    const times = mod === '2' ? 2 : (mod === "'" ? 3 : 1);
    for (let t = 0; t < times; t++) {
        applyQuarterCW(state, face);
    }
}

function applyQuarterCW(s, f) {
    s[f] = rotateFaceCW(s[f]);
    let tmp;
    if (f === 'U') {
        tmp = [s.F[0], s.F[1], s.F[2]];
        [s.F[0], s.F[1], s.F[2]] = [s.R[0], s.R[1], s.R[2]];
        [s.R[0], s.R[1], s.R[2]] = [s.B[0], s.B[1], s.B[2]];
        [s.B[0], s.B[1], s.B[2]] = [s.L[0], s.L[1], s.L[2]];
        [s.L[0], s.L[1], s.L[2]] = tmp;
    } else if (f === 'D') {
        tmp = [s.F[6], s.F[7], s.F[8]];
        [s.F[6], s.F[7], s.F[8]] = [s.L[6], s.L[7], s.L[8]];
        [s.L[6], s.L[7], s.L[8]] = [s.B[6], s.B[7], s.B[8]];
        [s.B[6], s.B[7], s.B[8]] = [s.R[6], s.R[7], s.R[8]];
        [s.R[6], s.R[7], s.R[8]] = tmp;
    } else if (f === 'F') {
        tmp = [s.U[6], s.U[7], s.U[8]];
        [s.U[6], s.U[7], s.U[8]] = [s.L[8], s.L[5], s.L[2]];
        [s.L[8], s.L[5], s.L[2]] = [s.D[2], s.D[1], s.D[0]];
        [s.D[2], s.D[1], s.D[0]] = [s.R[0], s.R[3], s.R[6]];
        [s.R[0], s.R[3], s.R[6]] = tmp;
    } else if (f === 'B') {
        tmp = [s.U[0], s.U[1], s.U[2]];
        [s.U[0], s.U[1], s.U[2]] = [s.R[2], s.R[5], s.R[8]];
        [s.R[2], s.R[5], s.R[8]] = [s.D[8], s.D[7], s.D[6]];
        [s.D[8], s.D[7], s.D[6]] = [s.L[6], s.L[3], s.L[0]];
        [s.L[6], s.L[3], s.L[0]] = tmp;
    } else if (f === 'R') {
        tmp = [s.U[2], s.U[5], s.U[8]];
        [s.U[2], s.U[5], s.U[8]] = [s.F[2], s.F[5], s.F[8]];
        [s.F[2], s.F[5], s.F[8]] = [s.D[2], s.D[5], s.D[8]];
        [s.D[2], s.D[5], s.D[8]] = [s.B[6], s.B[3], s.B[0]];
        [s.B[6], s.B[3], s.B[0]] = tmp;
    } else if (f === 'L') {
        tmp = [s.U[0], s.U[3], s.U[6]];
        [s.U[0], s.U[3], s.U[6]] = [s.B[8], s.B[5], s.B[2]];
        [s.B[8], s.B[5], s.B[2]] = [s.D[0], s.D[3], s.D[6]];
        [s.D[0], s.D[3], s.D[6]] = [s.F[0], s.F[3], s.F[6]];
        [s.F[0], s.F[3], s.F[6]] = tmp;
    }
}

function invertMove(move) {
    const f = move[0];
    const mod = move.slice(1);
    if (mod === '2') return f + '2';
    if (mod === "'") return f;
    return f + "'";
}

function moveToCount(m) {
    if (m.endsWith('2')) return 2;
    if (m.endsWith("'")) return 3;
    return 1;
}

function simplifyMoves(moves) {
    const result = [];
    for (const m of moves) {
        if (result.length === 0) {
            result.push(m);
            continue;
        }
        const last = result[result.length - 1];
        if (last[0] === m[0]) {
            const count = (moveToCount(last) + moveToCount(m)) % 4;
            result.pop();
            if (count === 1) result.push(m[0]);
            else if (count === 2) result.push(m[0] + '2');
            else if (count === 3) result.push(m[0] + "'");
        } else {
            result.push(m);
        }
    }
    return result;
}

/* ==========================================================================
   6. Three.js 3D 渲染 + 活动层发光引导框 + iPad 多点触控（单指旋转 / 双指缩放）
   ========================================================================== */
let scene, camera, renderer, cubeGroup, pivotGroup, guideFrameMesh;
let cubies = [];
let stickerMeshes = [];
let targetCamRot = { x: 0.58, y: 0.68 };
let currentCamRot = { x: 0.58, y: 0.68 };
const MIN_CAM_DIST = 4.4;
const MAX_CAM_DIST = 12.5;
let camDist = 7.4;
let savedCamDist = null;
let wheelSaveTimer = null;

function clampCamDist(dist) {
    return Math.max(MIN_CAM_DIST, Math.min(MAX_CAM_DIST, dist));
}

function getDefaultCamDist() {
    return window.innerWidth <= 1023 ? 8.4 : 7.4;
}

function getPreferredCamDist() {
    return typeof savedCamDist === 'number' && Number.isFinite(savedCamDist)
        ? clampCamDist(savedCamDist)
        : getDefaultCamDist();
}

function rememberCamDist(dist, immediate = false) {
    savedCamDist = Number(clampCamDist(dist).toFixed(3));
    try {
        localStorage.setItem(CAM_DIST_STORAGE_KEY, String(savedCamDist));
    } catch (e) { /* ignore */ }
    if (immediate) {
        clearTimeout(wheelSaveTimer);
        saveAppState('💾 已记住缩放');
    } else {
        clearTimeout(wheelSaveTimer);
        wheelSaveTimer = setTimeout(() => {
            saveAppState('💾 已记住缩放');
        }, 250);
    }
}

// iPad 多点触控指针状态
const activePointers = new Map();
let primaryPointerId = null;
let prevPointer = { x: 0, y: 0 };
let pointerDownPos = { x: 0, y: 0 };
let pinchStartDist = 0;
let pinchStartCamDist = 7.4;
let didPinch = false;

const raycaster = new THREE.Raycaster();
const mouseNDC = new THREE.Vector2();

function initThree() {
    const container = document.getElementById('canvas-container');
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(40, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 100);
    camDist = getPreferredCamDist();
    updateCameraPosition();

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.88);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.34);
    dirLight1.position.set(6, 10, 8);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x94a3b8, 0.24);
    dirLight2.position.set(-6, -8, -6);
    scene.add(dirLight2);

    cubeGroup = new THREE.Group();
    scene.add(cubeGroup);
    pivotGroup = new THREE.Group();
    cubeGroup.add(pivotGroup);

    buildCubies();
    buildGuideFrame();
    sync3DFromState();

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    // 阻止 iPadOS Safari 原生双指手势与双指 touchmove 劫持缩放，保证双指稳定缩放 3D 魔方
    dom.addEventListener('touchmove', e => {
        if (e.touches && e.touches.length >= 2) e.preventDefault();
    }, { passive: false });
    dom.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
    dom.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
    window.addEventListener('resize', onResize);

    // 监听容器尺寸变化（iPad 横竖屏旋转时立即重绘）
    if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => onResize());
        ro.observe(container);
    }

    animate();
}

function createRoundedRectShape(size, radius) {
    const shape = new THREE.Shape();
    const h = size / 2;
    shape.moveTo(-h + radius, -h);
    shape.lineTo(h - radius, -h);
    shape.quadraticCurveTo(h, -h, h, -h + radius);
    shape.lineTo(h, h - radius);
    shape.quadraticCurveTo(h, h, h - radius, h);
    shape.lineTo(-h + radius, h);
    shape.quadraticCurveTo(-h, h, -h, h - radius);
    shape.lineTo(-h, -h + radius);
    shape.quadraticCurveTo(-h, -h, -h + radius, -h);
    return shape;
}

function buildGuideFrame() {
    // 发光边框，用于提示小朋友「这一步要转哪一面」
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(3.08, 3.08, 1.04));
    const mat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.92
    });
    guideFrameMesh = new THREE.LineSegments(geo, mat);
    guideFrameMesh.visible = false;
    cubeGroup.add(guideFrameMesh);
}

function updateGuideFrameForFace(face) {
    if (!guideFrameMesh) return;
    if (!face) {
        guideFrameMesh.visible = false;
        return;
    }
    guideFrameMesh.visible = true;
    guideFrameMesh.position.set(0, 0, 0);
    guideFrameMesh.rotation.set(0, 0, 0);

    if (face === 'F') {
        guideFrameMesh.position.set(0, 0, 1);
    } else if (face === 'B') {
        guideFrameMesh.position.set(0, 0, -1);
    } else if (face === 'U') {
        guideFrameMesh.position.set(0, 1, 0);
        guideFrameMesh.rotation.set(Math.PI / 2, 0, 0);
    } else if (face === 'D') {
        guideFrameMesh.position.set(0, -1, 0);
        guideFrameMesh.rotation.set(Math.PI / 2, 0, 0);
    } else if (face === 'R') {
        guideFrameMesh.position.set(1, 0, 0);
        guideFrameMesh.rotation.set(0, Math.PI / 2, 0);
    } else if (face === 'L') {
        guideFrameMesh.position.set(-1, 0, 0);
        guideFrameMesh.rotation.set(0, Math.PI / 2, 0);
    }
}

function buildCubies() {
    const bodyGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.38,
        metalness: 0.18
    });

    const stickerShape = createRoundedRectShape(0.84, 0.13);
    const stickerGeo = new THREE.ShapeGeometry(stickerShape);
    const centerDotGeo = new THREE.RingGeometry(0.11, 0.145, 24);
    const centerDotMat = new THREE.MeshBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
    });

    for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                if (x === 0 && y === 0 && z === 0) continue;

                const cubie = new THREE.Group();
                cubie.position.set(x, y, z);
                cubie.userData = { x, y, z };
                cubie.add(new THREE.Mesh(bodyGeo, bodyMat));

                const offset = 0.482;
                const faces = [
                    { cond: y === 1, face: 'U', pos: [0, offset, 0], rot: [-Math.PI / 2, 0, 0] },
                    { cond: y === -1, face: 'D', pos: [0, -offset, 0], rot: [Math.PI / 2, 0, 0] },
                    { cond: z === 1, face: 'F', pos: [0, 0, offset], rot: [0, 0, 0] },
                    { cond: z === -1, face: 'B', pos: [0, 0, -offset], rot: [0, Math.PI, 0] },
                    { cond: x === -1, face: 'L', pos: [-offset, 0, 0], rot: [0, -Math.PI / 2, 0] },
                    { cond: x === 1, face: 'R', pos: [offset, 0, 0], rot: [0, Math.PI / 2, 0] }
                ];

                for (const f of faces) {
                    if (!f.cond) continue;
                    const sMat = new THREE.MeshStandardMaterial({
                        color: 0xffffff,
                        roughness: 0.26,
                        metalness: 0.04
                    });
                    const sMesh = new THREE.Mesh(stickerGeo, sMat);
                    sMesh.position.set(...f.pos);
                    sMesh.rotation.set(...f.rot);

                    const idx = coordToFaceIndex(f.face, x, y, z);
                    sMesh.userData = { face: f.face, index: idx };

                    if (idx === 4) {
                        const ring = new THREE.Mesh(centerDotGeo, centerDotMat);
                        ring.position.z = 0.004;
                        sMesh.add(ring);
                    }

                    cubie.add(sMesh);
                    stickerMeshes.push(sMesh);
                }

                cubeGroup.add(cubie);
                cubies.push(cubie);
            }
        }
    }
}

function coordToFaceIndex(face, x, y, z) {
    if (face === 'U') return (z + 1) * 3 + (x + 1);
    if (face === 'D') return (1 - z) * 3 + (x + 1);
    if (face === 'F') return (1 - y) * 3 + (x + 1);
    if (face === 'B') return (1 - y) * 3 + (1 - x);
    if (face === 'L') return (1 - y) * 3 + (z + 1);
    if (face === 'R') return (1 - y) * 3 + (1 - z);
    return 0;
}

function sync3DFromState() {
    for (const sMesh of stickerMeshes) {
        const { face, index } = sMesh.userData;
        const colorKey = cubeState[face][index];
        sMesh.material.color.setHex(getColorInfo(colorKey).int);
    }
    updateHeaderSummary();
}

function animateMove3D(move, duration, onComplete) {
    if (isAnimating) return;
    isAnimating = true;

    const face = move[0];
    const mod = move.slice(1);
    let axis = new THREE.Vector3(0, 1, 0);
    let angle = -Math.PI / 2;
    let layerFilter = () => false;

    if (face === 'U') { axis.set(0, 1, 0); angle = -Math.PI / 2; layerFilter = c => Math.round(c.position.y) === 1; }
    else if (face === 'D') { axis.set(0, 1, 0); angle = Math.PI / 2; layerFilter = c => Math.round(c.position.y) === -1; }
    else if (face === 'F') { axis.set(0, 0, 1); angle = -Math.PI / 2; layerFilter = c => Math.round(c.position.z) === 1; }
    else if (face === 'B') { axis.set(0, 0, 1); angle = Math.PI / 2; layerFilter = c => Math.round(c.position.z) === -1; }
    else if (face === 'R') { axis.set(1, 0, 0); angle = -Math.PI / 2; layerFilter = c => Math.round(c.position.x) === 1; }
    else if (face === 'L') { axis.set(1, 0, 0); angle = Math.PI / 2; layerFilter = c => Math.round(c.position.x) === -1; }

    if (mod === "'") angle = -angle;
    else if (mod === '2') angle = angle * 2;

    const layerCubies = cubies.filter(layerFilter);
    for (const c of layerCubies) pivotGroup.attach(c);

    updateGuideFrameForFace(face);
    showActionBanner(move);
    playSound('turn');

    const startTime = performance.now();
    function tick(now) {
        const t = Math.min((now - startTime) / Math.max(duration, 80), 1);
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        pivotGroup.quaternion.setFromAxisAngle(axis, angle * ease);

        if (t < 1) {
            requestAnimationFrame(tick);
        } else {
            pivotGroup.quaternion.identity();
            for (const c of layerCubies) {
                cubeGroup.attach(c);
                c.position.set(c.userData.x, c.userData.y, c.userData.z);
                c.rotation.set(0, 0, 0);
            }
            applySingleMoveToState(cubeState, move);
            sync3DFromState();
            render2DNet();
            isAnimating = false;
            if (onComplete) onComplete();
        }
    }
    requestAnimationFrame(tick);
}

function showActionBanner(move) {
    const banner = document.getElementById('action-banner');
    if (!banner) return;
    const info = getMoveInfo(move);
    document.getElementById('action-banner-code').textContent = `${info.move} ${info.arrow}`;
    document.getElementById('action-banner-desc').textContent = `${info.kidFace}(${info.color.name}) ${info.kidAction}`;
    banner.classList.add('visible');
    clearTimeout(banner._t);
    banner._t = setTimeout(() => banner.classList.remove('visible'), 1300);
}

function updateCameraPosition() {
    const r = camDist;
    const y = r * Math.sin(currentCamRot.x);
    const h = r * Math.cos(currentCamRot.x);
    const x = h * Math.sin(currentCamRot.y);
    const z = h * Math.cos(currentCamRot.y);
    const verticalOffset = window.innerWidth <= 1023 ? -0.32 : -0.15;
    camera.position.set(x, y + verticalOffset, z);
    camera.lookAt(0, verticalOffset, 0);
}

function animate() {
    requestAnimationFrame(animate);
    currentCamRot.x += (targetCamRot.x - currentCamRot.x) * 0.14;
    currentCamRot.y += (targetCamRot.y - currentCamRot.y) * 0.14;

    if (guideFrameMesh && guideFrameMesh.visible) {
        const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.006);
        guideFrameMesh.material.opacity = pulse;
    }

    updateCameraPosition();
    renderer.render(scene, camera);
}

function resetCameraView(type) {
    const views = {
        iso: { x: 0.58, y: 0.68 },
        'iso-left': { x: 0.58, y: -0.68 },
        'iso-right': { x: 0.58, y: 2.28 },
        'iso-back': { x: 0.58, y: -2.28 },
        U: { x: 1.54, y: 0 },
        F: { x: 0, y: 0 },
        R: { x: 0, y: Math.PI / 2 },
        B: { x: 0, y: Math.PI },
        L: { x: 0, y: -Math.PI / 2 },
        D: { x: -1.54, y: 0 }
    };
    targetCamRot = { ...(views[type] || views.iso) };
    camDist = getPreferredCamDist();

    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === type);
    });
}

function getTwoPointerDistance() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

function onPointerDown(e) {
    if (e.target !== renderer.domElement) return;
    e.preventDefault();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
        primaryPointerId = e.pointerId;
        prevPointer = { x: e.clientX, y: e.clientY };
        pointerDownPos = { x: e.clientX, y: e.clientY };
        didPinch = false;
    } else if (activePointers.size === 2) {
        didPinch = true;
        pinchStartDist = getTwoPointerDistance();
        pinchStartCamDist = camDist;
    }
}

function onPointerMove(e) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
        const curDist = getTwoPointerDistance();
        if (pinchStartDist > 10 && curDist > 10) {
            const ratio = pinchStartDist / curDist;
            camDist = clampCamDist(pinchStartCamDist * ratio);
            rememberCamDist(camDist, false);
        }
        return;
    }

    if (activePointers.size === 1 && e.pointerId === primaryPointerId && !didPinch) {
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        prevPointer = { x: e.clientX, y: e.clientY };
        targetCamRot.y -= dx * 0.0085;
        targetCamRot.x = Math.max(-1.48, Math.min(1.48, targetCamRot.x + dy * 0.0085));
    }
}

function onPointerUp(e) {
    if (!activePointers.has(e.pointerId)) return;
    const wasPinching = activePointers.size >= 2 || didPinch;
    activePointers.delete(e.pointerId);

    if (wasPinching && activePointers.size < 2) {
        rememberCamDist(camDist, true);
    }

    if (e.pointerId === primaryPointerId && !didPinch) {
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        // iPad 手指点击容差 11px
        if (dist < 11 && isEditMode && e.type === 'pointerup') {
            const rect = renderer.domElement.getBoundingClientRect();
            mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(mouseNDC, camera);
            const hits = raycaster.intersectObjects(stickerMeshes);
            if (hits.length > 0) {
                const { face, index } = hits[0].object.userData;
                paintSticker(face, index);
            }
        }
    }

    if (activePointers.size === 0) {
        primaryPointerId = null;
        didPinch = false;
    } else if (activePointers.size === 1) {
        const [remainId, remainPos] = activePointers.entries().next().value;
        primaryPointerId = remainId;
        prevPointer = { ...remainPos };
    }
}

function onWheel(e) {
    e.preventDefault();
    camDist = clampCamDist(camDist + e.deltaY * 0.005);
    rememberCamDist(camDist, false);
}

function onResize() {
    const container = document.getElementById('canvas-container');
    if (!container || !renderer) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
}

/* ==========================================================================
   7. UI 渲染：顶部摘要、调色板、主题条、2D展开图、中心基准色、手动旋转
   ========================================================================== */
function updateHeaderSummary() {
    const themeLabel = (COLOR_THEMES[activeThemeId] && COLOR_THEMES[activeThemeId].label) || '🌈 自定义配色';
    const sub = document.getElementById('header-subtitle');
    if (sub) {
        const summary = FACE_ORDER.map(f => {
            const shortFace = { U: '顶', F: '前', R: '右', L: '左', B: '后', D: '底' }[f];
            return `${shortFace}${getColorInfo(cubeState[f][4]).name.slice(0, 2)}`;
        }).join(' / ');
        sub.textContent = `${themeLabel} · ${summary}`;
    }

    // 同步左上角小图标四格颜色
    const logoColors = [cubeState.U[4], cubeState.D[4], cubeState.R[4], cubeState.F[4]];
    logoColors.forEach((ck, i) => {
        const el = document.getElementById(`logo-c${i}`);
        if (el) el.style.background = getColorInfo(ck).hex;
    });
}

function getColorCounts() {
    const counts = {};
    paletteKeys.forEach(k => { counts[k] = 0; });
    FACE_ORDER.forEach(f => {
        cubeState[f].forEach(c => {
            counts[c] = (counts[c] || 0) + 1;
        });
    });
    return counts;
}

function getActiveCenterColorSet() {
    return new Set(FACE_ORDER.map(f => cubeState[f][4]));
}

function getDuplicateCenterColors() {
    const map = {};
    FACE_ORDER.forEach(f => {
        const c = cubeState[f][4];
        map[c] = (map[c] || 0) + 1;
    });
    return new Set(Object.keys(map).filter(c => map[c] > 1));
}

function renderThemeStrip() {
    const strip = document.getElementById('theme-strip');
    if (!strip) return;
    strip.innerHTML = '';
    Object.values(COLOR_THEMES).forEach(theme => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `theme-pill ${activeThemeId === theme.id ? 'active' : ''}`;
        btn.textContent = theme.label;
        btn.onclick = () => applyColorTheme(theme.id);
        strip.appendChild(btn);
    });
}

function renderPalette() {
    const container = document.getElementById('palette-container');
    if (!container) return;
    container.innerHTML = '';

    const counts = getColorCounts();
    const activeCenters = getActiveCenterColorSet();

    paletteKeys.forEach(k => {
        const c = getColorInfo(k);
        const cnt = counts[k] || 0;
        const isCenterColor = activeCenters.has(k);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `palette-btn ${selectedColor === k ? 'active' : ''}`;
        btn.style.backgroundColor = c.hex;
        btn.style.color = c.text;
        btn.title = `选择 ${c.name}（当前 ${cnt} 块）`;

        const countText = isCenterColor ? (cnt === 9 ? '9 ✓' : `${cnt}/9`) : (cnt > 0 ? `${cnt}块` : '扩展');
        btn.innerHTML = `<span class="palette-btn-name">${escapeHtml(c.name)}</span><span class="palette-btn-count">${countText}</span>`;

        btn.onclick = () => {
            selectedColor = k;
            playSound('paint');
            renderPalette();
            if (!isEditMode) toggleEditMode(true);
            saveAppState();
            updateKidCoachBar();
        };
        container.appendChild(btn);
    });

    // 调色板末尾添加「+ 更多色」快捷入口
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'palette-btn palette-btn-add';
    addBtn.title = '扩展更多颜色或自定义颜色';
    addBtn.innerHTML = '<span style="font-size:18px;line-height:1;">＋</span><span class="palette-btn-name">更多色</span>';
    addBtn.onclick = () => openColorStudio();
    container.appendChild(addBtn);
}

function toggleEditMode(forceState) {
    isEditMode = typeof forceState === 'boolean' ? forceState : !isEditMode;
    const dot = document.getElementById('mode-dot');
    const text = document.getElementById('mode-text');
    const btn = document.getElementById('btn-mode-toggle');
    if (dot) dot.className = `mode-dot ${isEditMode ? 'mode-edit' : 'mode-view'}`;
    if (text) text.textContent = isEditMode ? '涂色模式' : '观察模式';
    if (btn) btn.classList.toggle('is-edit', isEditMode);
    updateKidCoachBar();
}

function paintSticker(face, index) {
    cubeState[face][index] = selectedColor;
    moveHistory = [];
    clearSolutionUI(false);
    clearErrorHighlights(false);
    playSound('paint');
    sync3DFromState();
    render2DNet();
    renderPalette();
    if (index === 4) {
        renderCenterControls();
        showToast(`已将 ${FACE_LABELS[face]} 中心基准色设为「${getColorInfo(selectedColor).name}」（已自动保存）`);
    }
    saveAppState();
    updateKidCoachBar();
}

function setFaceCenterColor(face, colorKey) {
    cubeState[face][4] = colorKey;
    moveHistory = [];
    clearSolutionUI(false);
    clearErrorHighlights(false);
    sync3DFromState();
    render2DNet();
    renderPalette();
    renderCenterControls();
    saveAppState();
    updateKidCoachBar();
    showToast(`已将 ${FACE_LABELS[face]} 中心色设为「${getColorInfo(colorKey).name}」（已自动保存）`);
}

function cycleFaceCenterColor(face) {
    const cur = cubeState[face][4];
    const idx = paletteKeys.indexOf(cur);
    const nextIdx = (idx + 1) % paletteKeys.length;
    setFaceCenterColor(face, paletteKeys[nextIdx]);
}

function renderCenterControls() {
    const dupColors = getDuplicateCenterColors();
    const hasDup = dupColors.size > 0;

    const badge = document.getElementById('center-unique-badge');
    if (badge) {
        if (hasDup) {
            badge.textContent = '⚠ 中心色重复';
            badge.className = 'status-badge status-err';
        } else {
            badge.textContent = '✓ 6 色唯一';
            badge.className = 'status-badge status-ok';
        }
    }

    const grid = document.getElementById('center-selectors-grid');
    if (grid) {
        grid.innerHTML = '';
        FACE_ORDER.forEach(f => {
            const cKey = cubeState[f][4];
            const cInfo = getColorInfo(cKey);
            const isDup = dupColors.has(cKey);

            const row = document.createElement('div');
            row.className = `center-row ${isDup ? 'is-dup' : ''}`;

            const left = document.createElement('button');
            left.type = 'button';
            left.className = 'center-face-btn';
            left.title = `点击循环切换 ${FACE_LABELS[f]} 中心色`;
            left.onclick = () => cycleFaceCenterColor(f);
            left.innerHTML = `<span class="center-swatch" style="background:${cInfo.hex}"></span><span>${FACE_LABELS[f]}</span>`;

            const sel = document.createElement('select');
            sel.className = 'center-select';
            sel.setAttribute('aria-label', `${FACE_LABELS[f]}中心色`);
            paletteKeys.forEach(k => {
                const info = getColorInfo(k);
                const opt = document.createElement('option');
                opt.value = k;
                opt.textContent = info.name;
                if (k === cKey) opt.selected = true;
                sel.appendChild(opt);
            });
            sel.onchange = e => setFaceCenterColor(f, e.target.value);

            row.appendChild(left);
            row.appendChild(sel);
            grid.appendChild(row);
        });
    }

    const ref = document.getElementById('floating-center-ref');
    if (ref) {
        ref.innerHTML = '';
        ['U', 'D', 'F', 'B', 'L', 'R'].forEach(f => {
            const cInfo = getColorInfo(cubeState[f][4]);
            const shortFace = { U: '顶', D: '底', F: '前', B: '后', L: '左', R: '右' }[f];
            const item = document.createElement('span');
            item.className = 'floating-center-item';
            item.innerHTML = `<i class="floating-swatch" style="background:${cInfo.hex}"></i><span>${shortFace}(${f}): ${escapeHtml(cInfo.name)}</span>`;
            ref.appendChild(item);
        });
    }
    updateHeaderSummary();
}

function updateColorValidation() {
    const counts = getColorCounts();
    const centerSet = getActiveCenterColorSet();
    const dupCenters = getDuplicateCenterColors();

    // 检查是否有不属于 6 个中心色的贴纸
    const extraUsedKeys = Object.keys(counts).filter(k => counts[k] > 0 && !centerSet.has(k));
    const allCenterNine = dupCenters.size === 0 &&
        extraUsedKeys.length === 0 &&
        Array.from(centerSet).every(k => counts[k] === 9);

    const badge = document.getElementById('validation-badge');
    if (badge) {
        if (dupCenters.size > 0) {
            badge.textContent = '⚠ 6 个面中心色不能重复';
            badge.className = 'status-badge status-err';
        } else if (extraUsedKeys.length > 0) {
            const extraNames = extraUsedKeys.map(k => getColorInfo(k).name).join('、');
            badge.textContent = `⚠ 「${extraNames}」不是中心色`;
            badge.className = 'status-badge status-warn';
        } else if (allCenterNine) {
            badge.textContent = '✓ 6 色各 9 块，可以复原啦！';
            badge.className = 'status-badge status-ok';
        } else {
            badge.textContent = '⚠ 每种颜色都需要正好 9 块';
            badge.className = 'status-badge status-warn';
        }
    }

    const stats = document.getElementById('color-stats');
    if (stats) {
        stats.innerHTML = '';
        const keysToShow = [...new Set([...FACE_ORDER.map(f => cubeState[f][4]), ...extraUsedKeys])];
        keysToShow.forEach(k => {
            const info = getColorInfo(k);
            const cnt = counts[k] || 0;
            const isCenter = centerSet.has(k);
            const el = document.createElement('div');
            let cls = 'stat-pill';
            if (!isCenter && cnt > 0) cls += ' stat-extra';
            else if (isCenter && cnt !== 9) cls += ' stat-warn';
            el.className = cls;
            el.title = `${info.name}：当前 ${cnt} 块`;
            el.innerHTML = `<i class="stat-dot" style="background:${info.hex}"></i><span>${cnt}</span>`;
            stats.appendChild(el);
        });
    }

    return allCenterNine;
}

function render2DNet() {
    const container = document.getElementById('net-2d');
    if (!container) return;
    container.innerHTML = '';

    const layout = [
        null, 'U', null, null,
        'L', 'F', 'R', 'B',
        null, 'D', null, null
    ];
    const dupCenters = getDuplicateCenterColors();

    layout.forEach(face => {
        if (!face) {
            container.appendChild(document.createElement('div'));
            return;
        }
        const faceBox = document.createElement('div');
        faceBox.className = `net-face-box ${focusedFace === face ? 'focused' : ''}`;

        for (let i = 0; i < 9; i++) {
            const colorKey = cubeState[face][i];
            const cInfo = getColorInfo(colorKey);
            const isCenter = i === 4;
            const isDupCenter = isCenter && dupCenters.has(colorKey);
            const isErr = errorStickerKeys.has(`${face}:${i}`);

            const cell = document.createElement('div');
            cell.className = `net-sticker ${isCenter ? 'center-fixed' : ''} ${isDupCenter ? 'center-dup' : ''} ${isErr ? 'error-highlight' : ''}`;
            cell.style.backgroundColor = cInfo.hex;
            cell.style.color = cInfo.text;
            if (isCenter) cell.textContent = face;
            cell.title = isCenter
                ? `${FACE_LABELS[face]} 中心基准格 (${cInfo.name}) - 点击可修改`
                : `${face} 面 [${i + 1}] (${cInfo.name})`;
            cell.onclick = () => paintSticker(face, i);
            faceBox.appendChild(cell);
        }
        container.appendChild(faceBox);
    });

    updateColorValidation();
    renderPalette();
}

function focusFaceForPainting(face) {
    focusedFace = focusedFace === face ? null : face;
    document.querySelectorAll('.face-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.face === focusedFace);
    });

    const hint = document.getElementById('face-paint-hint');
    if (focusedFace) {
        resetCameraView(focusedFace);
        if (!isEditMode) toggleEditMode(true);
        const cName = getColorInfo(cubeState[focusedFace][4]).name;
        const holdTip = {
            U: `看着手里魔方的【最上面（中心是 ${cName}）】，把这 9 格涂好吧！`,
            F: `看着手里魔方的【正前面（中心是 ${cName}）】，把这 9 格涂好吧！`,
            R: `把魔方往左转一下看【最右边（中心是 ${cName}）】，把这 9 格涂好吧！`,
            L: `把魔方往右转一下看【最左边（中心是 ${cName}）】，把这 9 格涂好吧！`,
            B: `把魔方转到背后看【最背后（中心是 ${cName}）】，把这 9 格涂好吧！`,
            D: `把魔方翻起来看【最下面（中心是 ${cName}）】，把这 9 格涂好吧！`
        }[focusedFace];
        if (hint) {
            hint.textContent = '🧭 ' + holdTip;
            hint.classList.remove('hidden');
        }
        speakText(holdTip);
    } else {
        resetCameraView('iso');
        if (hint) hint.classList.add('hidden');
    }

    render2DNet();
}

function renderManualButtons() {
    const moves = ["U", "U'", "D", "D'", "F", "F'", "B", "B'", "L", "L'", "R", "R'"];
    const grid = document.getElementById('manual-moves-grid');
    if (!grid) return;
    grid.innerHTML = '';
    moves.forEach(m => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'manual-btn';
        btn.innerHTML = `<span>${m}</span><small>${getMoveArrow(m)}</small>`;
        btn.title = getMoveInfo(m).standardDesc;
        btn.onclick = () => {
            if (isAnimating) return;
            stopPlay();
            const speed = parseInt(document.getElementById('speed-slider').value, 10);
            animateMove3D(m, Math.min(speed, 320), () => {
                moveHistory = [];
                clearSolutionUI(false);
                updateGuideFrameForFace(null);
                updateKidCoachBar();
                saveAppState();
            });
        };
        grid.appendChild(btn);
    });
}

function renderSnapshotBar() {
    const box = document.getElementById('snapshot-box');
    const list = document.getElementById('snapshot-list');
    const restoreBtn = document.getElementById('btn-restore-presolve');

    if (restoreBtn) {
        restoreBtn.disabled = !preSolveSnapshot;
        if (preSolveSnapshot) {
            restoreBtn.title = `恢复 ${formatTimeShort(preSolveSnapshot.savedAt)} 复原前自动保存的魔方配色`;
        }
    }

    if (!box || !list) return;
    if (savedSnapshots.length === 0) {
        box.classList.add('hidden');
        return;
    }

    box.classList.remove('hidden');
    list.innerHTML = '';
    savedSnapshots.forEach((snap, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'snapshot-chip';
        const dotsHtml = (snap.centerHexes || []).slice(0, 6).map(h => `<i style="background:${h}"></i>`).join('');
        chip.innerHTML = `<span class="snapshot-dots">${dotsHtml}</span><span>${escapeHtml(snap.label)} ${formatTimeShort(snap.savedAt)}</span>`;
        chip.onclick = () => restoreSnapshot(snap, idx);
        list.appendChild(chip);
    });
}

function restoreSnapshot(snap) {
    if (!snap || !snap.cubeState) return;
    stopPlay();
    if (snap.colorCatalog) {
        const rebuilt = {};
        Object.keys(snap.colorCatalog).forEach(k => {
            const c = snap.colorCatalog[k];
            rebuilt[k] = makeColorEntry(k, c.hex, c.name);
        });
        colorCatalog = rebuilt;
    }
    if (Array.isArray(snap.paletteKeys) && snap.paletteKeys.length >= 6) {
        paletteKeys = [...snap.paletteKeys];
    }
    if (snap.activeThemeId) activeThemeId = snap.activeThemeId;
    cubeState = cloneState(snap.cubeState);
    moveHistory = [];
    clearSolutionUI(false);
    clearErrorHighlights(false);
    updateGuideFrameForFace(null);

    sync3DFromState();
    renderThemeStrip();
    renderPalette();
    renderCenterControls();
    render2DNet();
    saveAppState('💾 已恢复配色');
    updateKidCoachBar();
    showToast(`💾 已恢复「${snap.label}」时的魔方颜色！`);
}

function restorePreSolveSnapshot() {
    if (!preSolveSnapshot) {
        showToast('还没有复原前保存的配色记录哦');
        return;
    }
    restoreSnapshot(preSolveSnapshot);
}

function saveManualSnapshot() {
    recordColorSnapshot('手动存档', false);
    showToast('💾 已保存当前魔方配色记录！');
}

/* ==========================================================================
   8. 颜色扩展工坊（主题切换 / 改色 / 扩展色库 / 自定义新增颜色）
   ========================================================================== */
function applyColorTheme(themeId) {
    const theme = COLOR_THEMES[themeId];
    if (!theme) return;
    activeThemeId = themeId;
    BASE_COLOR_KEYS.forEach(k => {
        colorCatalog[k] = makeColorEntry(k, theme.colors[k].hex, theme.colors[k].name);
    });
    sync3DFromState();
    renderThemeStrip();
    renderPalette();
    renderCenterControls();
    render2DNet();
    renderSolutionUI();
    renderStudioContents();
    saveAppState('💾 已存主题');
    showToast(`🌈 已切换到「${theme.label}」主题（已自动保存）`);
}

function openColorStudio() {
    studioEditingKey = selectedColor;
    renderStudioContents();
    document.getElementById('color-studio-modal').classList.remove('hidden');
}

function closeColorStudio() {
    document.getElementById('color-studio-modal').classList.add('hidden');
}

function renderStudioContents() {
    const themesGrid = document.getElementById('studio-themes-grid');
    if (themesGrid) {
        themesGrid.innerHTML = '';
        Object.values(COLOR_THEMES).forEach(theme => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = `studio-theme-card ${activeThemeId === theme.id ? 'active' : ''}`;
            const swatches = BASE_COLOR_KEYS.map(k => `<i style="background:${theme.colors[k].hex}"></i>`).join('');
            card.innerHTML = `<span class="studio-theme-name">${theme.label}</span><span class="studio-theme-swatches">${swatches}</span>`;
            card.onclick = () => applyColorTheme(theme.id);
            themesGrid.appendChild(card);
        });
    }

    const activeWrap = document.getElementById('studio-active-colors');
    if (activeWrap) {
        activeWrap.innerHTML = '';
        paletteKeys.forEach(k => {
            const info = getColorInfo(k);
            const isBase = BASE_COLOR_KEYS.includes(k);
            const chip = document.createElement('div');
            chip.className = `studio-active-chip ${studioEditingKey === k ? 'editing' : ''}`;
            chip.style.cursor = 'pointer';
            chip.onclick = () => selectStudioEditColor(k);

            const sw = document.createElement('span');
            sw.className = 'studio-chip-swatch';
            sw.style.background = info.hex;

            const nameSpan = document.createElement('span');
            nameSpan.textContent = info.name;

            chip.appendChild(sw);
            chip.appendChild(nameSpan);

            if (!isBase) {
                const rm = document.createElement('button');
                rm.type = 'button';
                rm.className = 'studio-chip-remove';
                rm.textContent = '✕';
                rm.title = `从调色板移除「${info.name}」`;
                rm.onclick = e => {
                    e.stopPropagation();
                    removeExtendedColor(k);
                };
                chip.appendChild(rm);
            }
            activeWrap.appendChild(chip);
        });
    }

    updateStudioEditBox();

    const libGrid = document.getElementById('studio-library-grid');
    if (libGrid) {
        libGrid.innerHTML = '';
        EXTENDED_COLOR_LIBRARY.forEach(item => {
            const exists = paletteKeys.includes(item.id) ||
                paletteKeys.some(k => getColorInfo(k).hex.toUpperCase() === item.hex.toUpperCase());
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `lib-swatch-btn ${exists ? 'in-palette' : ''}`;
            btn.innerHTML = `<span class="lib-swatch-dot" style="background:${item.hex}"></span><span>${escapeHtml(item.name)}${exists ? ' ✓' : ''}</span>`;
            btn.onclick = () => addLibraryColorToPalette(item);
            libGrid.appendChild(btn);
        });
    }
}

function selectStudioEditColor(key) {
    studioEditingKey = key;
    renderStudioContents();
}

function updateStudioEditBox() {
    const box = document.getElementById('studio-edit-box');
    const lbl = document.getElementById('studio-editing-label');
    const picker = document.getElementById('studio-edit-picker');
    const nameInput = document.getElementById('studio-edit-name');
    if (!box || !studioEditingKey || !colorCatalog[studioEditingKey]) {
        if (box) box.classList.add('hidden');
        return;
    }
    const info = getColorInfo(studioEditingKey);
    box.classList.remove('hidden');
    lbl.textContent = `正在修改「${info.name}」：`;
    picker.value = info.hex;
    nameInput.value = info.name;
}

function applyStudioColorEdit() {
    if (!studioEditingKey || !colorCatalog[studioEditingKey]) return;
    const hex = document.getElementById('studio-edit-picker').value;
    const name = document.getElementById('studio-edit-name').value.trim() || colorCatalog[studioEditingKey].name;
    colorCatalog[studioEditingKey] = makeColorEntry(studioEditingKey, hex, name);
    activeThemeId = 'custom';
    sync3DFromState();
    renderThemeStrip();
    renderPalette();
    renderCenterControls();
    render2DNet();
    renderSolutionUI();
    renderStudioContents();
    saveAppState('💾 已存新色');
    showToast(`🎨 已将颜色更新为「${name}」（已自动保存）`);
}

function addLibraryColorToPalette(item) {
    if (paletteKeys.includes(item.id)) {
        selectedColor = item.id;
        renderPalette();
        showToast(`调色板里已经有「${item.name}」啦，已为你选中！`);
        return;
    }
    colorCatalog[item.id] = makeColorEntry(item.id, item.hex, item.name);
    paletteKeys.push(item.id);
    selectedColor = item.id;
    activeThemeId = 'custom';
    renderThemeStrip();
    renderPalette();
    renderCenterControls();
    renderStudioContents();
    saveAppState('💾 已存扩展色');
    playSound('paint');
    showToast(`🌈 已将「${item.name}」加入调色板！`);
}

function addCustomColorToPalette() {
    const hex = document.getElementById('custom-new-hex').value;
    const nameInput = document.getElementById('custom-new-name');
    const name = (nameInput.value || '').trim() || `自定义${paletteKeys.length + 1}`;
    const key = 'CUSTOM_' + Date.now().toString(36).toUpperCase();
    colorCatalog[key] = makeColorEntry(key, hex, name);
    paletteKeys.push(key);
    selectedColor = key;
    activeThemeId = 'custom';
    nameInput.value = '';
    renderThemeStrip();
    renderPalette();
    renderCenterControls();
    renderStudioContents();
    saveAppState('💾 已存自定义色');
    playSound('paint');
    showToast(`✨ 已创建专属颜色「${name}」并加入调色板！`);
}

function removeExtendedColor(key) {
    if (BASE_COLOR_KEYS.includes(key)) return;
    // 检查魔方上是否正在使用该颜色
    const usedOnCube = FACE_ORDER.some(f => cubeState[f].includes(key));
    if (usedOnCube) {
        showToast(`⚠️ 魔方上还有「${getColorInfo(key).name}」方块，请先改涂其他颜色后再移除！`);
        return;
    }
    paletteKeys = paletteKeys.filter(k => k !== key);
    delete colorCatalog[key];
    if (selectedColor === key) selectedColor = paletteKeys[0] || 'W';
    if (studioEditingKey === key) studioEditingKey = selectedColor;
    renderPalette();
    renderCenterControls();
    renderStudioContents();
    saveAppState();
    showToast('已从调色板移除该扩展颜色');
}

function resetColorsToDefault() {
    const usedExtra = FACE_ORDER.some(f => cubeState[f].some(c => !BASE_COLOR_KEYS.includes(c)));
    if (usedExtra) {
        // 把魔方上的扩展色安全映射回对应面中心色或默认白
        FACE_ORDER.forEach(f => {
            cubeState[f] = cubeState[f].map(c => (BASE_COLOR_KEYS.includes(c) ? c : 'W'));
        });
    }
    activeThemeId = 'macaron';
    colorCatalog = buildDefaultColorCatalog('macaron');
    paletteKeys = [...BASE_COLOR_KEYS];
    selectedColor = 'W';
    studioEditingKey = 'W';
    sync3DFromState();
    renderThemeStrip();
    renderPalette();
    renderCenterControls();
    render2DNet();
    renderStudioContents();
    saveAppState('💾 已恢复默认');
    showToast('🌸 已恢复默认马卡龙粉彩配色！');
}

/* ==========================================================================
   9. 预设状态、打乱、诊断与 Kociemba 求解（复原时自动保存当前颜色）
   ========================================================================== */
function setWhiteReferenceFace() {
    const whiteKey = colorCatalog.W ? 'W' : paletteKeys[0];
    cubeState.U = Array(9).fill(whiteKey);
    moveHistory = [];
    clearSolutionUI(false);
    clearErrorHighlights(false);
    sync3DFromState();
    render2DNet();
    renderCenterControls();
    saveAppState();
    updateKidCoachBar();
    showToast(`已将顶面 (U) 一键设为全「${getColorInfo(whiteKey).name}」（已自动保存）`);
}

function loadPhotoPreset() {
    stopPlay();
    cubeState = createPhotoState();
    moveHistory = [];
    clearSolutionUI(false);
    clearErrorHighlights(false);
    updateGuideFrameForFace(null);
    sync3DFromState();
    render2DNet();
    renderCenterControls();
    saveAppState();
    updateKidCoachBar();
    showToast('已恢复初始示例魔方配色');
}

function resetToSolved() {
    stopPlay();
    // 先自动保存当前的颜色再重置，防止小朋友误点丢失！
    if (!isStateSolved(cubeState)) {
        recordColorSnapshot('重置前自动保存', true);
    }
    cubeState = createSolvedState();
    moveHistory = [];
    clearSolutionUI(false);
    clearErrorHighlights(false);
    updateGuideFrameForFace(null);
    sync3DFromState();
    render2DNet();
    renderCenterControls();
    saveAppState();
    updateKidCoachBar();
    showToast('✅ 已按当前 6 面中心色复原，刚才的配色已自动保存！');
}

function scrambleCube(steps = 10) {
    stopPlay();
    const faces = ['U', 'D', 'F', 'B', 'L', 'R'];
    const mods = ['', "'", '2'];
    cubeState = createSolvedState();
    moveHistory = [];
    let lastFace = '';
    for (let i = 0; i < steps; i++) {
        let f;
        do {
            f = faces[Math.floor(Math.random() * faces.length)];
        } while (f === lastFace);
        lastFace = f;
        const m = f + mods[Math.floor(Math.random() * mods.length)];
        moveHistory.push(m);
        applySingleMoveToState(cubeState, m);
    }
    clearSolutionUI(false);
    clearErrorHighlights(false);
    updateGuideFrameForFace(null);
    sync3DFromState();
    render2DNet();
    saveAppState();
    updateKidCoachBar();
    showToast(`🎲 已随机打乱 ${steps} 步，点击「✨ 一键计算复原步骤」试试看吧！`);
}

function isStateSolved(s) {
    return FACE_ORDER.every(f => s[f].every(c => c === s[f][4]));
}

function stateToCubejsString(state) {
    const centerToFace = {};
    ['U', 'R', 'F', 'D', 'L', 'B'].forEach(f => {
        centerToFace[state[f][4]] = f;
    });
    const order = ['U', 'R', 'F', 'D', 'L', 'B'];
    let str = '';
    for (const f of order) {
        for (let i = 0; i < 9; i++) {
            const mapped = centerToFace[state[f][i]];
            if (!mapped) return null;
            str += mapped;
        }
    }
    return str;
}

function clearErrorHighlights(shouldRender = true) {
    errorStickerKeys.clear();
    const panel = document.getElementById('diagnostic-panel');
    if (panel) panel.classList.add('hidden');
    if (shouldRender) render2DNet();
}

function showDiagnosticErrors(messages, badStickers = []) {
    errorStickerKeys = new Set(badStickers);
    const panel = document.getElementById('diagnostic-panel');
    const list = document.getElementById('diagnostic-list');
    if (panel && list) {
        list.innerHTML = messages.map(m => `<li>${m}</li>`).join('');
        panel.classList.remove('hidden');
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    render2DNet();
}

function diagnoseCubeState(state) {
    const errors = [];
    const badStickers = [];

    // 1. 中心色唯一性检查
    const centerColors = {};
    FACE_ORDER.forEach(f => {
        const c = state[f][4];
        if (centerColors[c]) {
            errors.push(`中心色重复了：<b>${FACE_LABELS[centerColors[c]]}</b> 和 <b>${FACE_LABELS[f]}</b> 都是「${escapeHtml(getColorInfo(c).name)}」，6 个面的中心颜色必须各不相同哦。`);
            badStickers.push(`${centerColors[c]}:4`, `${f}:4`);
        } else {
            centerColors[c] = f;
        }
    });
    if (errors.length > 0) return { errors, badStickers };

    // 2. 检查是否有不属于 6 个中心色的扩展颜色贴纸
    const activeCenters = new Set(Object.keys(centerColors));
    const strayKeys = new Set();
    FACE_ORDER.forEach(f => {
        state[f].forEach((c, idx) => {
            if (!activeCenters.has(c)) {
                strayKeys.add(c);
                badStickers.push(`${f}:${idx}`);
            }
        });
    });
    if (strayKeys.size > 0) {
        const names = Array.from(strayKeys).map(k => `「${escapeHtml(getColorInfo(k).name)}」`).join('、');
        errors.push(`标红的格子涂了 ${names}，但 6 个面的中心色里没有这个颜色。请改涂成 6 个中心色之一，或把对应面的中心色改成该颜色。`);
        return { errors, badStickers };
    }

    // 3. 检查 6 种中心颜色是否各 9 块
    const counts = {};
    activeCenters.forEach(k => { counts[k] = 0; });
    FACE_ORDER.forEach(f => {
        state[f].forEach(c => { counts[c] = (counts[c] || 0) + 1; });
    });
    const wrongCounts = Array.from(activeCenters).filter(k => counts[k] !== 9);
    if (wrongCounts.length > 0) {
        const details = wrongCounts.map(k => {
            const diff = counts[k] - 9;
            return `<b>${escapeHtml(getColorInfo(k).name)}</b> 有 ${counts[k]} 块（${diff > 0 ? '多了 ' + diff : '少了 ' + (-diff)} 块）`;
        });
        errors.push(`颜色数量还不对哦：${details.join('，')}。每种颜色应该正好 9 块！`);
        return { errors, badStickers };
    }

    // 4. 棱块与角块物理合法性检查
    const oppositePairs = [
        [state.U[4], state.D[4]],
        [state.F[4], state.B[4]],
        [state.L[4], state.R[4]]
    ];
    const hasOpposite = cols => oppositePairs.some(([a, b]) => cols.includes(a) && cols.includes(b));

    const edgeDefs = [
        { name: 'UF(顶-前棱)', p: [['U', 7], ['F', 1]] },
        { name: 'UR(顶-右棱)', p: [['U', 5], ['R', 1]] },
        { name: 'UB(顶-后棱)', p: [['U', 1], ['B', 1]] },
        { name: 'UL(顶-左棱)', p: [['U', 3], ['L', 1]] },
        { name: 'DF(底-前棱)', p: [['D', 1], ['F', 7]] },
        { name: 'DR(底-右棱)', p: [['D', 5], ['R', 7]] },
        { name: 'DB(底-后棱)', p: [['D', 7], ['B', 7]] },
        { name: 'DL(底-左棱)', p: [['D', 3], ['L', 7]] },
        { name: 'FR(前-右棱)', p: [['F', 5], ['R', 3]] },
        { name: 'FL(前-左棱)', p: [['F', 3], ['L', 5]] },
        { name: 'BR(后-右棱)', p: [['B', 3], ['R', 5]] },
        { name: 'BL(后-左棱)', p: [['B', 5], ['L', 3]] }
    ];
    const seenEdges = {};
    edgeDefs.forEach(e => {
        const cols = e.p.map(([f, i]) => state[f][i]);
        if (cols[0] === cols[1]) {
            errors.push(`<b>${e.name}</b> 两面涂成一样的「${escapeHtml(getColorInfo(cols[0]).name)}」了，请再看看魔方核对一下。`);
            e.p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
        } else if (hasOpposite(cols)) {
            errors.push(`<b>${e.name}</b> 出现了对面的颜色组合（${escapeHtml(getColorInfo(cols[0]).name)} + ${escapeHtml(getColorInfo(cols[1]).name)}）。`);
            e.p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
        } else {
            const key = [...cols].sort().join('+');
            if (seenEdges[key]) {
                errors.push(`棱块重复：<b>${e.name}</b> 和 <b>${seenEdges[key].name}</b> 都是 ${escapeHtml(getColorInfo(cols[0]).name)}+${escapeHtml(getColorInfo(cols[1]).name)}。`);
                e.p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
                seenEdges[key].p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
            } else {
                seenEdges[key] = e;
            }
        }
    });

    const cornerDefs = [
        { name: 'UFR(顶-前-右角)', p: [['U', 8], ['F', 2], ['R', 0]] },
        { name: 'UFL(顶-前-左角)', p: [['U', 6], ['F', 0], ['L', 2]] },
        { name: 'UBL(顶-后-左角)', p: [['U', 0], ['B', 2], ['L', 0]] },
        { name: 'UBR(顶-后-右角)', p: [['U', 2], ['B', 0], ['R', 2]] },
        { name: 'DFR(底-前-右角)', p: [['D', 2], ['F', 8], ['R', 6]] },
        { name: 'DFL(底-前-左角)', p: [['D', 0], ['F', 6], ['L', 8]] },
        { name: 'DBL(底-后-左角)', p: [['D', 6], ['B', 8], ['L', 6]] },
        { name: 'DBR(底-后-右角)', p: [['D', 8], ['B', 6], ['R', 8]] }
    ];
    const seenCorners = {};
    cornerDefs.forEach(c => {
        const cols = c.p.map(([f, i]) => state[f][i]);
        if (new Set(cols).size < 3) {
            errors.push(`<b>${c.name}</b> 有重复的颜色（${cols.map(x => escapeHtml(getColorInfo(x).name)).join(' / ')}）。`);
            c.p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
        } else if (hasOpposite(cols)) {
            errors.push(`<b>${c.name}</b> 含有不可能的对面颜色组合（${cols.map(x => escapeHtml(getColorInfo(x).name)).join(' / ')}）。`);
            c.p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
        } else {
            const key = [...cols].sort().join('+');
            if (seenCorners[key]) {
                errors.push(`角块重复：<b>${c.name}</b> 和 <b>${seenCorners[key].name}</b> 颜色完全一样。`);
                c.p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
                seenCorners[key].p.forEach(([f, i]) => badStickers.push(`${f}:${i}`));
            } else {
                seenCorners[key] = c;
            }
        }
    });

    return { errors, badStickers };
}

function verifyAndTrimSolution(startState, moves) {
    const sim = cloneState(startState);
    const trimmed = [];
    for (const m of moves) {
        applySingleMoveToState(sim, m);
        trimmed.push(m);
        if (isStateSolved(sim)) {
            return { moves: trimmed, solved: true };
        }
    }
    return { moves: trimmed, solved: isStateSolved(sim) };
}

function calculateSolution() {
    stopPlay();
    clearErrorHighlights(false);

    // 复原魔方时，第一时间自动保存当前魔方颜色与配色方案！
    recordColorSnapshot('复原前自动保存', true);

    if (isStateSolved(cubeState)) {
        showToast('🎉 魔方已经是复原好的啦！（已自动保存当前配色）');
        speakText('魔方已经是复原好的啦，太棒了');
        launchConfetti();
        playSound('win');
        return;
    }

    const preDiag = diagnoseCubeState(cubeState);
    if (preDiag.errors.length > 0) {
        showDiagnosticErrors(preDiag.errors, preDiag.badStickers);
        showToast('⚠️ 有几个方块颜色不对哦，已在面板标红提示（当前配色已自动保存）');
        speakText('有几个方块涂错了，我们一起检查一下标红的地方吧');
        return;
    }

    savedInitialState = cloneState(cubeState);
    // 清空历史记录，统一用真实 Kociemba 求解当前魔方状态，避免重复计算或冗余打乱导致中途提前复原
    moveHistory = [];

    if (typeof Cube === 'undefined' || typeof Cube.fromString !== 'function') {
        showToast('⚠️ 求解引擎加载失败，请刷新页面重试');
        return;
    }

    const solveBtn = document.getElementById('btn-solve');
    const origHtml = solveBtn ? solveBtn.innerHTML : '';
    if (solveBtn) {
        solveBtn.disabled = true;
        solveBtn.innerHTML = '<span>⏳</span><span>正在动脑筋算最简单步骤...</span>';
    }

    // 延迟一帧确保按钮加载提示立即绘制（尤其是 iPad Safari 首次初始化求解表）
    setTimeout(() => {
        try {
            if (!cubejsInitialized) {
                Cube.initSolver();
                cubejsInitialized = true;
            }
            const faceletStr = stateToCubejsString(cubeState);
            if (!faceletStr) {
                showToast('⚠️ 存在与中心色不匹配的贴纸，请检查！');
                return;
            }
            const cubeObj = Cube.fromString(faceletStr);
            const solStr = cubeObj.solve();
            if (!solStr || !solStr.trim()) {
                showToast('🎉 魔方已经复原啦！');
                return;
            }
            const rawMoves = solStr.trim().split(/\s+/);
            const verified = verifyAndTrimSolution(cubeState, rawMoves);
            solutionMoves = verified.moves;
            solutionIndex = 0;
            focusedFace = null;
            resetCameraView('iso');
            renderSolutionUI();
            saveAppState('💾 已存复原配色');
            showToast(`🎉 算好啦！共 ${solutionMoves.length} 步，已自动保存当前配色！`);
            announceCurrentStep(true);
        } catch (err) {
            console.error('求解失败:', err);
            const diag = diagnoseCubeState(cubeState);
            if (diag.errors.length > 0) {
                showDiagnosticErrors(diag.errors, diag.badStickers);
                showToast('⚠️ 检测到棱块或角块配色有误，请查看标红提示');
            } else {
                showDiagnosticErrors([
                    '<b>这个颜色组合在真实魔方上转不出来哦。</b> 可能是某个角块或棱块涂反了方向，或者某一面看反了上下左右。请对照手里的魔方再检查一下（你刚才的颜色已经自动保存好啦）。',
                    `<span>求解器详情：${escapeHtml(err && err.message ? err.message : String(err))}</span>`
                ], []);
                showToast('⚠️ 这个颜色组合暂时无法复原，请检查是否有涂反的方块');
                speakText('这个颜色组合好像有一点涂反了，请再对照魔方检查一下哦');
            }
        } finally {
            if (solveBtn) {
                solveBtn.disabled = false;
                solveBtn.innerHTML = origHtml;
            }
        }
    }, 50);
}

/* ==========================================================================
   10. 步骤引导 UI、播放控制、6岁儿童实时大卡片 & 彩带庆祝
   ========================================================================== */
function clearSolutionUI(shouldSave = true) {
    solutionMoves = [];
    solutionIndex = 0;
    updateGuideFrameForFace(null);
    renderSolutionUI();
    if (shouldSave) saveAppState();
}

function renderSolutionUI() {
    const total = solutionMoves.length;
    const current = Math.min(solutionIndex, total);
    const counter = document.getElementById('step-counter');
    const desc = document.getElementById('current-step-desc');
    const bar = document.getElementById('progress-bar');
    const list = document.getElementById('moves-list');

    if (counter) counter.textContent = `${current} / ${total} 步`;
    if (bar) bar.style.width = `${total ? (current / total) * 100 : 0}%`;

    if (desc) {
        if (!total) {
            desc.textContent = '点右侧「✨ 一键计算复原步骤」开始';
        } else if (current >= total) {
            desc.textContent = '🎉 复原完成啦！你太棒了！';
        } else {
            const info = getMoveInfo(solutionMoves[current]);
            desc.textContent = `下一步 ${info.move} ${info.arrow}：${info.kidFace}(${info.color.name}) ${info.kidAction}`;
        }
    }

    if (list) {
        list.innerHTML = '';
        if (!total) {
            list.innerHTML = '<span class="moves-empty">涂好魔方颜色后，点击「✨ 一键计算复原步骤」就会出现一步步动画引导哦！</span>';
        } else {
            solutionMoves.forEach((move, i) => {
                const info = getMoveInfo(move);
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'move-chip';
                if (i < current) chip.classList.add('done');
                else if (i === current) chip.classList.add('active');
                chip.textContent = `${move} ${info.arrow}`;
                chip.title = `第 ${i + 1} 步：${info.kidFace}(${info.color.name}) ${info.kidAction}`;
                chip.onclick = () => jumpToStep(i);
                list.appendChild(chip);
            });
            const active = list.querySelector('.move-chip.active');
            if (active) active.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
    }

    // 3D 高亮当前即将转动的那一层
    if (total > 0 && current < total) {
        updateGuideFrameForFace(solutionMoves[current][0]);
    } else {
        updateGuideFrameForFace(null);
    }

    updateKidCoachBar();
    updateJourneyBar();
}

function updateJourneyBar() {
    const s1 = document.getElementById('journey-1');
    const s2 = document.getElementById('journey-2');
    const s3 = document.getElementById('journey-3');
    if (!s1 || !s2 || !s3) return;

    const valid = updateColorValidation();
    const hasSol = solutionMoves.length > 0;
    const finished = hasSol && solutionIndex >= solutionMoves.length;

    s1.className = 'journey-step';
    s2.className = 'journey-step';
    s3.className = 'journey-step';

    if (finished) {
        s1.classList.add('done');
        s2.classList.add('done');
        s3.classList.add('done');
    } else if (hasSol) {
        s1.classList.add('done');
        s2.classList.add('done');
        s3.classList.add('active');
    } else if (valid && !isStateSolved(cubeState)) {
        s1.classList.add('done');
        s2.classList.add('active');
    } else {
        s1.classList.add('active');
    }
}

function focusJourneyStep(step) {
    if (step === 1) {
        toggleEditMode(true);
        switchPanelTab('paint');
        showToast('🎨 第一步：选颜色，把魔方的小方块涂好吧！');
    } else if (step === 2) {
        calculateSolution();
    } else if (step === 3) {
        if (solutionMoves.length === 0) {
            calculateSolution();
        } else {
            stepNext();
        }
    }
}

function updateKidCoachBar() {
    const bar = document.getElementById('kid-coach-bar');
    const icon = document.getElementById('coach-icon');
    const title = document.getElementById('coach-title');
    const sub = document.getElementById('coach-sub');
    const actBtn = document.getElementById('btn-coach-action');
    if (!bar || !icon || !title || !sub || !actBtn) return;

    bar.classList.remove('celebrate', 'solving');
    actBtn.classList.add('hidden');

    const total = solutionMoves.length;
    if (total > 0) {
        if (solutionIndex >= total) {
            bar.classList.add('celebrate');
            icon.textContent = '🏆';
            title.textContent = '🎉 哇！魔方复原成功啦！你真是个魔方小天才！';
            sub.textContent = '复原前的魔方颜色已经帮你自动保存好，点「恢复复原前配色」还能再玩一次哦！';
            actBtn.textContent = '⏮ 再看一遍';
            actBtn.dataset.action = 'reset';
            actBtn.classList.remove('hidden');
            return;
        }

        const info = getMoveInfo(solutionMoves[solutionIndex]);
        bar.classList.add('solving');
        icon.textContent = info.arrow;
        title.innerHTML = `<span>第 ${solutionIndex + 1} 步：</span><span class="coach-face-pill" style="background:${info.color.hex};color:${info.color.text}">${escapeHtml(info.kidFace)}·${escapeHtml(info.color.name)}</span><span>${escapeHtml(info.kidAction)}</span>`;
        sub.textContent = `公式 ${info.move}（${info.standardDesc}）· 跟着 3D 蓝框转完后，点绿色「下一步 ▶」！`;
        actBtn.textContent = solutionIndex > 0 ? '🔁 重播上步' : '🔊 读这一步';
        actBtn.dataset.action = solutionIndex > 0 ? 'replay' : 'speak';
        actBtn.classList.remove('hidden');
        return;
    }

    // 未进入求解状态：根据当前涂色进度给 6 岁小朋友引导
    const valid = updateColorValidation();
    if (isStateSolved(cubeState)) {
        icon.textContent = '✨';
        title.textContent = '魔方现在是整齐复原的！';
        sub.textContent = '点「🎲 随机打乱」可以练习复原，或者点颜色给它涂上你手里魔方的样子！';
    } else if (valid) {
        icon.textContent = '🚀';
        title.textContent = '太棒啦！6 种颜色都正好 9 块了！';
        sub.textContent = '快点大大的「✨ 一键计算复原步骤」，小助手会自动保存颜色并教你一步步复原！';
        actBtn.textContent = '✨ 马上计算';
        actBtn.dataset.action = 'solve';
        actBtn.classList.remove('hidden');
    } else if (isEditMode) {
        const curColor = getColorInfo(selectedColor);
        icon.textContent = '🖌️';
        title.innerHTML = `<span>涂色模式：正拿着</span><span class="coach-face-pill" style="background:${curColor.hex};color:${curColor.text}">${escapeHtml(curColor.name)}</span><span>画笔</span>`;
        sub.textContent = '直接点 3D 魔方或右侧 2D 格子就能涂色；单指拖动旋转，双指捏合放大缩小！';
    } else {
        icon.textContent = '🧩';
        title.textContent = '第一步：对照手里的魔方涂颜色';
        sub.textContent = `把「${getColorInfo(cubeState.U[4]).name}」朝上、「${getColorInfo(cubeState.F[4]).name}」朝自己，点右边颜色开始涂吧！`;
    }
}

function handleCoachAction() {
    const actBtn = document.getElementById('btn-coach-action');
    if (!actBtn) return;
    const act = actBtn.dataset.action;
    if (act === 'solve') calculateSolution();
    else if (act === 'replay') replayCurrentStep();
    else if (act === 'reset') stepReset();
    else if (act === 'speak') announceCurrentStep(false);
}

function announceCurrentStep(isFirstIntro) {
    if (!solutionMoves.length) return;
    if (solutionIndex >= solutionMoves.length) {
        speakText('太棒啦！魔方全部复原成功啦！');
        return;
    }
    const info = getMoveInfo(solutionMoves[solutionIndex]);
    const prefix = isFirstIntro ? `算好啦，一共需要 ${solutionMoves.length} 步。` : '';
    speakText(`${prefix}第 ${solutionIndex + 1} 步，${info.kidSpeech}`);
}

function restoreSolutionPosition(index) {
    if (!savedInitialState) return;
    cubeState = cloneState(savedInitialState);
    for (let i = 0; i < index; i++) {
        applySingleMoveToState(cubeState, solutionMoves[i]);
    }
    solutionIndex = index;
    sync3DFromState();
    render2DNet();
    renderSolutionUI();
    saveAppState();
}

function jumpToStep(index) {
    if (isAnimating || !solutionMoves.length || !savedInitialState) return;
    stopPlay();
    restoreSolutionPosition(index);
    announceCurrentStep(false);
}

function stepReset() {
    stopPlay();
    if (!solutionMoves.length || !savedInitialState) return;
    restoreSolutionPosition(0);
    showToast('⏮ 已回到复原前的第 0 步');
}

function stepPrev() {
    stopPlay();
    if (isAnimating || !solutionMoves.length || solutionIndex <= 0) return;
    restoreSolutionPosition(solutionIndex - 1);
}

function stepNext() {
    stopPlay();
    if (isAnimating) return;
    if (!solutionMoves.length) {
        calculateSolution();
        return;
    }
    if (solutionIndex >= solutionMoves.length) {
        showToast('🎉 已经全部复原完成啦！点「回到开头」可以再看一遍');
        return;
    }
    const move = solutionMoves[solutionIndex];
    const speed = parseInt(document.getElementById('speed-slider').value, 10);
    announceCurrentStep(false);
    animateMove3D(move, speed, () => {
        solutionIndex++;
        if (isStateSolved(cubeState) && solutionIndex < solutionMoves.length) {
            solutionMoves = solutionMoves.slice(0, solutionIndex);
        }
        renderSolutionUI();
        saveAppState();
        if (solutionIndex >= solutionMoves.length || isStateSolved(cubeState)) {
            onSolveCompleted();
        }
    });
}

function replayCurrentStep() {
    stopPlay();
    if (isAnimating || !solutionMoves.length || !savedInitialState) return;
    // 如果已经走过至少一步，回退 1 步再重新演示刚才那一步；如果在第 0 步，则直接演示第 1 步
    const targetIdx = solutionIndex > 0 ? solutionIndex - 1 : 0;
    restoreSolutionPosition(targetIdx);
    const move = solutionMoves[targetIdx];
    const speed = parseInt(document.getElementById('speed-slider').value, 10);
    announceCurrentStep(false);
    animateMove3D(move, Math.max(speed, 550), () => {
        solutionIndex = targetIdx + 1;
        renderSolutionUI();
        saveAppState();
        if (solutionIndex >= solutionMoves.length) {
            onSolveCompleted();
        }
    });
}

function togglePlay() {
    if (solutionMoves.length === 0) {
        calculateSolution();
        return;
    }
    if (isPlaying) {
        stopPlay();
    } else {
        if (solutionIndex >= solutionMoves.length) stepReset();
        isPlaying = true;
        document.getElementById('play-icon').textContent = '⏸';
        document.getElementById('play-text').textContent = '暂停动画';
        playNextLoop();
    }
}

function playNextLoop() {
    if (!isPlaying) return;
    if (solutionIndex >= solutionMoves.length) {
        stopPlay();
        onSolveCompleted();
        return;
    }
    const speed = parseInt(document.getElementById('speed-slider').value, 10);
    const move = solutionMoves[solutionIndex];
    animateMove3D(move, speed, () => {
        solutionIndex++;
        if (isStateSolved(cubeState) && solutionIndex < solutionMoves.length) {
            solutionMoves = solutionMoves.slice(0, solutionIndex);
        }
        renderSolutionUI();
        saveAppState();
        if (solutionIndex >= solutionMoves.length || isStateSolved(cubeState)) {
            stopPlay();
            onSolveCompleted();
            return;
        }
        if (isPlaying) {
            playTimer = setTimeout(playNextLoop, Math.max(180, Math.round(speed * 0.35)));
        }
    });
}

function stopPlay() {
    isPlaying = false;
    clearTimeout(playTimer);
    const icon = document.getElementById('play-icon');
    const text = document.getElementById('play-text');
    if (icon) icon.textContent = '▶';
    if (text) text.textContent = '播放动画';
}

function onSolveCompleted() {
    playSound('win');
    launchConfetti();
    showToast('🎉 恭喜！魔方复原成功啦！（复原前颜色已自动保存）');
    speakText('太棒啦！魔方复原成功啦，你真厉害！');
}

function setSpeed(ms) {
    const slider = document.getElementById('speed-slider');
    const label = document.getElementById('speed-label');
    if (slider) slider.value = String(ms);
    if (label) label.textContent = (ms / 1000).toFixed(2) + 's';
    document.querySelectorAll('.speed-chip').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.speed, 10) === ms);
    });
    saveAppState();
}

/* ==========================================================================
   11. 6 岁小朋友图文交互式玩法引导弹窗
   ========================================================================== */
const KID_GUIDE_SLIDES = [
    {
        visual: '🧩',
        heading: '第 1 步：拿好你的小魔方',
        text: '先看看手里魔方每个面最中间的方块——它们永远不会跑走哦！把白色（或顶面颜色）朝上，蓝色（或正面颜色）对着自己拿好。',
        tips: [
            { title: '👆 单指滑动', body: '在 3D 魔方上滑一滑，可以各个方向转着看！' },
            { title: '🤏 双指张开/捏合', body: '在 iPad 上用两根手指就能把魔方放大或缩小！' }
        ]
    },
    {
        visual: '🎨',
        heading: '第 2 步：给屏幕上的魔方涂颜色',
        text: '在右边调色板先点一下你想要的颜色，再点 2D 小格子或 3D 魔方，就能把颜色涂上去！如果魔方有特别的颜色，点「🌈 更多颜色」还能加新颜色哦！',
        tips: [
            { title: '🧭 一面一面涂', body: '点「顶 U / 前 F / 右 R...」按钮，魔方会自动转过来给你看！' },
            { title: '🔢 凑齐 9 块', body: '每种颜色正好 9 个小方块，灯变绿就涂对啦！' }
        ]
    },
    {
        visual: '✨',
        heading: '第 3 步：点魔法按钮算复原步骤',
        text: '涂好颜色后，点一下大大的蓝色按钮「✨ 一键计算复原步骤」。小助手会自动帮你把现在的颜色保存好，还会算出最简单的复原方法！',
        tips: [
            { title: '💾 自动保存颜色', body: '不怕弄丢！复原前会自动存好你的颜色，随时都能一键恢复。' },
            { title: '🔍 自动查错', body: '如果哪一格涂错了，小助手会用红框框出来提醒你。' }
        ]
    },
    {
        visual: '🏆',
        heading: '第 4 步：跟着蓝色亮框一步步转',
        text: '魔方上会出现发光的蓝色边框告诉你「要转哪一层」，下面还有大字和语音提示！跟着转完一格，就点绿色的「下一步 ▶」，很快就能复原啦！',
        tips: [
            { title: '🐢 调慢速度', body: '点小乌龟 🐢 可以让魔方慢慢转，看得清清楚楚！' },
            { title: '🔁 再看一遍', body: '没看清刚才怎么转的？点「再看一遍」就能重播！' }
        ]
    }
];

let guideSlideIndex = 0;

function openGuideModal(startIdx = 0) {
    guideSlideIndex = startIdx;
    renderGuideSlide();
    document.getElementById('guide-modal').classList.remove('hidden');
}

function closeGuideModal() {
    document.getElementById('guide-modal').classList.add('hidden');
    try {
        localStorage.setItem(GUIDE_SEEN_KEY, '1');
    } catch (e) { /* ignore */ }
    if (typeof window.speechSynthesis !== 'undefined') window.speechSynthesis.cancel();
}

function renderGuideSlide() {
    const slide = KID_GUIDE_SLIDES[guideSlideIndex];
    document.getElementById('guide-visual').textContent = slide.visual;
    document.getElementById('guide-heading').textContent = slide.heading;
    document.getElementById('guide-text').textContent = slide.text;

    const tipsEl = document.getElementById('guide-tips');
    tipsEl.innerHTML = slide.tips.map(t =>
        `<div class="guide-tip-box"><strong>${escapeHtml(t.title)}</strong>${escapeHtml(t.body)}</div>`
    ).join('');

    const dotsEl = document.getElementById('guide-dots');
    dotsEl.innerHTML = KID_GUIDE_SLIDES.map((_, i) =>
        `<button type="button" class="guide-dot ${i === guideSlideIndex ? 'active' : ''}" onclick="goGuideSlide(${i})" aria-label="第 ${i + 1} 页"></button>`
    ).join('');

    const prevBtn = document.getElementById('btn-guide-prev');
    const nextBtn = document.getElementById('btn-guide-next');
    prevBtn.disabled = guideSlideIndex === 0;
    nextBtn.textContent = guideSlideIndex === KID_GUIDE_SLIDES.length - 1 ? '开始玩魔方啦！🚀' : '下一页 ▶';
}

function goGuideSlide(idx) {
    guideSlideIndex = Math.max(0, Math.min(KID_GUIDE_SLIDES.length - 1, idx));
    renderGuideSlide();
}

function prevGuideSlide() {
    if (guideSlideIndex > 0) {
        guideSlideIndex--;
        renderGuideSlide();
    }
}

function nextGuideSlide() {
    if (guideSlideIndex < KID_GUIDE_SLIDES.length - 1) {
        guideSlideIndex++;
        renderGuideSlide();
    } else {
        closeGuideModal();
        showToast('🎈 随时可以点右上角「🎈 怎么玩」再次打开引导哦！');
    }
}

function speakCurrentGuideSlide() {
    const slide = KID_GUIDE_SLIDES[guideSlideIndex];
    if (!slide) return;
    const prevVoice = voiceEnabled;
    voiceEnabled = true;
    speakText(`${slide.heading}。${slide.text}`);
    voiceEnabled = prevVoice;
}

/* ==========================================================================
   12. 响应式辅助：iPad 面板标签切换、HUD 折叠、彩带庆祝动画
   ========================================================================== */
function switchPanelTab(tab) {
    document.querySelectorAll('.panel-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('#panel-scroll > .panel-card').forEach(card => {
        if (tab === 'all') {
            card.classList.remove('hidden');
        } else {
            const sections = (card.dataset.section || '').split(/\s+/);
            card.classList.toggle('hidden', !sections.includes(tab));
        }
    });
    const scroller = document.getElementById('panel-scroll');
    if (scroller) scroller.scrollTop = 0;
}

function toggleCameraHud() {
    const hud = document.getElementById('camera-hud');
    const arrow = document.getElementById('hud-toggle-arrow');
    const btn = document.getElementById('btn-hud-toggle');
    if (!hud) return;
    const collapsed = hud.classList.toggle('collapsed');
    if (arrow) arrow.textContent = collapsed ? '▸' : '▾';
    if (btn) btn.setAttribute('aria-expanded', String(!collapsed));
}

function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const palette = FACE_ORDER.map(f => getColorInfo(cubeState[f][4]).hex);
    const pieces = Array.from({ length: 72 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 140,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 5,
        vx: (Math.random() - 0.5) * 4,
        vy: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        color: palette[Math.floor(Math.random() * palette.length)]
    }));

    let frame = 0;
    function draw() {
        frame++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        for (const p of pieces) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.06;
            p.rot += p.vrot;
            if (p.y < canvas.height + 20) alive = true;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        }
        if (alive && frame < 190) {
            requestAnimationFrame(draw);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    requestAnimationFrame(draw);
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch]));
}

/* ==========================================================================
   13. 离线缓存注册（Service Worker + PWA 联网自动更新）与启动入口
   ========================================================================== */
function registerOfflineServiceWorker() {
    let swRegistration = null;
    let lastUpdateCheckAt = 0;
    let refreshingForUpdate = false;
    const hadController = Boolean('serviceWorker' in navigator && navigator.serviceWorker.controller);

    const updateNetworkPill = () => {
        const pill = document.getElementById('autosave-pill');
        if (!pill) return;
        pill.textContent = getDefaultStatusPillText();
    };

    const triggerUpdateCheck = (force = false) => {
        if (!swRegistration || navigator.onLine === false) return;
        const now = Date.now();
        if (!force && now - lastUpdateCheckAt < 15000) return;
        lastUpdateCheckAt = now;
        swRegistration.update().catch(() => {});
    };

    const applyUpdateReload = () => {
        if (refreshingForUpdate || !hadController || navigator.onLine === false) return;
        refreshingForUpdate = true;
        saveAppState('🔄 更新中');
        showToast('🔄 检测到新版本，正在自动更新...');
        const doReload = () => window.location.reload();
        if (isAnimating) {
            setTimeout(doReload, 650);
        } else {
            setTimeout(doReload, 350);
        }
    };

    window.addEventListener('online', () => {
        updateNetworkPill();
        showToast('🌐 网络已恢复，正在检查最新版本...');
        triggerUpdateCheck(true);
    });
    window.addEventListener('offline', () => {
        updateNetworkPill();
        showToast('✈️ 当前已断网，正在离线运行（所有功能均可正常使用）');
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            triggerUpdateCheck(false);
        }
    });
    window.addEventListener('pageshow', e => {
        if (e.persisted) triggerUpdateCheck(true);
    });
    updateNetworkPill();

    if (!('serviceWorker' in navigator)) return;
    // 仅在 https 或 localhost 环境下注册 Service Worker
    const isSecure = window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';
    if (!isSecure) return;

    // 当新的 Service Worker 接管页面时，自动无缝刷新到最新版本（首次安装不刷新）
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        applyUpdateReload();
    });

    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js', {
            scope: './',
            updateViaCache: 'none'
        })
            .then(reg => {
                swRegistration = reg;

                // 若已有等待中的新版本，立即激活
                if (reg.waiting) {
                    reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                }

                reg.addEventListener('updatefound', () => {
                    const newWorker = reg.installing;
                    if (!newWorker) return;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed') {
                            if (navigator.serviceWorker.controller) {
                                // 已有旧版本，通知新版本立即接管并触发 controllerchange 自动刷新
                                newWorker.postMessage({ type: 'SKIP_WAITING' });
                            } else {
                                flashAutosavePill('📦 离线就绪');
                                showToast('📦 已完成全量离线缓存，断网也能正常使用！');
                            }
                        }
                    });
                });

                if (reg.active && !reg.installing && !reg.waiting) {
                    flashAutosavePill(navigator.onLine ? '📦 离线就绪' : '✈️ 离线运行');
                }

                // 联网状态下立即主动检查一次更新，并每 10 分钟静默检查一次
                triggerUpdateCheck(true);
                setInterval(() => triggerUpdateCheck(false), 10 * 60 * 1000);
            })
            .catch(err => {
                console.warn('Service Worker 注册失败:', err);
            });
    });
}

window.addEventListener('DOMContentLoaded', () => {
    registerOfflineServiceWorker();
    const restored = loadSavedAppState();

    const slider = document.getElementById('speed-slider');
    const label = document.getElementById('speed-label');
    if (slider && label) {
        const curSpeed = parseInt(slider.value, 10) || 600;
        label.textContent = (curSpeed / 1000).toFixed(2) + 's';
        document.querySelectorAll('.speed-chip').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.speed, 10) === curSpeed);
        });
        slider.addEventListener('input', () => {
            const val = parseInt(slider.value, 10);
            label.textContent = (val / 1000).toFixed(2) + 's';
            document.querySelectorAll('.speed-chip').forEach(btn => {
                btn.classList.toggle('active', parseInt(btn.dataset.speed, 10) === val);
            });
            saveAppState();
        });
    }

    // 窄屏/iPad竖屏默认折叠视角按钮栏以留出更大 3D 魔方空间
    if (window.innerWidth <= 1023) {
        const hud = document.getElementById('camera-hud');
        const arrow = document.getElementById('hud-toggle-arrow');
        if (hud) hud.classList.add('collapsed');
        if (arrow) arrow.textContent = '▸';
    }

    updateVoiceButtonUI();
    renderThemeStrip();
    renderPalette();
    renderManualButtons();
    renderCenterControls();
    render2DNet();
    renderSnapshotBar();
    initThree();
    renderSolutionUI();

    // 点击弹窗背景关闭弹窗
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', e => {
            if (e.target === backdrop) {
                if (backdrop.id === 'guide-modal') closeGuideModal();
                else if (backdrop.id === 'color-studio-modal') closeColorStudio();
            }
        });
    });

    if (restored) {
        showToast('💾 已自动恢复你上次保存的魔方配色与进度');
    }

    // 首次访问自动展示 6 岁小朋友引导弹窗（之后点右上角「怎么玩」随时打开）
    try {
        if (!localStorage.getItem(GUIDE_SEEN_KEY)) {
            setTimeout(() => openGuideModal(0), 450);
        }
    } catch (e) { /* ignore */ }
});
