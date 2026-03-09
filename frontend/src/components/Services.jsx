import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Shirt, Scissors, Palette, Package, Truck, BadgeCheck } from 'lucide-react';
import './Services.css';

const services = [
    {
        icon: <Shirt size={28} />,
        title: 'T-Shirt Manufacturing',
        desc: 'Premium quality round neck, V-neck, polo, and custom T-shirts in all sizes and colors. Perfect for brands, teams, and retailers.',
        features: ['Round Neck', 'V-Neck', 'Polo', 'Custom Designs'],
    },
    {
        icon: <Scissors size={28} />,
        title: 'Readymade Garments',
        desc: 'Complete range of readymade garments including casual wear, formal shirts, and kids clothing with impeccable finishing.',
        features: ['Casual Wear', 'Formal Shirts', 'Kids Clothing', 'Sportswear'],
    },
    {
        icon: <Palette size={28} />,
        title: 'Custom Design & Print',
        desc: 'Screen printing, digital printing, embroidery, and sublimation services. Bring your brand identity to life on quality fabric.',
        features: ['Screen Printing', 'Digital Print', 'Embroidery', 'Sublimation'],
    },
    {
        icon: <Package size={28} />,
        title: 'Private Label',
        desc: 'End-to-end private labeling solutions including custom tags, labels, packaging, and branding for your fashion line.',
        features: ['Custom Tags', 'Brand Labels', 'Packaging', 'Brand Identity'],
    },
    {
        icon: <Truck size={28} />,
        title: 'Bulk Orders',
        desc: 'Efficient large-scale production with consistent quality. Ideal for wholesale buyers, exporters, and corporate orders.',
        features: ['Wholesale', 'Export Ready', 'Corporate Orders', 'Uniforms'],
    },
    {
        icon: <BadgeCheck size={28} />,
        title: 'Quality Assurance',
        desc: 'Multi-stage quality inspection ensuring every garment meets international standards before delivery.',
        features: ['Fabric Testing', 'Color Fastness', 'Stitch Quality', 'Final QC'],
    },
];

export default function Services() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    return (
        <section id="services" className="services section-padding" ref={ref}>
            <div className="services__bg-pattern" />
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">What We Do</span>
                    <h2 className="section-title">
                        Our <span className="text-gradient">Services</span>
                    </h2>
                    <p className="section-desc">
                        Comprehensive textile manufacturing solutions tailored to meet
                        your business needs with uncompromised quality.
                    </p>
                </motion.div>

                <div className="services__grid">
                    {services.map((service, i) => (
                        <motion.div
                            className="service-card"
                            key={i}
                            initial={{ opacity: 0, y: 40 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
                            whileHover={{
                                y: -8,
                                transition: { duration: 0.3 }
                            }}
                        >
                            <motion.div
                                className="service-card__icon"
                                whileHover={{
                                    rotate: 360,
                                    scale: 1.1,
                                    transition: { duration: 0.6 }
                                }}
                            >
                                {service.icon}
                            </motion.div>
                            <h3 className="service-card__title">{service.title}</h3>
                            <p className="service-card__desc">{service.desc}</p>
                            <div className="service-card__features">
                                {service.features.map((f, fi) => (
                                    <span className="service-card__feature" key={fi}>{f}</span>
                                ))}
                            </div>
                            <div className="service-card__glow" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
