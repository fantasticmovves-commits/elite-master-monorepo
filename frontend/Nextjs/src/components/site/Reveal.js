"use client";

import { motion } from "framer-motion";

export const EASE = [0.16, 1, 0.3, 1];

export default function Reveal({ children, delay = 0, className = "", y = 30, ...rest }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, delay, ease: EASE }}
            {...rest}
        >
            {children}
        </motion.div>
    );
}

export function SectionHead({ eyebrow, title, center = false }) {
    return (
        <div className={center ? "text-center" : ""}>
            {eyebrow ? (
                <Reveal>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{eyebrow}</p>
                </Reveal>
            ) : null}
            <Reveal delay={0.08}>
                <h2 className="mt-4 font-serif text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl text-balance">
                    {title}
                </h2>
            </Reveal>
        </div>
    );
}
