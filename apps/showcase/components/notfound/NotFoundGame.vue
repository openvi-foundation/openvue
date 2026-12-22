<template>
    <div class="nf-root">
        <div ref="arena" class="nf-arena" :class="{ 'nf-running': state === 'running' }" aria-hidden="true" @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerUp">
            <div class="nf-layer" inert>
                <div v-for="item in items" :key="item.id" :ref="(el) => bindPiece(item.id, el)" class="nf-piece">
                    <FallingPiece :kind="item.kind" />
                </div>
            </div>
        </div>

        <div v-show="dropped" ref="player" class="nf-player bg-primary text-primary-contrast" aria-hidden="true">
            <i class="pi pi-compass"></i>
        </div>

        <div v-if="state === 'running'" class="nf-hud" aria-hidden="true">
            <span class="nf-num text-3xl font-bold text-primary">{{ format(shownTime) }}</span>
            <span v-if="best" class="nf-num text-sm text-muted-color">Best {{ format(best) }}</span>
        </div>

        <div v-if="state === 'running' && callout" class="nf-callout bg-primary text-primary-contrast font-semibold" aria-hidden="true">{{ callout }}</div>

        <!-- The component that got you takes the compass's empty spot in the 404. -->
        <Teleport v-if="state === 'over'" to="#nf-slot">
            <div class="nf-culprit" :style="{ '--nf-scale': culpritScale }" inert aria-hidden="true"><FallingPiece :kind="killer" /></div>
        </Teleport>
    </div>
</template>

<script>
import { h } from 'vue';
import Avatar from 'openvue/avatar';
import Badge from 'openvue/badge';
import Button from 'openvue/button';
import Card from 'openvue/card';
import Checkbox from 'openvue/checkbox';
import Chip from 'openvue/chip';
import Column from 'openvue/column';
import DataTable from 'openvue/datatable';
import DatePicker from 'openvue/datepicker';
import InputText from 'openvue/inputtext';
import Knob from 'openvue/knob';
import ProgressBar from 'openvue/progressbar';
import Rating from 'openvue/rating';
import SelectButton from 'openvue/selectbutton';
import Slider from 'openvue/slider';
import Tag from 'openvue/tag';
import ToggleSwitch from 'openvue/toggleswitch';

const ROWS = [
    { name: 'Button', downloads: '1.2M' },
    { name: 'DataTable', downloads: '940K' },
    { name: 'Select', downloads: '880K' }
];

/* Every piece is a real component in the active theme. `width` is a rough upper bound used to keep heavy
   pieces off narrow screens, so a phone never gets a piece too wide to dodge. */
const KINDS = {
    button: { name: 'Button', docs: '/button', width: 110, render: () => h(Button, { label: 'Submit' }) },
    tag: { name: 'Tag', docs: '/tag', width: 70, render: () => h(Tag, { value: 'New', severity: 'success' }) },
    chip: { name: 'Chip', docs: '/chip', width: 90, move: 'sway', render: () => h(Chip, { label: 'Vue 3', icon: 'pi pi-check' }) },
    badge: { name: 'Badge', docs: '/badge', width: 30, fast: true, accel: 260, render: () => h(Badge, { value: '404', severity: 'danger' }) },
    avatar: { name: 'Avatar', docs: '/avatar', width: 50, move: 'home', render: () => h(Avatar, { label: 'OV', shape: 'circle', size: 'large' }) },
    checkbox: { name: 'Checkbox', docs: '/checkbox', width: 24, fast: true, accel: 260, render: () => h(Checkbox, { modelValue: true, binary: true }) },
    toggleswitch: { name: 'ToggleSwitch', docs: '/toggleswitch', width: 50, move: 'home', render: () => h(ToggleSwitch, { modelValue: true }) },
    rating: { name: 'Rating', docs: '/rating', width: 130, render: () => h(Rating, { modelValue: 4, readonly: true }) },
    slider: { name: 'Slider', docs: '/slider', width: 150, move: 'sway', render: () => h(Slider, { modelValue: 60, style: 'width: 9rem' }) },
    progressbar: { name: 'ProgressBar', docs: '/progressbar', width: 170, move: 'sway', render: () => h(ProgressBar, { value: 70, style: 'width: 10rem' }) },
    inputtext: { name: 'InputText', docs: '/inputtext', width: 190, render: () => h(InputText, { placeholder: 'Search docs', style: 'width: 11rem' }) },
    selectbutton: { name: 'SelectButton', docs: '/selectbutton', width: 120, render: () => h(SelectButton, { modelValue: 'On', options: ['On', 'Off'] }) },
    knob: { name: 'Knob', docs: '/knob', width: 80, spin: 220, render: () => h(Knob, { modelValue: 42, size: 72, readonly: true }) },
    card: { name: 'Card', docs: '/card', width: 210, heavy: true, render: () => h(Card, { style: 'width: 13rem' }, { title: () => 'Card', content: () => 'Title, content and footer, all themed.' }) },
    datatable: {
        name: 'DataTable',
        docs: '/datatable',
        width: 280,
        heavy: true,
        render: () => h(DataTable, { value: ROWS, size: 'small', style: 'width: 17rem' }, () => [h(Column, { field: 'name', header: 'Component' }), h(Column, { field: 'downloads', header: 'Downloads' })])
    },
    datepicker: { name: 'DatePicker', docs: '/datepicker', width: 330, heavy: true, render: () => h(DatePicker, { inline: true, modelValue: new Date() }) }
};

