import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const REDUCED = typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

const ACTIONS = ["walk", "jump", "wave", "wash", "eat"];

function armPose(action) {
    switch (action) {
        case "wave":
            return { rotate: [-150, -110, -150], repeat: Infinity, duration: 0.7 };
        case "wash":
            return { rotate: [-45, -75, -45], repeat: Infinity, duration: 0.55 };
        case "eat":
            return { rotate: [-10, -125, -10], repeat: Infinity, duration: 1.1 };
        case "walk":
            return { rotate: [-25, 25, -25], repeat: Infinity, duration: 0.6 };
        case "jump":
            return { rotate: [-140, -140], repeat: 0, duration: 0.3 };
        default:
            return { rotate: 0, repeat: 0, duration: 0.3 };
    }
}

function BlogDanceCharacter() {
    return (
        <motion.div
            className="pointer-events-none absolute bottom-0 right-0 h-[52px] w-[30px] overflow-hidden"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            data-testid="tile-character-blog"
            aria-hidden="true"
        >
            <img
                src="/admin/tile-blog-dance.gif"
                alt=""
                className="h-full w-full object-contain object-bottom drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]"
                style={{ mixBlendMode: "multiply" }}
                draggable={false}
            />
        </motion.div>
    );
}

export default function TileCharacter({ ckey, seed = 0, suit = "#0078D7" }) {
    if (ckey === "blog") {
        return <BlogDanceCharacter />;
    }

    const [action, setAction] = useState("idle");

    useEffect(() => {
        if (REDUCED) {
            setAction("wave");
            return undefined;
        }
        let i = seed % ACTIONS.length;
        setAction(ACTIONS[i]);
        let t;
        const next = () => {
            i = (i + 1 + Math.floor(Math.random() * 2)) % ACTIONS.length;
            setAction(ACTIONS[i]);
            t = setTimeout(next, 2600 + Math.random() * 2400);
        };
        t = setTimeout(next, 900 + seed * 650);
        return () => clearTimeout(t);
    }, [seed]);

    const walking = action === "walk";
    const jumping = action === "jump";
    const arm = armPose(action);

    return (
        <motion.div
            className="pointer-events-none absolute right-0.5 top-0 h-11 w-9"
            initial={false}
            animate={
                REDUCED
                    ? {}
                    : walking
                      ? { x: [0, -34, 0], y: [0, -1.5, 0] }
                      : jumping
                        ? { y: [0, -16, 0, -12, 0], scaleY: [1, 1.06, 0.9, 1.04, 1] }
                        : { x: 0, y: 0, scaleY: 1 }
            }
            transition={
                walking
                    ? { x: { duration: 3.4, repeat: Infinity, ease: "linear" }, y: { duration: 0.42, repeat: Infinity } }
                    : jumping
                      ? { duration: 1.5, repeat: Infinity, ease: "easeOut" }
                      : { duration: 0.25 }
            }
            data-testid={`tile-character-${ckey}`}
            data-action={action}
            aria-hidden="true"
        >
            <svg viewBox="0 0 40 48" className="h-full w-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]">
                {/* cape */}
                <motion.path
                    d="M14 16 L26 16 L30 40 L10 40 Z"
                    fill={suit}
                    opacity="0.55"
                    initial={false}
                    animate={walking || jumping ? { skewX: [-4, 6, -4] } : { skewX: 0 }}
                    transition={{ duration: 0.8, repeat: walking || jumping ? Infinity : 0 }}
                    style={{ transformOrigin: "20px 16px" }}
                />
                {/* legs */}
                <motion.rect
                    x="15"
                    y="30"
                    width="4.6"
                    height="11"
                    rx="2.3"
                    fill="#2B3440"
                    initial={false}
                    animate={walking ? { rotate: [22, -22, 22] } : jumping ? { rotate: 18 } : { rotate: 0 }}
                    transition={walking ? { duration: 0.42, repeat: Infinity } : { duration: 0.25 }}
                    style={{ transformOrigin: "17px 31px" }}
                />
                <motion.rect
                    x="20.5"
                    y="30"
                    width="4.6"
                    height="11"
                    rx="2.3"
                    fill="#232B36"
                    initial={false}
                    animate={walking ? { rotate: [-22, 22, -22] } : jumping ? { rotate: -14 } : { rotate: 0 }}
                    transition={walking ? { duration: 0.42, repeat: Infinity } : { duration: 0.25 }}
                    style={{ transformOrigin: "23px 31px" }}
                />
                {/* body */}
                <rect x="13" y="17" width="14" height="15" rx="6" fill={suit} />
                <circle cx="20" cy="23.5" r="2.6" fill="rgba(255,255,255,0.85)" />
                {/* left arm (swings when walking) */}
                <motion.rect
                    x="9.5"
                    y="18"
                    width="4.2"
                    height="10"
                    rx="2.1"
                    fill={suit}
                    initial={false}
                    animate={
                        action === "wash"
                            ? { rotate: [45, 75, 45] }
                            : walking
                              ? { rotate: [25, -25, 25] }
                              : jumping
                                ? { rotate: 140 }
                                : { rotate: 8 }
                    }
                    transition={action === "wash" ? { duration: 0.55, repeat: Infinity } : walking ? { duration: 0.42, repeat: Infinity } : { duration: 0.25 }}
                    style={{ transformOrigin: "12px 19px" }}
                />
                {/* right arm (main actor) */}
                <motion.rect
                    x="26.3"
                    y="18"
                    width="4.2"
                    height="10"
                    rx="2.1"
                    fill={suit}
                    initial={false}
                    animate={{ rotate: arm.rotate }}
                    transition={{ duration: arm.duration, repeat: arm.repeat, ease: "easeInOut" }}
                    style={{ transformOrigin: "28px 19px" }}
                />
                {/* food in hand while eating */}
                {action === "eat" ? (
                    <motion.circle
                        cx="30"
                        cy="16"
                        r="2.4"
                        fill="#FDE68A"
                        stroke="#B45309"
                        strokeWidth="0.8"
                        initial={false}
                        animate={{ cy: [16, 8, 16] }}
                        transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                    />
                ) : null}
                {/* soap bubbles while washing hands */}
                {action === "wash" ? (
                    <>
                        {[0, 1, 2].map((b) => (
                            <motion.circle
                                key={b}
                                cx={14 + b * 5}
                                cy={30}
                                r={1.4 + b * 0.3}
                                fill="rgba(255,255,255,0.9)"
                                initial={{ opacity: 0, cy: 30 }}
                                animate={{ opacity: [0, 1, 0], cy: [30, 20 - b * 3] }}
                                transition={{ duration: 1.2, repeat: Infinity, delay: b * 0.35 }}
                            />
                        ))}
                    </>
                ) : null}
                {/* head */}
                <circle cx="20" cy="10" r="8" fill="#F5D7B8" />
                {/* mask band */}
                <path d="M12 8 Q20 4.5 28 8 L28 11 Q20 8.5 12 11 Z" fill={suit} />
                <circle cx="16.8" cy="9.6" r="1.15" fill="#fff" />
                <circle cx="23.2" cy="9.6" r="1.15" fill="#fff" />
                {/* smile */}
                <path d="M17.5 13.4 Q20 15 22.5 13.4" stroke="#8a5a33" strokeWidth="0.9" fill="none" strokeLinecap="round" />
                {/* hair tuft */}
                <path d="M15 4.5 Q20 0.5 25 4.5 Q20 3 15 4.5 Z" fill="#3B2F2F" />
            </svg>
        </motion.div>
    );
}
