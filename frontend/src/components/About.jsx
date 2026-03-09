import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Award, Users, Factory, TrendingUp } from 'lucide-react';
import './About.css';

const highlights = [
    { icon: <Factory size={24} />, title: 'Modern Facility', desc: 'State-of-the-art manufacturing unit in Tirupur' },
    { icon: <Users size={24} />, title: 'Expert Team', desc: 'Skilled professionals with decades of textile experience' },
    { icon: <Award size={24} />, title: 'Quality First', desc: 'Rigorous quality checks at every production stage' },
    { icon: <TrendingUp size={24} />, title: 'Scalable', desc: 'From small batches to large-scale bulk production' },
];

export default function About() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"]
    });
    const y = useTransform(scrollYProgress, [0, 1], [100, -100]);

    return (
        <section id="about" className="about section-padding" ref={ref}>
            <motion.div className="about__bg-accent" style={{ y }} />
            <div className="container">
                <div className="about__grid">
                    <motion.div
                        className="about__visual"
                        initial={{ opacity: 0, x: -50 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="about__image-wrapper">
                            <img
                                src="https://images.unsplash.com/photo-1621607903818-f35e6f7a6098?w=1080&q=80"
                                alt="Johi Apparels Factory Floor - Manufacturing Excellence"
                                className="about__image"
                            />
                            <div className="about__image-overlay" />
                            <motion.div
                                className="about__experience-badge"
                                animate={{ rotate: [0, 360] }}
                                transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
                            >
                                <svg viewBox="0 0 120 120" className="about__experience-svg">
                                    <defs>
                                        <path id="circlePath" d="M 60, 60 m -45, 0 a 45,45 0 1,1 90,0 a 45,45 0 1,1 -90,0" />
                                    </defs>
                                    <text fill="#C9A96E" fontSize="11" fontWeight="600" letterSpacing="3">
                                        <textPath href="#circlePath">• SINCE 2019 • TIRUPUR • QUALITY •</textPath>
                                    </text>
                                </svg>
                                <span className="about__experience-number">7+</span>
                            </motion.div>
                        </div>
                    </motion.div>

                    <motion.div
                        className="about__content"
                        initial={{ opacity: 0, x: 50 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <span className="section-label">Our Story</span>
                        <h2 className="section-title">
                            A Legacy of <span className="text-gradient">Excellence</span> in Textile Manufacturing
                        </h2>
                        <p className="about__text">
                            Founded in 2019, Johi Apparels has rapidly grown into a trusted name in Tirupur's
                            thriving textile industry. Located at Dharapuram Road, Perichipalayam, our manufacturing
                            facility combines cutting-edge technology with the region's rich textile heritage.
                        </p>
                        <p className="about__text">
                            We specialize in manufacturing premium T-shirts and readymade garments, serving clients
                            across India and beyond. Our commitment to quality, timely delivery, and competitive
                            pricing has made us a preferred partner for businesses of all sizes.
                        </p>

                        <div className="about__highlights">
                            {highlights.map((item, i) => (
                                <motion.div
                                    className="about__highlight"
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                                    transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                                >
                                    <div className="about__highlight-icon">{item.icon}</div>
                                    <div>
                                        <h4 className="about__highlight-title">{item.title}</h4>
                                        <p className="about__highlight-desc">{item.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
