import { motion, useScroll, useTransform } from 'framer-motion';
import { HiArrowDown } from 'react-icons/hi';
import { FiPlay } from 'react-icons/fi';
import './Hero.css';

export default function Hero() {
    const { scrollY } = useScroll();
    const y = useTransform(scrollY, [0, 500], [0, 150]);
    const opacity = useTransform(scrollY, [0, 300], [1, 0]);
    const scale = useTransform(scrollY, [0, 300], [1, 0.9]);

    return (
        <section id="home" className="hero">
            {/* Background Elements */}
            <div className="hero__bg">
                <div className="hero__bg-gradient" />
                <div className="hero__bg-pattern" />
                <div className="hero__bg-glow hero__bg-glow--1" />
                <div className="hero__bg-glow hero__bg-glow--2" />
                <div className="hero__bg-lines">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="hero__bg-line" style={{ left: `${20 + i * 15}%` }} />
                    ))}
                </div>
            </div>

            <div className="hero__container container">
                <motion.div
                    className="hero__content"
                    style={{ opacity, scale }}
                >
                    <motion.div
                        className="hero__badge"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <span className="hero__badge-dot" />
                        <span>Established 2019 • Tirupur, Tamil Nadu</span>
                    </motion.div>

                    <motion.h1
                        className="hero__title"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                    >
                        Crafting
                        <span className="hero__title-accent"> Premium</span>
                        <br />
                        Apparel with
                        <span className="hero__title-italic"> Passion</span>
                    </motion.h1>

                    <motion.p
                        className="hero__desc"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.5 }}
                    >
                        From Tirupur's textile hub, Johi Apparels delivers world-class T-shirts and readymade
                        garments. We combine traditional craftsmanship with modern manufacturing to create
                        apparel that stands out.
                    </motion.p>

                    <motion.div
                        className="hero__actions"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.7 }}
                    >
                        <motion.a
                            href="#contact"
                            className="hero__btn hero__btn--primary"
                            whileHover={{ scale: 1.05, boxShadow: '0 8px 40px rgba(201,169,110,0.3)' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => { e.preventDefault(); document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' }); }}
                        >
                            Request a Quote
                            <span className="hero__btn-arrow">→</span>
                        </motion.a>
                        <motion.a
                            href="#about"
                            className="hero__btn hero__btn--outline"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => { e.preventDefault(); document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' }); }}
                        >
                            <FiPlay className="hero__btn-icon" />
                            Discover More
                        </motion.a>
                    </motion.div>

                    <motion.div
                        className="hero__stats"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.9 }}
                    >
                        {[
                            { value: '7+', label: 'Years Experience' },
                            { value: '500+', label: 'Happy Clients' },
                            { value: '1M+', label: 'Garments Produced' },
                            { value: '100%', label: 'Quality Assured' },
                        ].map((stat, i) => (
                            <div className="hero__stat" key={i}>
                                <span className="hero__stat-value">{stat.value}</span>
                                <span className="hero__stat-label">{stat.label}</span>
                            </div>
                        ))}
                    </motion.div>
                </motion.div>

                <motion.div
                    className="hero__visual"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    style={{ y }}
                >
                    <div className="hero__visual-frame">
                        <div className="hero__visual-image">
                            <img
                                src="https://images.unsplash.com/photo-1558769132-cb1aea8f6b2d?w=1080&q=80"
                                alt="Johi Apparels Premium T-Shirt Manufacturing"
                                loading="eager"
                            />
                        </div>
                        <div className="hero__visual-accent" />
                        <div className="hero__visual-border" />
                        <motion.div
                            className="hero__visual-tag"
                            animate={{ y: [0, -8, 0] }}
                            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                        >
                            <span className="hero__visual-tag-icon">✦</span>
                            Premium Quality
                        </motion.div>
                    </div>
                </motion.div>
            </div>

            <motion.a
                href="#about"
                className="hero__scroll"
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                onClick={(e) => { e.preventDefault(); document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' }); }}
            >
                <HiArrowDown size={20} />
                <span>Scroll</span>
            </motion.a>
        </section>
    );
}
