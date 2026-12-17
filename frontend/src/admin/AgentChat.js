import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { Bot, FileText, GripHorizontal, Loader2, Maximize2, Mic, MicOff, Minimize2, Move, Paperclip, Plus, Send, X } from "lucide-react";
import api, { apiErrorText } from "@/api";
import { agentApi, fmtDateTime, runChat } from "@/admin/agent/agentApi";
import { PlanCard } from "@/admin/agent/PlanCard";
import { useSpeech } from "@/admin/agent/useSpeech";
import "./agentChat.css";

const SESSION_KEY = "em_agent_session";
const SUGGESTIONS = [
    "Сделай SEO-аудит сайта: что исправить в первую очередь, чтобы было больше звонков?",
    "Сравни наш сайт с конкурентами из списка и скажи, в чём они сильнее.",
    "Какие страницы приносят заявки, а какие нет? Что с ними делать?",
    "Предложи 5 тем статей для блога и подготовь черновик первой.",
];

const newId = () => crypto.randomUUID();
const rand = (min, max) => min + Math.random() * (max - min);

/* уривок відповіді без розмітки для бульбашки-думки */
const snippet = (text) => {
    const clean = text.replace(/[*#`>|_]/g, "").replace(/\s+/g, " ").trim();
    if (clean.length < 24) return "";
    const tail = clean.slice(-90);
    const cut = tail.indexOf(" ");
    return `…${cut > 0 && cut < 25 ? tail.slice(cut + 1) : tail}`;
};

const FULL_KEY = "em_agent_full_v2";
const FREE_KEY = "em_agent_free_v1";
const BOX_KEY = "em_agent_box_v1";

/* вільний режим: положення і розмір чату на екрані */
const clampNum = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const clampBox = (b) => {
    const w = clampNum(b.w, 320, window.innerWidth - 16);
    const h = clampNum(b.h, 320, window.innerHeight - 16);
    return { w, h, x: clampNum(b.x, 8, window.innerWidth - w - 8), y: clampNum(b.y, 8, window.innerHeight - h - 8) };
};
const defaultBox = () => {
    const w = Math.min(520, window.innerWidth - 32);
    const h = Math.min(700, window.innerHeight - 48);
    return clampBox({ w, h, x: window.innerWidth - w - 24, y: window.innerHeight - h - 24 });
};
const loadBox = () => {
    try {
        const raw = JSON.parse(localStorage.getItem(BOX_KEY) || "null");
        if (raw && [raw.x, raw.y, raw.w, raw.h].every(Number.isFinite)) return clampBox(raw);
    } catch (e) {
        /* зіпсовані дані — беремо стандартне положення */
    }
    return defaultBox();
};

/* космічна симуляція: зірки летять на глядача, планети, метеори; під час роботи агента — гіперстрибок */
function SpaceCanvas({ busy }) {
    const ref = useRef(null);
    const busyRef = useRef(busy);

    useEffect(() => {
        busyRef.current = busy;
    }, [busy]);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas ? canvas.getContext("2d") : null;
        if (!canvas || !ctx) return undefined;
        const reduce = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        const DEPTH = 1000;
        const tints = ["255,255,255", "190,210,255", "160,190,255", "255,230,200", "200,170,255"];
        const spawn = (far) => ({
            x: rand(-1.3, 1.3),
            y: rand(-1.3, 1.3),
            z: far ? DEPTH : rand(20, DEPTH),
            c: tints[Math.floor(Math.random() * tints.length)],
            tw: rand(0, Math.PI * 2),
        });
        const stars = Array.from({ length: 340 }, () => spawn(false));
        /* Сонячна система: o — радіус орбіти (частка вікна), r — розмір планети, p — період обертання в секундах */
        const SOLAR = [
            { n: "Меркурій", o: 0.13, r: 0.01, p: 9, ph: 0.6, c1: "#e4dccf", c2: "#6d645a", glow: "210,200,190" },
            { n: "Венера", o: 0.185, r: 0.016, p: 15, ph: 2.4, c1: "#fff0c4", c2: "#a9772f", glow: "255,225,160", atm: true },
            { n: "Земля", o: 0.25, r: 0.017, p: 24, ph: 4.1, c1: "#9fdcff", c2: "#16479e", glow: "110,180,255", atm: true, earth: true },
            { n: "Марс", o: 0.31, r: 0.012, p: 36, ph: 5.3, c1: "#ffb38c", c2: "#7c2b16", glow: "255,130,90" },
            { n: "Юпітер", o: 0.44, r: 0.04, p: 62, ph: 1.3, c1: "#f6dfb8", c2: "#8c5a36", glow: "240,200,150", bands: true },
            { n: "Сатурн", o: 0.55, r: 0.034, p: 95, ph: 3.2, c1: "#f8e7b8", c2: "#90763f", glow: "240,215,150", ring: "wide" },
            { n: "Уран", o: 0.65, r: 0.023, p: 135, ph: 0.2, c1: "#d2fbff", c2: "#2b83a0", glow: "130,230,245", ring: "thin" },
            { n: "Нептун", o: 0.75, r: 0.022, p: 175, ph: 4.7, c1: "#9ab8ff", c2: "#1a2b9c", glow: "100,140,255" },
        ];
        const belt = Array.from({ length: 140 }, () => ({ o: rand(0.345, 0.405), a: rand(0, Math.PI * 2), s: rand(0.8, 1.2), al: rand(0.3, 0.7), sz: rand(0.8, 1.8) }));
        /* реальні супутники: d — відстань у радіусах планети, s — розмір (частка радіуса), p — період у секундах (мінус — зворотний рух), a — початкова фаза */
        const MOONS = {
            Марс: [{ d: 1.9, s: 0.1, p: 1.2, a: 0.5, c: "#b9a79a" }, { d: 2.6, s: 0.08, p: 3.0, a: 2.0, c: "#a89888" }],
            Юпітер: [
                { d: 1.6, s: 0.07, p: 1.8, a: 0, c: "#f3dc8a" },
                { d: 1.95, s: 0.06, p: 3.6, a: 2, c: "#e8dcc8" },
                { d: 2.4, s: 0.09, p: 7.2, a: 4, c: "#b9ad9c" },
                { d: 2.9, s: 0.08, p: 16, a: 1, c: "#8a7f73" },
            ],
            Сатурн: [{ d: 2.3, s: 0.06, p: 4.5, a: 1, c: "#e6e0d6" }, { d: 2.9, s: 0.1, p: 16, a: 3, c: "#e8b86a" }, { d: 3.5, s: 0.06, p: 30, a: 5, c: "#cfc8bd" }],
            Уран: [{ d: 2.1, s: 0.07, p: 2.5, a: 0.8, c: "#cfd6da" }, { d: 2.6, s: 0.08, p: 8.7, a: 3, c: "#c4c8cc" }, { d: 3.1, s: 0.08, p: 13, a: 5, c: "#b9bcc0" }],
            Нептун: [{ d: 2.3, s: 0.1, p: -5.9, a: 2, c: "#e9dfe3" }],
        };
        /* космічний пил: зодіакальний пил обертається навколо Сонця, пилинки між зірками дрейфують із паралаксом */
        const dust = Array.from({ length: 260 }, () => ({ o: rand(0.07, 0.8), a: rand(0, Math.PI * 2), al: rand(0.08, 0.3), sz: rand(0.6, 1.3), jy: rand(-6, 6) }));
        const motes = Array.from({ length: 130 }, () => ({ x: rand(0, 1), y: rand(0, 1), d: rand(0.2, 1), sz: rand(0.6, 2), vx: rand(-4, -1.5), vy: rand(-1, 1), ph: rand(0, Math.PI * 2), c: tints[Math.floor(Math.random() * tints.length)] }));
        const NEBULA = [[0.2, 0.3, 0.5, "120,80,220", 0.07], [0.8, 0.7, 0.55, "60,120,255", 0.06], [0.65, 0.15, 0.35, "255,110,170", 0.04]];
        const TILT = -0.16;
        const cosT = Math.cos(TILT);
        const sinT = Math.sin(TILT);
        const shooters = [];
        const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
        let w = 0;
        let h = 0;
        let raf = 0;
        let speed = 30;
        let t = 0;
        let nextShot = 1.5;
        let last = performance.now();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const project = (o, ang, ox, oy) => {
            const x = Math.cos(ang) * o * w * 0.62;
            const y = Math.sin(ang) * o * h * 0.56;
            return { x: ox + x * cosT - y * sinT, y: oy + x * sinT + y * cosT, z: Math.sin(ang) };
        };

        const drawRing = (b, px, py, r, front) => {
            const thin = b.ring === "thin";
            const layers = thin ? [[1.65, 0.05, 0.35]] : [[1.45, 0.12, 0.55], [1.68, 0.09, 0.4], [1.9, 0.07, 0.5]];
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(thin ? -1.2 : -0.35);
            ctx.scale(1, thin ? 0.32 : 0.3);
            layers.forEach(([k, lw, al]) => {
                ctx.strokeStyle = `rgba(${b.glow},${front ? al + 0.2 : al * 0.7})`;
                ctx.lineWidth = r * lw;
                ctx.beginPath();
                ctx.arc(0, 0, r * k, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
                ctx.stroke();
            });
            ctx.restore();
        };

        const drawMoons = (b, px, py, r, front) => {
            const list = MOONS[b.n];
            if (!list) return;
            list.forEach((m) => {
                const ang = m.a + (t * Math.PI * 2) / m.p;
                const s = Math.sin(ang);
                if ((s >= 0) !== front) return;
                const mx = px + Math.cos(ang) * r * m.d;
                const my = py + s * r * m.d * 0.3;
                ctx.fillStyle = m.c;
                ctx.beginPath();
                ctx.arc(mx, my, Math.max(1.3, r * m.s), 0, Math.PI * 2);
                ctx.fill();
            });
        };

        const drawBody = (b, px, py, r, sx0, sy0) => {
            const dx = sx0 - px;
            const dy = sy0 - py;
            const len = Math.hypot(dx, dy) || 1;
            const lx = dx / len;
            const ly = dy / len;
            const halo = ctx.createRadialGradient(px, py, r * 0.9, px, py, r * 2.2);
            halo.addColorStop(0, `rgba(${b.glow},0.22)`);
            halo.addColorStop(1, `rgba(${b.glow},0)`);
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(px, py, r * 2.2, 0, Math.PI * 2);
            ctx.fill();
            drawMoons(b, px, py, r, false);
            if (b.ring) drawRing(b, px, py, r, false);
            const g = ctx.createRadialGradient(px + lx * r * 0.45, py + ly * r * 0.45, r * 0.1, px, py, r * 1.1);
            g.addColorStop(0, b.c1);
            g.addColorStop(0.6, b.c2);
            g.addColorStop(1, "#02040f");
            ctx.save();
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = g;
            ctx.fillRect(px - r, py - r, r * 2, r * 2);
            if (b.bands) {
                [["rgba(150,90,50,0.45)", -0.55, 0.14], ["rgba(255,240,215,0.35)", -0.3, 0.12], ["rgba(140,80,45,0.5)", -0.05, 0.16], ["rgba(255,235,205,0.3)", 0.22, 0.12], ["rgba(150,95,60,0.4)", 0.48, 0.14]].forEach(([c, o, hh]) => {
                    ctx.fillStyle = c;
                    ctx.fillRect(px - r, py + o * r - (hh * r) / 2, r * 2, hh * r);
                });
                ctx.fillStyle = "rgba(205,85,55,0.75)";
                ctx.beginPath();
                ctx.ellipse(px + Math.sin(t * 0.4) * r * 0.55, py + r * 0.3, r * 0.2, r * 0.11, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            if (b.earth) {
                [[0, -0.2, 0.35, 0.22], [2.1, 0.3, 0.3, 0.2], [3.4, -0.5, 0.2, 0.14]].forEach(([o, yy, ew, eh]) => {
                    const xx = ((t * 0.35 + o) % 4.4) - 2.2;
                    ctx.fillStyle = "rgba(70,170,90,0.75)";
                    ctx.beginPath();
                    ctx.ellipse(px + xx * r * 0.6, py + yy * r, r * ew, r * eh, 0, 0, Math.PI * 2);
                    ctx.fill();
                });
                [[0.8, 0.1, 0.4, 0.1], [2.9, -0.35, 0.35, 0.08]].forEach(([o, yy, ew, eh]) => {
                    const xx = ((t * 0.5 + o) % 4.4) - 2.2;
                    ctx.fillStyle = "rgba(255,255,255,0.4)";
                    ctx.beginPath();
                    ctx.ellipse(px + xx * r * 0.6, py + yy * r, r * ew, r * eh, 0, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
            const sh = ctx.createLinearGradient(px + lx * r, py + ly * r, px - lx * r, py - ly * r);
            sh.addColorStop(0.45, "rgba(0,0,10,0)");
            sh.addColorStop(1, "rgba(0,0,10,0.75)");
            ctx.fillStyle = sh;
            ctx.fillRect(px - r, py - r, r * 2, r * 2);
            ctx.restore();
            if (b.atm) {
                ctx.strokeStyle = `rgba(${b.glow},0.5)`;
                ctx.lineWidth = Math.max(1, r * 0.08);
                ctx.beginPath();
                ctx.arc(px, py, r, 0, Math.PI * 2);
                ctx.stroke();
            }
            if (b.ring) drawRing(b, px, py, r, true);
            drawMoons(b, px, py, r, true);
            if (b.earth) {
                const mx = px + Math.cos(t * 1.6) * r * 2.2;
                const my = py + Math.sin(t * 1.6) * r * 0.7;
                const mg = ctx.createRadialGradient(mx - r * 0.08, my - r * 0.08, 0, mx, my, r * 0.3);
                mg.addColorStop(0, "#f2f2f2");
                mg.addColorStop(1, "#6a6a72");
                ctx.fillStyle = mg;
                ctx.beginPath();
                ctx.arc(mx, my, r * 0.28, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.font = "10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(200,215,255,0.5)";
            ctx.fillText(b.n, px, py + r * (b.ring ? 2 : 1.35) + 10);
        };

        const drawSun = (x, y) => {
            const R = 0.06 * Math.min(w, h);
            const pulse = 1 + Math.sin(t * 1.7) * 0.03;
            const corona = ctx.createRadialGradient(x, y, R * 0.9, x, y, R * 4.2 * pulse);
            corona.addColorStop(0, "rgba(255,190,80,0.55)");
            corona.addColorStop(0.35, "rgba(255,140,40,0.18)");
            corona.addColorStop(1, "rgba(255,100,20,0)");
            ctx.fillStyle = corona;
            ctx.beginPath();
            ctx.arc(x, y, R * 4.2 * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(t * 0.05);
            ctx.strokeStyle = "rgba(255,200,110,0.18)";
            ctx.lineWidth = 2;
            for (let i = 0; i < 14; i += 1) {
                ctx.rotate((Math.PI * 2) / 14);
                ctx.beginPath();
                ctx.moveTo(R * 1.1, 0);
                ctx.lineTo(R * (1.9 + 0.5 * Math.sin(t * 1.3 + i * 1.7)), 0);
                ctx.stroke();
            }
            ctx.restore();
            const body = ctx.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R);
            body.addColorStop(0, "#fffbe0");
            body.addColorStop(0.5, "#ffc94a");
            body.addColorStop(1, "#ff7a1a");
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, R, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = body;
            ctx.fillRect(x - R, y - R, R * 2, R * 2);
            for (let k = 0; k < 7; k += 1) {
                const ang = k * 0.9 + t * 0.08;
                const rr = R * (0.2 + (k % 3) * 0.2);
                ctx.fillStyle = "rgba(255,120,20,0.25)";
                ctx.beginPath();
                ctx.arc(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 0.9, R * 0.18, 0, Math.PI * 2);
                ctx.fill();
            }
            [[0.3, 0.2], [2.4, 0.45]].forEach(([o, rr]) => {
                const ang = o + t * 0.08;
                ctx.fillStyle = "rgba(120,40,0,0.45)";
                ctx.beginPath();
                ctx.arc(x + Math.cos(ang) * R * rr, y + Math.sin(ang) * R * rr, R * 0.07, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.restore();
            ctx.font = "10px sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(255,225,170,0.6)";
            ctx.fillText("Сонце", x, y + R + 14);
        };

        const drawBelt = (ox, oy, front) => {
            belt.forEach((a) => {
                const q = project(a.o, a.a + t * 0.13 * a.s, ox, oy);
                if ((q.z >= 0) !== front) return;
                ctx.fillStyle = `rgba(200,185,165,${a.al})`;
                ctx.fillRect(q.x, q.y, a.sz, a.sz);
            });
        };

        const drawDust = (ox, oy) => {
            dust.forEach((p) => {
                const q = project(p.o, p.a + t * 0.2 * Math.pow(0.25 / p.o, 1.5), ox, oy);
                ctx.fillStyle = `rgba(255,225,185,${p.al})`;
                ctx.fillRect(q.x, q.y + p.jy, p.sz, p.sz);
            });
        };

        const drawNebula = () => {
            const base = Math.max(w, h);
            NEBULA.forEach(([nx, ny, nr, c, al], i) => {
                const x = (nx + Math.sin(t * 0.03 + i) * 0.02) * w;
                const y = (ny + Math.cos(t * 0.025 + i) * 0.02) * h;
                const g = ctx.createRadialGradient(x, y, 0, x, y, nr * base);
                g.addColorStop(0, `rgba(${c},${al})`);
                g.addColorStop(1, `rgba(${c},0)`);
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            });
        };

        const drawMotes = (dt) => {
            const boost = 1 + speed / 40;
            motes.forEach((m) => {
                m.x += (m.vx * m.d * boost * dt) / (w || 1);
                m.y += (m.vy * m.d * dt) / (h || 1);
                if (m.x < -0.02) m.x = 1.02;
                if (m.x > 1.02) m.x = -0.02;
                if (m.y < -0.02) m.y = 1.02;
                if (m.y > 1.02) m.y = -0.02;
                const px = m.x * w - mouse.sx * 30 * m.d;
                const py = m.y * h - mouse.sy * 20 * m.d;
                const a = m.d * 0.4 * (0.6 + 0.4 * Math.sin(t * 0.9 + m.ph));
                ctx.strokeStyle = `rgba(${m.c},${a})`;
                ctx.fillStyle = ctx.strokeStyle;
                if (speed > 150) {
                    ctx.lineWidth = m.sz * 0.7;
                    ctx.beginPath();
                    ctx.moveTo(px, py);
                    ctx.lineTo(px + speed * 0.02 * m.d, py);
                    ctx.stroke();
                } else {
                    ctx.beginPath();
                    ctx.arc(px, py, m.sz * 0.6, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
        };

        const drawSystem = (ox, oy) => {
            const base = Math.min(w, h);
            ctx.strokeStyle = "rgba(150,180,255,0.11)";
            ctx.lineWidth = 1;
            SOLAR.forEach((b) => {
                ctx.beginPath();
                ctx.ellipse(ox, oy, b.o * w * 0.62, b.o * h * 0.56, TILT, 0, Math.PI * 2);
                ctx.stroke();
            });
            const items = SOLAR.map((b) => ({ b, ...project(b.o, b.ph + (t * Math.PI * 2) / b.p, ox, oy) })).sort((a, c) => a.z - c.z);
            const paint = (i) => drawBody(i.b, i.x, i.y, i.b.r * base * (1 + i.z * 0.18), ox, oy);
            drawDust(ox, oy);
            drawBelt(ox, oy, false);
            items.filter((i) => i.z < 0).forEach(paint);
            drawSun(ox, oy);
            drawBelt(ox, oy, true);
            items.filter((i) => i.z >= 0).forEach(paint);
        };

        const render = (now) => {
            if (document.hidden && !reduce) {
                last = now;
                raf = requestAnimationFrame(render);
                return;
            }
            const dt = reduce ? 0 : Math.min(0.05, (now - last) / 1000);
            last = now;
            t += dt;
            const target = busyRef.current ? 900 : 30;
            speed += (target - speed) * Math.min(1, dt * 1.6);
            mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 4);
            mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 4);
            ctx.clearRect(0, 0, w, h);
            drawNebula();
            drawMotes(dt);
            drawSystem(w / 2 - mouse.sx * 14, h * 0.5 - mouse.sy * 10);

            const cx = w / 2 - mouse.sx * 40;
            const cy = h / 2 - mouse.sy * 28;
            const streak = speed > 150;
            ctx.lineCap = "round";
            for (let i = 0; i < stars.length; i += 1) {
                const s = stars[i];
                s.z -= speed * dt;
                if (s.z <= 20) {
                    stars[i] = spawn(true);
                    continue;
                }
                const depth = 1 - s.z / DEPTH;
                const k = DEPTH / s.z;
                const sx = cx + s.x * w * 0.5 * k;
                const sy = cy + s.y * h * 0.5 * k;
                const size = Math.min(2.6, 0.5 + depth * 1.8);
                const alpha = (0.25 + depth * 0.75) * (0.82 + 0.18 * Math.sin(t * 2.4 + s.tw));
                ctx.strokeStyle = `rgba(${s.c},${alpha})`;
                ctx.fillStyle = ctx.strokeStyle;
                if (streak) {
                    const kp = DEPTH / (s.z + speed * 0.05);
                    ctx.lineWidth = size;
                    ctx.beginPath();
                    ctx.moveTo(cx + s.x * w * 0.5 * kp, cy + s.y * h * 0.5 * kp);
                    ctx.lineTo(sx, sy);
                    ctx.stroke();
                } else {
                    ctx.beginPath();
                    ctx.arc(sx, sy, size * 0.6, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            if (!reduce) {
                nextShot -= dt;
                if (nextShot <= 0) {
                    nextShot = rand(2.5, 6);
                    shooters.push({ x: rand(0.25, 1) * w, y: rand(0, 0.45) * h, vx: -rand(700, 1000), vy: rand(250, 400), life: 0 });
                }
                for (let i = shooters.length - 1; i >= 0; i -= 1) {
                    const m = shooters[i];
                    m.life += dt;
                    m.x += m.vx * dt;
                    m.y += m.vy * dt;
                    if (m.life > 0.9) {
                        shooters.splice(i, 1);
                        continue;
                    }
                    const fade = Math.sin((m.life / 0.9) * Math.PI);
                    const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.16, m.y - m.vy * 0.16);
                    g.addColorStop(0, `rgba(255,255,255,${fade})`);
                    g.addColorStop(1, "rgba(120,170,255,0)");
                    ctx.strokeStyle = g;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(m.x, m.y);
                    ctx.lineTo(m.x - m.vx * 0.16, m.y - m.vy * 0.16);
                    ctx.stroke();
                }
                raf = requestAnimationFrame(render);
            }
        };

        const resize = () => {
            const box = canvas.parentElement;
            w = box ? box.clientWidth : window.innerWidth;
            h = box ? box.clientHeight : window.innerHeight;
            canvas.width = Math.max(1, Math.floor(w * dpr));
            canvas.height = Math.max(1, Math.floor(h * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (reduce) render(performance.now());
        };
        const onMove = (e) => {
            mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
            mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
        };

        resize();
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
        if (observer && canvas.parentElement) observer.observe(canvas.parentElement);
        window.addEventListener("pointermove", onMove);
        if (!reduce) raf = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(raf);
            if (observer) observer.disconnect();
            window.removeEventListener("pointermove", onMove);
        };
    }, []);

    return <canvas ref={ref} className="em-space" aria-hidden="true" data-testid="agent-space" />;
}

function Thoughts({ items }) {
    return (
        <div className="em-thoughts" aria-hidden="true" data-testid="agent-thoughts">
            {items.map((t) => (
                <div key={t.id} className="em-thought" style={{ left: `${t.x}%`, top: `${t.y}%`, "--rot": `${t.rot}deg`, "--dx": `${t.dx}px` }}>
                    {t.text}
                </div>
            ))}
        </div>
    );
}

/* у вашому повідомленні картинки показуємо мініатюрою, а вміст файлів ховаємо за міткою */
function UserText({ text }) {
    const re = /\[Зображення: ([^\]|]+) \| ([^\]]+)\]|\[Файл: ([^\]]+)\]\n<<<\n[\s\S]*?\n>>>/g;
    const out = [];
    let last = 0;
    Array.from(text.matchAll(re)).forEach((m, i) => {
        if (m.index > last) out.push(<span key={`t${i}`}>{text.slice(last, m.index)}</span>);
        if (m[1]) {
            out.push(
                <a key={`a${i}`} href={m[2]} target="_blank" rel="noreferrer" className="em-att-img">
                    <img src={m[2]} alt={m[1]} />
                </a>,
            );
        } else {
            out.push(
                <span key={`f${i}`} className="em-att-file">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {m[3]}
                </span>,
            );
        }
        last = m.index + m[0].length;
    });
    if (last < text.length) out.push(<span key="end">{text.slice(last)}</span>);
    return out;
}

function Message({ msg, depth, onPlanChanged }) {
    const mine = msg.role === "user";
    return (
        <div className={`em-msg flex ${mine ? "justify-end" : "justify-start"}`} style={{ "--d": Math.min(depth, 6) }} data-testid={`agent-message-${msg.role}`}>
            <div className={mine ? "max-w-[85%]" : "w-full max-w-[94%]"}>
                {msg.text ? (
                    mine ? (
                        <div className="em-user whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[14px] text-white">
                            <UserText text={msg.text} />
                        </div>
                    ) : (
                        <div className="em-bot rounded-2xl rounded-bl-md border border-border bg-white px-4 py-3">
                            <div className="rich-text text-[14px] leading-relaxed text-foreground/90">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                            </div>
                        </div>
                    )
                ) : null}
                {msg.plan ? <PlanCard key={`${msg.plan.id}-${msg.plan.status}`} plan={msg.plan} onChanged={onPlanChanged} /> : null}
            </div>
        </div>
    );
}

const MAX_FILES = 3;
const IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "gif", "svg", "avif"];
const TEXT_EXT = ["txt", "md", "csv", "json", "html", "xml", "log", "js", "css", "yml", "yaml"];
const MAX_TEXT_CHARS = 20000;

/* картинка потрапляє в Медіа-бібліотеку сайту; у повідомлення йде посилання на неї */
async function uploadImage(file) {
    const form = new FormData();
    form.append("file", file);
    const run = () => api.post("/admin/upload", form);
    try {
        return (await run()).data;
    } catch (err) {
        if (err?.response?.status !== 401) throw err;
        await api.post("/auth/refresh");
        return (await run()).data;
    }
}

async function readAttachment(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (IMAGE_EXT.includes(ext)) {
        if (file.size > 8 * 1024 * 1024) throw new Error(`${file.name}: більше 8 МБ`);
        const res = await uploadImage(file);
        return { id: newId(), kind: "image", name: file.name, url: `${process.env.REACT_APP_BACKEND_URL}${res.url}`, preview: URL.createObjectURL(file) };
    }
    if (TEXT_EXT.includes(ext)) {
        if (file.size > 300 * 1024) throw new Error(`${file.name}: текстовий файл більший за 300 КБ`);
        const raw = await file.text();
        return { id: newId(), kind: "text", name: file.name, content: raw.slice(0, MAX_TEXT_CHARS), truncated: raw.length > MAX_TEXT_CHARS };
    }
    throw new Error(`${file.name}: цей тип не підтримується. Можна картинки (jpg, png, webp, gif, svg, avif) і текстові файли (txt, md, csv, json, html, xml, log)`);
}

function Composer({ busy, onSend }) {
    const [text, setText] = useState("");
    const [voiceLang, setVoiceLang] = useState(() => localStorage.getItem("em_agent_voice_lang") || "uk-UA");
    const taRef = useRef(null);
    const baseRef = useRef("");
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const fileRef = useRef(null);
    const speech = useSpeech(voiceLang, (spoken) => setText(`${baseRef.current}${baseRef.current ? " " : ""}${spoken}`));

    useEffect(() => {
        if (speech.error) toast.error(speech.error);
    }, [speech.error]);

    useEffect(() => {
        localStorage.setItem("em_agent_voice_lang", voiceLang);
    }, [voiceLang]);

    /* поле росте разом із текстом і гортається вниз, щоб було видно останні слова */
    useEffect(() => {
        const ta = taRef.current;
        if (!ta) return;
        ta.style.height = "auto";
        ta.style.height = `${Math.min(ta.scrollHeight, 180)}px`;
        ta.scrollTop = ta.scrollHeight;
    }, [text]);

    const toggleMic = () => {
        if (speech.listening) return speech.stop();
        baseRef.current = text.trim();
        return speech.start();
    };

    const addFiles = async (list) => {
        const incoming = Array.from(list || []);
        if (!incoming.length) return;
        const picked = incoming.slice(0, Math.max(MAX_FILES - files.length, 0));
        if (!picked.length) {
            toast.error(`Можна прикріпити до ${MAX_FILES} файлів за раз`);
            return;
        }
        setUploading(true);
        const results = await Promise.allSettled(picked.map(readAttachment));
        const ready = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
        results.filter((r) => r.status === "rejected").forEach((r) => toast.error(apiErrorText(r.reason)));
        setFiles((prev) => [...prev, ...ready]);
        setUploading(false);
    };

    const submit = () => {
        const value = text.trim();
        if ((!value && files.length === 0) || busy || uploading) return;
        speech.stop();
        const parts = files.map((f) => (f.kind === "image" ? `[Зображення: ${f.name} | ${f.url}]` : `[Файл: ${f.name}]\n<<<\n${f.content}\n>>>`));
        const full = [value || "Ось прикріплені файли.", ...parts].join("\n\n");
        setText("");
        setFiles([]);
        onSend(full);
    };

    return (
        <div className="em-composer border-t border-border p-3">
            {files.length > 0 || uploading ? (
                <div className="em-chips mb-2 flex flex-wrap gap-2" data-testid="agent-attachments">
                    {files.map((f) => (
                        <span key={f.id} className="em-chip">
                            {f.kind === "image" ? <img src={f.preview} alt="" /> : <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />}
                            <span className="em-chip-name">
                                {f.name}
                                {f.truncated ? " (обрізано)" : ""}
                            </span>
                            <button type="button" onClick={() => setFiles((prev) => prev.filter((x) => x.id !== f.id))} aria-label="Прибрати файл">
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                        </span>
                    ))}
                    {uploading ? (
                        <span className="em-chip">
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            Завантажую…
                        </span>
                    ) : null}
                </div>
            ) : null}
            <div className="flex items-end gap-2">
                <div className="flex shrink-0 flex-col items-center gap-1">
                    <button
                        type="button"
                        onClick={toggleMic}
                        disabled={!speech.supported}
                        title={speech.supported ? "Голосовой ввод" : "Голосовой ввод не поддерживается этим браузером — откройте админку в Chrome"}
                        className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                            speech.listening ? "animate-pulse border-red-500 bg-red-500 text-white" : "border-border hover:border-accent hover:text-accent"
                        }`}
                        aria-label={speech.listening ? "Остановить запись" : "Голосовой ввод"}
                        data-testid="agent-voice-button"
                    >
                        {speech.supported ? <Mic className="h-5 w-5" aria-hidden="true" /> : <MicOff className="h-5 w-5" aria-hidden="true" />}
                    </button>
                    <button
                        type="button"
                        onClick={() => setVoiceLang((l) => (l === "ru-RU" ? "uk-UA" : "ru-RU"))}
                        disabled={speech.listening}
                        className="text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground hover:text-accent"
                        title="Язык распознавания речи"
                        data-testid="agent-voice-lang-button"
                    >
                        {voiceLang === "ru-RU" ? "RU" : "UA"}
                    </button>
                </div>
                <textarea
                    ref={taRef}
                    data-listening={speech.listening ? "1" : "0"}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            submit();
                        }
                    }}
                    onPaste={(e) => {
                        const pasted = Array.from(e.clipboardData?.files || []);
                        if (pasted.length) {
                            e.preventDefault();
                            addFiles(pasted);
                        }
                    }}
                    rows={2}
                    placeholder={speech.listening ? "Говорите — текст появится здесь…" : "Напишите задачу или нажмите на микрофон"}
                    className="min-h-[52px] flex-1 resize-none rounded-2xl border border-border bg-white px-4 py-3 text-[14px] outline-none transition-colors focus:border-accent"
                    data-testid="agent-chat-input"
                />
                <input
                    ref={fileRef}
                    type="file"
                    multiple
                    accept="image/*,.txt,.md,.csv,.json,.html,.xml,.log,.js,.css,.yml,.yaml"
                    className="hidden"
                    onChange={(e) => {
                        addFiles(e.target.files);
                        e.target.value = "";
                    }}
                    data-testid="agent-file-input"
                />
                <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={busy || uploading}
                    title="Прикріпити картинку або текстовий файл"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
                    aria-label="Прикріпити файл"
                    data-testid="agent-attach-button"
                >
                    <Paperclip className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={submit}
                    disabled={busy || uploading || (!text.trim() && files.length === 0)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    aria-label="Отправить"
                    data-testid="agent-chat-send-button"
                >
                    {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
                </button>
            </div>
            {!speech.supported ? (
                <p className="mt-2 text-[12px] text-muted-foreground" data-testid="agent-voice-unsupported">
                    Голосовой ввод работает во встроенной диктовке браузера — откройте админку в Chrome (компьютер или Android).
                </p>
            ) : null}
        </div>
    );
}

export default function AgentChat({ onActivity }) {
    const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY) || newId());
    const [sessions, setSessions] = useState([]);
    const [messages, setMessages] = useState([]);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState("");
    const [thoughts, setThoughts] = useState([]);
    const [full, setFull] = useState(() => localStorage.getItem(FULL_KEY) === "1");
    const [free, setFree] = useState(() => localStorage.getItem(FREE_KEY) !== "0");
    const [box, setBox] = useState(loadBox);
    const floating = free && !full;

    useEffect(() => {
        localStorage.setItem(FREE_KEY, free ? "1" : "0");
    }, [free]);
    useEffect(() => {
        localStorage.setItem(BOX_KEY, JSON.stringify(box));
    }, [box]);
    useEffect(() => {
        const onResize = () => setBox((b) => clampBox(b));
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    /* повний екран: блокуємо прокрутку сторінки, Esc — вихід */
    useEffect(() => {
        localStorage.setItem(FULL_KEY, full ? "1" : "0");
        if (!full) return undefined;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.body.classList.add("em-chat-full");
        const onKey = (e) => {
            if (e.key === "Escape") setFull(false);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prev;
            document.body.classList.remove("em-chat-full");
            window.removeEventListener("keydown", onKey);
        };
    }, [full]);
    const endRef = useRef(null);
    const statusRef = useRef("");
    const rootRef = useRef(null);

    /* прокрутка колесом миші над будь-якою частиною чату: верхня смуга, проміжки між бульбашками, поле вводу */
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;
        const onWheel = (e) => {
            if (e.ctrlKey || (e.target.closest && e.target.closest("textarea, select"))) return;
            const sc = root.querySelector(".em-scroll");
            if (!sc || sc.scrollHeight <= sc.clientHeight) return;
            const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? sc.clientHeight : 1;
            const dy = e.deltaY * unit;
            const before = sc.scrollTop;
            if (!sc.contains(e.target)) {
                e.preventDefault();
                sc.scrollTop = before + dy;
                return;
            }
            /* всередині області повідомлень прокручує браузер; якщо не зрушило, докручуємо самі */
            setTimeout(() => {
                if (sc.scrollTop === before) sc.scrollTop = before + dy;
            }, 100);
        };
        root.addEventListener("wheel", onWheel, { passive: false });
        return () => root.removeEventListener("wheel", onWheel);
    }, []);

    /* зміна розміру вікна чату: тягнемо за кутовий язичок, подвійний клік — скинути */
    const startResize = (e) => {
        const el = rootRef.current;
        if (!el || full) return;
        e.preventDefault();
        if (floating) {
            const start = { w: box.w, h: box.h, x: box.x, y: box.y, sx: e.clientX, sy: e.clientY };
            const prevSel = document.body.style.userSelect;
            document.body.style.userSelect = "none";
            const moveF = (ev) =>
                setBox((b) => ({
                    ...b,
                    w: clampNum(start.w + ev.clientX - start.sx, 320, window.innerWidth - start.x - 8),
                    h: clampNum(start.h + ev.clientY - start.sy, 320, window.innerHeight - start.y - 8),
                }));
            const upF = () => {
                document.body.style.userSelect = prevSel;
                window.removeEventListener("pointermove", moveF);
                window.removeEventListener("pointerup", upF);
                window.removeEventListener("pointercancel", upF);
            };
            window.addEventListener("pointermove", moveF);
            window.addEventListener("pointerup", upF);
            window.addEventListener("pointercancel", upF);
            return;
        }
        const rect = el.getBoundingClientRect();
        const sx = e.clientX;
        const sy = e.clientY;
        const maxW = el.parentElement ? el.parentElement.clientWidth : window.innerWidth;
        const prevSelect = document.body.style.userSelect;
        document.body.style.userSelect = "none";
        const move = (ev) => {
            const nextH = Math.min(Math.max(rect.height + ev.clientY - sy, 440), window.innerHeight * 3);
            const nextW = Math.min(Math.max(rect.width + ev.clientX - sx, 360), maxW);
            el.style.height = `${nextH}px`;
            el.style.width = `${nextW}px`;
        };
        const up = () => {
            document.body.style.userSelect = prevSelect;
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
    };
    /* перетягування чату мишкою або пальцем за верхню смугу */
    const startDrag = (e) => {
        if (!floating || (e.button !== undefined && e.button !== 0)) return;
        if (e.target.closest("button, select, option, input, textarea, a")) return;
        e.preventDefault();
        const start = { x: box.x, y: box.y, sx: e.clientX, sy: e.clientY };
        const prevSel = document.body.style.userSelect;
        document.body.style.userSelect = "none";
        const moveD = (ev) => setBox((b) => clampBox({ ...b, x: start.x + ev.clientX - start.sx, y: start.y + ev.clientY - start.sy }));
        const upD = () => {
            document.body.style.userSelect = prevSel;
            window.removeEventListener("pointermove", moveD);
            window.removeEventListener("pointerup", upD);
            window.removeEventListener("pointercancel", upD);
        };
        window.addEventListener("pointermove", moveD);
        window.addEventListener("pointerup", upD);
        window.addEventListener("pointercancel", upD);
    };
    const resetSize = () => {
        if (floating) {
            setBox(defaultBox());
            return;
        }
        const el = rootRef.current;
        if (!el) return;
        el.style.height = "";
        el.style.width = "";
    };

    const addThought = useCallback((text) => {
        if (!text) return;
        const id = `${Date.now()}-${Math.random()}`;
        const item = { id, text, x: rand(3, 72), y: rand(10, 78), rot: rand(-4, 4), dx: rand(-40, 40) };
        setThoughts((prev) => [...prev.slice(-7), item]);
        setTimeout(() => setThoughts((prev) => prev.filter((t) => t.id !== id)), 5200);
    }, []);

    const msgCacheRef = useRef({});
    const sessionsLoadedRef = useRef(false);

    const load = useCallback(async ({ refreshSessions = false } = {}) => {
        const cached = msgCacheRef.current[sessionId];
        if (cached) {
            setMessages(cached);
        }
        const shouldFetchSessions = refreshSessions || !sessionsLoadedRef.current;
        const [msgs, list] = await Promise.all([
            agentApi("get", `/sessions/${sessionId}/messages?limit=120`),
            shouldFetchSessions ? agentApi("get", "/sessions") : Promise.resolve(null),
        ]);
        msgCacheRef.current[sessionId] = msgs;
        setMessages(msgs);
        if (Array.isArray(list)) {
            sessionsLoadedRef.current = true;
            setSessions(list);
        }
        onActivity?.();
    }, [sessionId, onActivity]);

    useEffect(() => {
        localStorage.setItem(SESSION_KEY, sessionId);
        load({ refreshSessions: !sessionsLoadedRef.current }).catch(() => toast.error("Не удалось загрузить диалог"));
    }, [sessionId, load]);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, status]);

    /* пока агент работає, його поточна думка час від часу спливає в новому місці екрана */
    useEffect(() => {
        if (!busy) return undefined;
        const timer = setInterval(() => addThought(statusRef.current), 2600);
        return () => clearInterval(timer);
    }, [busy, addThought]);

    const send = async (text) => {
        setBusy(true);
        setStatus("Думаю…");
        statusRef.current = "Думаю…";
        addThought("Думаю…");
        const draftId = `draft-${Date.now()}`;
        setMessages((prev) => [...prev, { id: `u-${draftId}`, role: "user", text }, { id: draftId, role: "assistant", text: "" }]);
        const patch = (fn) => setMessages((prev) => prev.map((m) => (m.id === draftId ? fn(m) : m)));
        let acc = "";
        let lastLen = 0;
        try {
            await runChat({ session_id: sessionId, text }, (ev) => {
                if (ev.type === "delta") {
                    setStatus("");
                    statusRef.current = "";
                    acc += ev.text;
                    if (acc.length - lastLen > 140) {
                        lastLen = acc.length;
                        addThought(snippet(acc));
                    }
                    patch((m) => ({ ...m, text: m.text + ev.text }));
                } else if (ev.type === "status") {
                    setStatus(`${ev.text}…`);
                    statusRef.current = `${ev.text}…`;
                    addThought(`${ev.text}…`);
                } else if (ev.type === "plan") patch((m) => ({ ...m, plan: ev.plan }));
                else if (ev.type === "error") toast.error(ev.text);
            });
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setBusy(false);
            setStatus("");
            statusRef.current = "";
            const hadSession = sessions.some((s) => s.id === sessionId);
            load({ refreshSessions: !hadSession }).catch(() => {});
        }
    };

    return (
        <div
            ref={rootRef}
            className={`em-chat flex flex-col ${floating ? "em-free" : `admin-card overflow-hidden ${full ? "em-full" : "h-[calc(100vh-320px)] min-h-[440px]"}`} ${busy ? "em-warp" : ""}`}
            style={floating ? { left: box.x, top: box.y, width: box.w, height: box.h } : undefined}
            data-testid="agent-chat"
        >
            {floating ? null : <SpaceCanvas busy={busy} />}
            <Thoughts items={thoughts} />
            <div className="em-head flex flex-wrap items-center gap-2.5 border-b border-border px-4 py-2.5" onPointerDown={startDrag}>
                {floating ? (
                    <span className="em-grip" title="Тягніть за цю смугу, щоб перемістити чат" aria-hidden="true">
                        <GripHorizontal className="h-5 w-5" />
                    </span>
                ) : null}
                {full ? null : (
                    <button
                        type="button"
                        onClick={() => setFree((v) => !v)}
                        className="em-free-btn inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[12.5px] font-semibold transition-colors hover:border-accent hover:text-accent"
                        title={free ? "Повернути чат у вікно на сторінці" : "Зробити чат вільним: його можна пересувати мишкою"}
                        data-testid="agent-free-button"
                    >
                        <Move className="h-4 w-4" aria-hidden="true" />
                        {free ? "Закріпити" : "Вільно"}
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => setFull((v) => !v)}
                    className="em-fs-btn inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[12.5px] font-semibold transition-colors hover:border-accent hover:text-accent"
                    title={full ? "Свернуть (Esc)" : "На весь экран"}
                    data-testid="agent-fullscreen-button"
                >
                    {full ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
                    {full ? "Свернуть" : "На весь экран"}
                </button>
                <select
                    value={sessionId}
                    onChange={(e) => setSessionId(e.target.value)}
                    disabled={busy}
                    className="min-w-0 max-w-full flex-1 truncate rounded-lg border border-border bg-white px-3 py-2 text-[13px] text-foreground outline-none focus:border-accent"
                    aria-label="Диалог"
                    data-testid="agent-session-select"
                >
                    {sessions.some((s) => s.id === sessionId) ? null : <option value={sessionId}>Новый диалог</option>}
                    {sessions.map((s) => (
                        <option key={s.id} value={s.id}>
                            {fmtDateTime(s.updated_at)} — {s.title}
                        </option>
                    ))}
                </select>
                <button
                    type="button"
                    onClick={() => setSessionId(newId())}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[12.5px] font-semibold transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                    data-testid="agent-new-chat-button"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Новый диалог
                </button>
            </div>

            <div className="em-scroll flex-1 space-y-4 overflow-y-auto p-4" data-testid="agent-chat-messages">
                {messages.length === 0 ? (
                    <div className="em-empty mx-auto max-w-xl py-6 text-center" data-testid="agent-chat-empty">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                            <Bot className="h-7 w-7" aria-hidden="true" />
                        </span>
                        <p className="mt-4 font-serif text-2xl font-medium">Чем помочь?</p>
                        <p className="mt-1.5 text-[13.5px] text-muted-foreground">
                            Я читаю сайт, SEO и конкурентов и предлагаю план. Менять что-либо буду только после вашего «можно» или «поехали».
                        </p>
                        <div className="mt-5 grid gap-2 text-left">
                            {SUGGESTIONS.map((s, i) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => send(s)}
                                    disabled={busy}
                                    className="rounded-xl border border-border px-4 py-3 text-[13.5px] transition-all hover:border-accent hover:text-accent"
                                    data-testid={`agent-suggestion-${i}`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map((m, i) => <Message key={m.id} msg={m} depth={messages.length - 1 - i} onPlanChanged={load} />)
                )}
                {status ? (
                    <p className="flex items-center gap-2 text-[13px] text-muted-foreground" data-testid="agent-chat-status">
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        {status}
                    </p>
                ) : null}
                <div ref={endRef} />
            </div>

            <Composer busy={busy} onSend={send} />
            {full ? null : (
                <div
                    className="em-resize"
                    onPointerDown={startResize}
                    onDoubleClick={resetSize}
                    title="Потягніть, щоб змінити розмір. Подвійний клік — стандартний розмір"
                    role="separator"
                    aria-label="Змінити розмір вікна чату"
                    data-testid="agent-resize-handle"
                />
            )}
        </div>
    );
}
