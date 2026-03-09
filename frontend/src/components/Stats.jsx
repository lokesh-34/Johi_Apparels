import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { useRef, useEffect } from 'react';
import { Users, Package, Award, Smile } from 'lucide-react';
import './Stats.css';

const stats = [
    {
        icon: <Users size={32} />,
        end: 500,
        suffix: '+',
        label: 'Happy Clients',
        color: '#3498db'
    },
    {
        icon: <Package size={32} />,
        end: 50000,
        suffix: '+',
        label: 'Orders Delivered',
        color: '#2ecc71'
    },
    {
        icon: <Award size={32} />,
        end: 7,
        suffix: '+',
        label: 'Years Experience',
        color: '#C9A96E'
    },
    {
        icon: <Smile size={32} />,
        end: 98,
        suffix: '%',
        label: 'Satisfaction Rate',
        color: '#e74c3c'
    }
];

function Counter({ end }) {
    const ref = useRef(null);
    const motionValue = useMotionValue(0);
    const springValue = useSpring(motionValue, {
        damping: 60,
        stiffness: 100
    });
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    useEffect(() => {
        if (isInView) {
            motionValue.set(end);
        }
    }, [isInView, end, motionValue]);

    useEffect(() => {
        springValue.on('change', (latest) => {
            if (ref.current) {
                ref.current.textContent = Math.floor(latest).toLocaleString();
            }
        });
    }, [springValue]);

    return (
        <span ref={ref} className="stats__number">
            0
        </span>
    );
}

export default function Stats() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    return (
        <section className="stats section-padding" ref={ref}>
            <div className="stats__bg-pattern" />
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">Our Achievement</span>
                    <h2 className="section-title">
                        Numbers That <span className="text-gradient">Speak</span>
                    </h2>
                </motion.div>

                <div className="stats__grid">
                    {stats.map((stat, i) => (
                        <motion.div
                            className="stats__card"
                            key={i}
                            initial={{ opacity: 0, y: 40 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
                            whileHover={{ y: -10, transition: { duration: 0.3 } }}
                        >
                            <motion.div
                                className="stats__icon"
                                style={{ color: stat.color }}
                                whileHover={{ rotate: 360, transition: { duration: 0.6 } }}
                            >
                                {stat.icon}
                            </motion.div>
                            <div className="stats__value">
                                <Counter end={stat.end} />
                                <span className="stats__suffix">{stat.suffix}</span>
                            </div>
                            <p className="stats__label">{stat.label}</p>
                            <div className="stats__glow" style={{ background: `${stat.color}15` }} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