const WALLS = ['button', 'tag', 'chip'];
const LIGHT = Object.keys(KINDS).filter((k) => !KINDS[k].heavy);
const HEAVY = Object.keys(KINDS).filter((k) => KINDS[k].heavy);
const BEST_KEY = 'openvue-404-best';
const PLAYER = 56;
const FLOOR = 20;
const DROP_TIME = 0.55;
const GRACE = 0.8;

const FallingPiece = (props) => KINDS[props.kind].render();

FallingPiece.props = ['kind'];

const readBest = () => {
    try {
        return Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch {
        return 0;
    }
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export default {
    components: { FallingPiece },
    props: {
        // Returns the on-screen box of the compass in the 404, where the player drops from.
        origin: {
            type: Function,
            default: null
        }
    },
    emits: ['drop', 'state', 'over'],
    data() {
        return {
            // ambient: pieces fall and pass through. still: reduced motion, nothing moves yet.
            // dropping: the compass falls to the floor. running: a timed round. over: the round ended.
            state: 'ambient',
            dropped: false,
            items: [],
            shownTime: 0,
            best: 0,
            newBest: false,
            killer: 'button',
            callout: ''
        };
    },
    watch: {
        state(value) {
            this.$emit('state', value);
        }
    },
    computed: {
        killerSpec() {
            return KINDS[this.killer];
        },
        culpritScale() {
            // Shrinks wide pieces like DataTable to fit the 112px ring; small ones keep their size.
            return Math.min(1, 92 / this.killerSpec.width);
        }
    },
    created() {
        // Positions live outside Vue's reactivity: they change every frame and only the DOM needs them.
        this.pieces = new Map();
        this.nextId = 0;
        this.frame = null;
        this.keys = { left: false, right: false };
        this.pointerX = null;
        this.elapsed = 0;
        this.spawnIn = 0;
        this.vx = 0;
    },
    mounted() {
        this.best = readBest();
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.resizeObserver = new ResizeObserver(() => this.measure());
        this.resizeObserver.observe(this.$refs.arena);
        this.measure();
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        document.addEventListener('visibilitychange', this.onVisibility);

        if (this.reducedMotion) this.state = 'still';
        else this.loop();
    },
    beforeUnmount() {
        cancelAnimationFrame(this.frame);
        this.resizeObserver?.disconnect();
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        document.removeEventListener('visibilitychange', this.onVisibility);
    },
    methods: {
        format(seconds) {
            return `${seconds.toFixed(1)} s`;
        },
        measure() {
            this.W = this.$refs.arena?.clientWidth || window.innerWidth;
            this.H = this.$refs.arena?.clientHeight || window.innerHeight;

            if (this.dropped && this.state !== 'dropping') {
                this.px = clamp(this.px, 0, this.W - PLAYER);
                this.drawPlayer(this.px, this.floorY(), 1);
            }
        },
        floorY() {
            return this.H - FLOOR - PLAYER;
        },
        /* The first key press or touch starts a round. The compass leaves the 404 and falls to the floor,
           then the clock starts. */
        startRun() {
            // A new round after a hit starts on a clear screen, not inside the frozen pile.
            if (this.state === 'over') this.clearPieces();

            this.elapsed = 0;
            this.shownTime = 0;
            this.newBest = false;
            this.grace = GRACE;
            this.wallIn = 10;
            this.calloutFor = 0;
            this.callout = '';

            if (this.dropped) {
                this.state = 'running';
            } else {
                const box = this.origin?.();
                const size = box?.width || PLAYER;

                this.dropFrom = box ? { x: box.left + (size - PLAYER) / 2, y: box.top + (size - PLAYER) / 2, scale: size / PLAYER } : { x: (this.W - PLAYER) / 2, y: this.floorY(), scale: 1 };
                this.px = clamp(this.dropFrom.x, 0, this.W - PLAYER);
                this.dropT = this.reducedMotion ? DROP_TIME : 0;
                this.dropped = true;
                this.state = 'dropping';
                this.$emit('drop');
            }

            this.loop();
        },
        loop() {
            let last = performance.now();

            cancelAnimationFrame(this.frame);

            const tick = (now) => {
                const dt = Math.min((now - last) / 1000, 0.05);

                last = now;
                this.step(dt);

                // A hit ends the loop here; Play again starts a new one.
                if (this.state !== 'over') this.frame = requestAnimationFrame(tick);
            };

            this.frame = requestAnimationFrame(tick);
        },
        step(dt) {
            if (this.state === 'dropping') this.stepDrop(dt);
            else if (this.dropped) this.movePlayer(dt);

            const running = this.state === 'running';

            if (running) {
                this.elapsed += dt;
                this.grace -= dt;

                if (Math.floor(this.elapsed * 10) !== Math.floor(this.shownTime * 10)) this.shownTime = this.elapsed;

                this.wallIn -= dt;
                this.calloutFor -= dt;

                if (this.callout && this.calloutFor <= 0) this.callout = '';

                if (this.wallIn <= 0) {
                    this.spawnWall();
                    this.wallIn = 9 + Math.random() * 4;
                    // A clear moment after a wall, so the gap is the only thing to think about.
                    this.spawnIn = 1.4;
                }
            }

            this.spawnIn -= dt;

            if (this.spawnIn <= 0) {
                this.spawn(running);
                // Spawning scales with screen width, so a wide monitor isn't emptier than a phone.
                const widthFactor = 700 / Math.max(this.W, 360);
                const base = running ? Math.max(0.22, 0.8 - this.elapsed * 0.013) : 1.1;

                this.spawnIn = base * widthFactor * (0.7 + Math.random() * 0.6);
            }

            const cx = this.px + PLAYER / 2;
            const cy = this.floorY() + PLAYER / 2;
            const r = PLAYER / 2 - 4;

            for (const [id, p] of this.pieces) {
                if (!p.ready) continue;

                p.t += dt;
                p.v += p.accel * dt;
                p.y += p.v * dt;

                if (p.move === 'sway') {
                    p.x = clamp(p.x0 + p.amp * Math.sin(p.phase + p.t * p.freq), 0, this.W - p.w);
                } else if (p.move === 'home' && running) {
                    // Drifts toward the player, slower than the player can move, so it can be outrun.
                    const step = p.home * dt;

                    p.x = clamp(p.x + clamp(cx - p.w / 2 - p.x, -step, step), 0, this.W - p.w);
                }

                p.el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)` + (p.spin ? ` rotate(${p.t * p.spin}deg)` : '');

                if (p.y > this.H) {
                    this.remove(id);
                    continue;
                }

                if (!running || this.grace > 0) continue;

                // Circle against the piece's box, inset a little so near misses count as misses.
                const nx = clamp(cx, p.x + 4, p.x + p.w - 4);
                const ny = clamp(cy, p.y + 4, p.y + p.h - 4);

                if ((cx - nx) ** 2 + (cy - ny) ** 2 < r * r) {
                    this.gameOver(p);

                    return;
                }
            }
        },
        stepDrop(dt) {
            this.dropT += dt;

            // Falls like a dropped object: slow at first, fastest at the floor, shrinking to its in-game size.
            const t = Math.min(this.dropT / DROP_TIME, 1);
            const eased = t * t;
            const y = this.dropFrom.y + (this.floorY() - this.dropFrom.y) * eased;
            const scale = this.dropFrom.scale + (1 - this.dropFrom.scale) * t;

            this.drawPlayer(this.px, y, scale);

            if (t >= 1) this.state = 'running';
        },
        movePlayer(dt) {
            const max = clamp(this.W * 0.85, 300, 1100);
            let target = 0;

            if (this.state === 'running' && this.pointerX !== null) {
                const delta = this.pointerX - (this.px + PLAYER / 2);

                target = Math.abs(delta) < 4 ? 0 : Math.sign(delta) * Math.min(max, Math.abs(delta) * 12);
            } else if (this.state === 'running') {
                target = ((this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0)) * max;
            }

            // Quick but not instant, so the badge feels like it has a little weight.
            this.vx += (target - this.vx) * Math.min(1, dt * 14);
            this.px = clamp(this.px + this.vx * dt, 0, this.W - PLAYER);
            this.drawPlayer(this.px, this.floorY(), 1);
        },
        drawPlayer(x, y, scale) {
            const el = this.$refs.player;

            if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        },
        spawn(running) {
            const heavyChance = !running || this.elapsed < 5 ? 0 : Math.min(0.2, 0.06 + this.elapsed * 0.003);
            const heavy = HEAVY.filter((k) => KINDS[k].width <= this.W * 0.55);
            const pool = heavy.length && Math.random() < heavyChance ? heavy : LIGHT;
            const kind = pool[Math.floor(Math.random() * pool.length)];
            const spec = KINDS[kind];
            const heightFactor = clamp(this.H / 700, 0.8, 1.5);
            const base = (running ? 160 + this.elapsed * 7 : 110) * heightFactor;
            const v = base * (spec.heavy ? 0.6 : spec.fast ? 1.35 : 1) * (0.8 + Math.random() * 0.4);

            this.addPiece(kind, {
                v,
                move: spec.move === 'home' && !running ? null : spec.move,
                accel: running ? spec.accel || 0 : 0,
                spin: spec.spin || 0,
                amp: 50 + Math.random() * 70,
                freq: 1.6 + Math.random() * 1.4,
                phase: Math.random() * Math.PI * 2,
                home: 70 + this.elapsed * 2
            });
        },
        /* A row of one component across the whole screen with a single gap, called out in the HUD. */
        spawnWall() {
            const kind = WALLS[Math.floor(Math.random() * WALLS.length)];
            const slots = clamp(Math.floor(this.W / 140), 3, 14);
            const slot = this.W / slots;
            const gap = Math.floor(Math.random() * slots);
            const v = (150 + this.elapsed * 4) * clamp(this.H / 700, 0.8, 1.5);

            for (let i = 0; i < slots; i++) {
                if (i !== gap) this.addPiece(kind, { v, cx: (i + 0.5) * slot });
            }

            this.callout = `Wall of ${KINDS[kind].name}s, find the gap`;
            this.calloutFor = 2;
        },
        addPiece(kind, options) {
            const id = this.nextId++;

            this.pieces.set(id, { kind, x: 0, y: 0, w: 0, h: 0, t: 0, accel: 0, spin: 0, move: null, el: null, ready: false, ...options });
            this.items.push({ id, kind });
        },
        bindPiece(id, el) {
            const p = this.pieces.get(id);

            if (!el || !p || p.ready) return;

            // Measured once, after the real component has rendered, then placed just above the screen.
            p.el = el;
            p.w = el.offsetWidth;
            p.h = el.offsetHeight;
            p.x = p.cx !== undefined ? clamp(p.cx - p.w / 2, 0, this.W - p.w) : Math.random() * Math.max(0, this.W - p.w);
            p.x0 = p.x;
            p.y = -p.h;
            el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
            p.ready = true;
        },
        remove(id) {
            this.pieces.delete(id);
            this.items = this.items.filter((item) => item.id !== id);
        },
        gameOver(piece) {
            // Everything stops on the hit: the screen freezes and the piece that got you is marked.
            cancelAnimationFrame(this.frame);
            piece.el.classList.add('nf-hit');
            this.killer = piece.kind;
            this.callout = '';
            this.shownTime = this.elapsed;
            this.vx = 0;
            this.keys = { left: false, right: false };
            this.pointerX = null;

            if (this.elapsed > this.best) {
                this.newBest = this.best > 0;
                this.best = this.elapsed;

                try {
                    localStorage.setItem(BEST_KEY, String(this.best));
                } catch {
                    // Private mode or storage disabled: the best time just isn't kept.
                }
            }

            this.state = 'over';
            this.$emit('over', { name: this.killerSpec.name, docs: this.killerSpec.docs, time: this.elapsed, best: this.best, newBest: this.newBest });
        },
        clearPieces() {
            this.pieces.clear();
            this.items = [];
            this.spawnIn = 0.6;
        },
        canStart() {
            // Only the first input starts a round. After a hit, only Play again does.
            return this.state === 'ambient' || this.state === 'still';
        },
        onKeyDown(event) {
            const key = event.key.toLowerCase();
            const left = key === 'arrowleft' || key === 'a';
            const right = key === 'arrowright' || key === 'd';

            if (!left && !right) return;
            if (event.target.closest?.('input, textarea, [contenteditable]')) return;

            this.keys.left ||= left;
            this.keys.right ||= right;

            if (this.canStart()) this.startRun();
            if (this.state === 'running' || this.state === 'dropping') event.preventDefault();
        },
        onKeyUp(event) {
            const key = event.key.toLowerCase();

            if (key === 'arrowleft' || key === 'a') this.keys.left = false;
            if (key === 'arrowright' || key === 'd') this.keys.right = false;
        },
        onPointerDown(event) {
            if (this.canStart()) this.startRun();

            if (this.state === 'running' || this.state === 'dropping') {
                this.$refs.arena.setPointerCapture?.(event.pointerId);
                this.pointerX = event.clientX;
            }
        },
        onPointerMove(event) {
            if (this.pointerX === null) return;

            this.pointerX = event.clientX;
        },
        onPointerUp() {
            this.pointerX = null;
        },
        onVisibility() {
            // Stop drawing in a background tab; the frame time cap keeps the return from jumping.
            if (document.hidden) cancelAnimationFrame(this.frame);
            else if (this.state !== 'still' && this.state !== 'over') this.loop();
        }
    }
};
</script>

<style scoped>
.nf-arena {
    position: fixed;
    inset: 0;
    z-index: 5;
    overflow: hidden;
    user-select: none;
}

.nf-arena.nf-running {
    touch-action: none;
}

.nf-layer {
    position: absolute;
    inset: 0;
}

.nf-piece {
    position: absolute;
    top: 0;
    left: 0;
    width: max-content;
    transform: translate3d(-9999px, -9999px, 0);
    will-change: transform;
}

.nf-player {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    pointer-events: none;
    transform-origin: center;
    will-change: transform;
    box-shadow: 0 6px 14px -4px color-mix(in srgb, var(--p-primary-color) 55%, transparent);
}

.nf-player .pi {
    font-size: 1.75rem;
}

.nf-hud {
    position: fixed;
    top: 16px;
    right: max(16px, env(safe-area-inset-right, 0px));
    z-index: 20;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    pointer-events: none;
}

.nf-callout {
    position: fixed;
    top: 16px;
    left: 50%;
    z-index: 20;
    max-width: calc(100vw - 160px);
    padding: 6px 14px;
    border-radius: 999px;
    text-align: center;
    transform: translateX(-50%);
    pointer-events: none;
}

.nf-piece.nf-hit {
    z-index: 1;
    outline: 3px solid var(--p-red-500);
    outline-offset: 4px;
    border-radius: 8px;
}

.nf-culprit {
    display: flex;
    align-items: center;
    justify-content: center;
    transform: scale(var(--nf-scale, 1));
    pointer-events: none;
}

.nf-num {
    font-variant-numeric: tabular-nums;
}
</style>
