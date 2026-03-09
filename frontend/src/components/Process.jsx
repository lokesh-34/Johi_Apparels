import { motion, useInView, useScroll, useTransform, useSpring } from 'framer-motion';
import { useRef } from 'react';
import './Process.css';

const steps = [
    {
        number: '01',
        title: 'Design & Consultation',
        desc: 'We collaborate with you to understand your requirements, preferred fabrics, colors, and design specifications.',
        icon: '✏️',
    },
    {
        number: '02',
        title: 'Fabric Sourcing',
        desc: 'We source the finest quality fabrics from Tirupur\'s renowned textile ecosystem, ensuring consistency and durability.',
        icon: '🧶',
    },
    {
        number: '03',
        title: 'Cutting & Stitching',
        desc: 'Precision cutting and expert stitching by our skilled tailors using advanced machinery for perfect fit and finish.',
        icon: '✂️',
    },
    {
        number: '04',
        title: 'Printing & Finishing',
        desc: 'High-quality printing, embroidery, or finishing touches are applied to bring your design to life beautifully.',
        icon: '🎨',
    },
    {
        number: '05',
        title: 'Quality Control',
        desc: 'Every garment undergoes rigorous multi-stage quality inspection to meet international standards.',
        icon: '✅',
    },
    {
        number: '06',
        title: 'Packaging & Delivery',
        desc: 'Professional packaging with custom branding and timely delivery to your doorstep, anywhere in India.',
        icon: '📦',
    },
];

export default function Process() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    // Scroll progress for the timeline
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"]
    });

    // Smooth spring animation for timeline progress
    const scaleY = useSpring(useTransform(scrollYProgress, [0, 0.9], [0, 1]), {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    // Parallax effect for background
    const yBg = useTransform(scrollYProgress, [0, 1], [0, -100]);

    return (
        <section id="process" className="process section-padding" ref={ref}>
            <motion.div className="process__bg-glow" style={{ y: yBg }} />
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">How We Work</span>
                    <h2 className="section-title">
                        Our Manufacturing <span className="text-gradient">Process</span>
                    </h2>
                    <p className="section-desc">
                        From concept to creation—every step is meticulously executed for perfection
                    </p>
                </motion.div>

                <div className="process__timeline">
                    <motion.div
                        className="process__line"
                        style={{ scaleY }}
                    />
                    {steps.map((step, i) => {
                        const stepRef = useRef(null);
                        const stepInView = useInView(stepRef, {
                            once: false,
                            margin: '-20%',
                            amount: 0.5
                        });

                        return (
                            <motion.div
                                ref={stepRef}
                                className={`process__step ${i % 2 === 0 ? 'process__step--left' : 'process__step--right'}`}
                                key={i}
                                initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                                animate={isInView ? { opacity: 1, x: 0 } : {}}
                                transition={{ duration: 0.6, delay: 0.2 + i * 0.12 }}
                            >
                                <motion.div
                                    className="process__step-dot"
                                    animate={{
                                        scale: stepInView ? [1, 1.3, 1] : 1,
                                        backgroundColor: stepInView ? '#C9A96E' : 'rgba(201, 169, 110, 0.3)'
                                    }}
                                    transition={{ duration: 0.5 }}
                                >
                                    <motion.span
                                        className="process__step-icon"
                                        animate={{
                                            rotate: stepInView ? [0, 360] : 0,
                                            scale: stepInView ? [1, 1.2, 1] : 1
                                        }}
                                        transition={{ duration: 0.6 }}
                                    >
                                        {step.icon}
                                    </motion.span>
                                </motion.div>
                                <motion.div
                                    className="process__step-card"
                                    animate={{
                                        scale: stepInView ? 1 : 0.95,
                                        opacity: stepInView ? 1 : 0.7
                                    }}
                                    transition={{ duration: 0.4 }}
                                    whileHover={{
                                        scale: 1.05,
                                        y: -5,
                                        transition: { duration: 0.2 }
                                    }}
                                >
                                    <motion.span
                                        className="process__step-number"
                                        animate={{
                                            color: stepInView ? '#C9A96E' : 'rgba(201, 169, 110, 0.5)'
                                        }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {step.number}
                                    </motion.span>
                                    <h3 className="process__step-title">{step.title}</h3>
                                    <p className="process__step-desc">{step.desc}</p>
                                    <motion.div
                                        className="process__step-progress"
                                        initial={{ width: 0 }}
                                        animate={{ width: stepInView ? '100%' : '0%' }}
                                        transition={{ duration: 0.8, delay: 0.2 }}
                                    />
                                </motion.div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
