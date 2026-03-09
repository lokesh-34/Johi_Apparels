import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Mail, Send, CheckCircle } from 'lucide-react';
import './Newsletter.css';
import { trackNewsletterSignup } from '../utils/analytics';

export default function Newsletter() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (email) {
            setIsLoading(true);
            // Track newsletter signup
            trackNewsletterSignup(email);
            // Simulate API call
            setTimeout(() => {
                setIsLoading(false);
                setIsSubmitted(true);
                setEmail('');
                setTimeout(() => setIsSubmitted(false), 5000);
            }, 1500);
        }
    };

    return (
        <section className="newsletter section-padding" ref={ref}>
            <div className="newsletter__bg-glow" />
            <div className="container">
                <motion.div
                    className="newsletter__card"
                    initial={{ opacity: 0, y: 40 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="newsletter__content">
                        <motion.div
                            className="newsletter__icon"
                            animate={{
                                y: [0, -10, 0],
                                rotate: [0, 5, -5, 0]
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        >
                            <Mail size={40} />
                        </motion.div>

                        <h3 className="newsletter__title">
                            Stay Updated with <span className="text-gradient">Latest Trends</span>
                        </h3>
                        <p className="newsletter__desc">
                            Subscribe to our newsletter for exclusive offers, new product launches, and industry insights
                        </p>

                        <form className="newsletter__form" onSubmit={handleSubmit}>
                            <div className="newsletter__input-wrapper">
                                <input
                                    type="email"
                                    placeholder="Enter your email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="newsletter__input"
                                    required
                                    disabled={isLoading || isSubmitted}
                                />
                                <motion.button
                                    type="submit"
                                    className="newsletter__btn"
                                    disabled={isLoading || isSubmitted}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {isSubmitted ? (
                                        <CheckCircle size={20} />
                                    ) : (
                                        <>
                                            {isLoading ? (
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                >
                                                    <Send size={20} />
                                                </motion.div>
                                            ) : (
                                                <Send size={20} />
                                            )}
                                        </>
                                    )}
                                    <span>{isSubmitted ? 'Subscribed!' : 'Subscribe'}</span>
                                </motion.button>
                            </div>
                        </form>

                        <p className="newsletter__privacy">
                            We respect your privacy. Unsubscribe at any time.
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
