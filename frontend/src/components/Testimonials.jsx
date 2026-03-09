import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import './Testimonials.css';

const testimonials = [
    {
        name: 'Rajesh Kumar',
        company: 'StyleMart Retail',
        rating: 5,
        text: 'Johi Apparels has been our go-to manufacturer for over 3 years. The quality of their T-shirts is consistently excellent, and their delivery is always on time. Highly recommended!',
        location: 'Chennai',
    },
    {
        name: 'Priya Sharma',
        company: 'TrendFashion Online',
        rating: 5,
        text: 'We switched to Johi Apparels for our private label line, and it was the best decision. The attention to detail, fabric quality, and competitive pricing are unmatched in Tirupur.',
        location: 'Mumbai',
    },
    {
        name: 'Mohammed Irfan',
        company: 'Gulf Exports Ltd',
        rating: 5,
        text: 'Their export-quality garments meet international standards perfectly. The production team is responsive and handles bulk orders with impressive efficiency and consistency.',
        location: 'Coimbatore',
    },
    {
        name: 'Anitha Devi',
        company: 'KidZone Wear',
        rating: 5,
        text: 'The kids\' collection they manufactured for us received amazing feedback from our customers. Safe fabrics, vibrant prints, and durable stitching — exactly what we needed.',
        location: 'Bangalore',
    },
];

export default function Testimonials() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent(prev => (prev + 1) % testimonials.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const goTo = (index) => {
        setCurrent(index < 0 ? testimonials.length - 1 : index % testimonials.length);
    };

    return (
        <section className="testimonials section-padding" ref={ref}>
            <div className="testimonials__bg-accent" />
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">Testimonials</span>
                    <h2 className="section-title">
                        What Our <span className="text-gradient">Clients Say</span>
                    </h2>
                    <p className="section-desc">
                        Trusted by businesses across India for quality and reliability
                    </p>
                </motion.div>

                <motion.div
                    className="testimonials__carousel"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <div className="testimonials__quote-icon">
                        <Quote size={40} />
                    </div>

                    <div className="testimonials__slide-wrapper">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={current}
                                className="testimonials__slide"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <div className="testimonials__stars">
                                    {[...Array(testimonials[current].rating)].map((_, si) => (
                                        <motion.div
                                            key={si}
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 0.1 + si * 0.05 }}
                                        >
                                            <Star size={16} fill="#C9A96E" color="#C9A96E" />
                                        </motion.div>
                                    ))}
                                </div>
                                <p className="testimonials__text">"{testimonials[current].text}"</p>
                                <div className="testimonials__author">
                                    <div className="testimonials__avatar">
                                        {testimonials[current].name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="testimonials__name">{testimonials[current].name}</h4>
                                        <p className="testimonials__company">{testimonials[current].company} • {testimonials[current].location}</p>
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="testimonials__controls">
                        <motion.button
                            className="testimonials__arrow"
                            onClick={() => goTo(current - 1)}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <ChevronLeft size={20} />
                        </motion.button>
                        <div className="testimonials__dots">
                            {testimonials.map((_, i) => (
                                <button
                                    key={i}
                                    className={`testimonials__dot ${i === current ? 'testimonials__dot--active' : ''}`}
                                    onClick={() => goTo(i)}
                                />
                            ))}
                        </div>
                        <motion.button
                            className="testimonials__arrow"
                            onClick={() => goTo(current + 1)}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <ChevronRight size={20} />
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
