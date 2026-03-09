import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Users, Award, Target, Heart } from 'lucide-react';
import './Team.css';

const teamMembers = [
    {
        name: 'Rajesh Kumar',
        role: 'Production Manager',
        image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
        expertise: '15+ years in textile manufacturing'
    },
    {
        name: 'Priya Sharma',
        role: 'Quality Control Lead',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
        expertise: 'Quality assurance specialist'
    },
    {
        name: 'Mohammed Ali',
        role: 'Design Director',
        image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
        expertise: 'Creative design & innovation'
    },
    {
        name: 'Anitha Devi',
        role: 'Operations Head',
        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80',
        expertise: 'Logistics & delivery expert'
    }
];

const values = [
    {
        icon: <Award size={32} />,
        title: 'Excellence',
        desc: 'We strive for perfection in every garment we produce'
    },
    {
        icon: <Users size={32} />,
        title: 'Collaboration',
        desc: 'Working together to achieve exceptional results'
    },
    {
        icon: <Target size={32} />,
        title: 'Innovation',
        desc: 'Constantly improving our processes and products'
    },
    {
        icon: <Heart size={32} />,
        title: 'Integrity',
        desc: 'Honest relationships built on trust and transparency'
    }
];

export default function Team() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    return (
        <section className="team section-padding" ref={ref}>
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">Meet Our Team</span>
                    <h2 className="section-title">
                        The People Behind <span className="text-gradient">Your Apparel</span>
                    </h2>
                    <p className="section-desc">
                        Our dedicated team of professionals brings decades of combined experience in textile manufacturing
                    </p>
                </motion.div>

                {/* Team Members */}
                <div className="team__grid">
                    {teamMembers.map((member, i) => (
                        <motion.div
                            key={i}
                            className="team__card"
                            initial={{ opacity: 0, y: 40 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            whileHover={{ y: -10 }}
                        >
                            <div className="team__image-wrapper">
                                <img
                                    src={member.image}
                                    alt={member.name}
                                    className="team__image"
                                />
                                <div className="team__overlay" />
                            </div>
                            <div className="team__info">
                                <h3 className="team__name">{member.name}</h3>
                                <p className="team__role">{member.role}</p>
                                <p className="team__expertise">{member.expertise}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Company Values */}
                <motion.div
                    className="team__values"
                    initial={{ opacity: 0, y: 40 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6, delay: 0.4 }}
                >
                    <h3 className="team__values-title">Our Core Values</h3>
                    <div className="team__values-grid">
                        {values.map((value, i) => (
                            <motion.div
                                key={i}
                                className="team__value"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                                transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
                                whileHover={{ scale: 1.05 }}
                            >
                                <div className="team__value-icon">{value.icon}</div>
                                <h4 className="team__value-title">{value.title}</h4>
                                <p className="team__value-desc">{value.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Factory Image Section */}
                <motion.div
                    className="team__factory"
                    initial={{ opacity: 0, y: 40 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8, delay: 0.6 }}
                >
                    <div className="team__factory-content">
                        <div className="team__factory-text">
                            <h3>Our Manufacturing Excellence</h3>
                            <p>With a dedicated workforce of skilled professionals and state-of-the-art machinery, we maintain the highest standards in every aspect of production. Our facility in Tirupur combines traditional craftsmanship with modern technology.</p>
                            <div className="team__factory-stats">
                                <div className="team__factory-stat">
                                    <span className="team__factory-stat-number">50+</span>
                                    <span className="team__factory-stat-label">Team Members</span>
                                </div>
                                <div className="team__factory-stat">
                                    <span className="team__factory-stat-number">20+</span>
                                    <span className="team__factory-stat-label">Machines</span>
                                </div>
                                <div className="team__factory-stat">
                                    <span className="team__factory-stat-number">5000+</span>
                                    <span className="team__factory-stat-label">Units/Day</span>
                                </div>
                            </div>
                        </div>
                        <div className="team__factory-image-wrapper">
                            <img
                                src="https://images.unsplash.com/photo-1621607903818-f35e6f7a6098?w=1200&q=80"
                                alt="Johi Apparels Factory Floor - Manufacturing Excellence"
                                className="team__factory-image"
                            />
                            <div className="team__factory-badge">
                                <span>ISO Certified</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
