import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import './FAQ.css';

const faqs = [
    {
        question: 'What is the minimum order quantity (MOQ)?',
        answer: 'Our standard MOQ is 300-500 pieces depending on the product type and customization requirements. For T-shirts, we typically start from 500 pieces. Contact us for specific requirements and we can discuss flexible options for your business needs.'
    },
    {
        question: 'What types of fabrics do you offer?',
        answer: 'We work with a wide range of premium fabrics including 100% cotton, poly-cotton blends, jersey, pique, fleece, and performance fabrics. We source quality materials from Tirupur\'s best suppliers and can also accommodate special fabric requests based on your specifications.'
    },
    {
        question: 'Can you handle custom designs and printing?',
        answer: 'Yes! We offer comprehensive customization services including screen printing, digital printing, embroidery, sublimation, and heat transfer. Our design team can work with your artwork or help create designs from scratch. We support all file formats and provide sampling before bulk production.'
    },
    {
        question: 'What is the typical production and delivery timeline?',
        answer: 'Production timelines vary based on order quantity and complexity. Generally, sample production takes 5-7 days, and bulk orders take 15-25 days after design approval. We offer express production for urgent orders and ensure timely delivery across India through reliable logistics partners.'
    },
    {
        question: 'Do you provide samples before bulk orders?',
        answer: 'Absolutely! We highly recommend sampling before placing bulk orders. We can provide product samples with your custom specifications. Sample costs are adjusted against your bulk order value. This ensures you\'re completely satisfied with fabric quality, fit, and print before mass production begins.'
    },
    {
        question: 'What are your payment terms and quality guarantees?',
        answer: 'We follow industry-standard payment terms: typically 50% advance and 50% before dispatch. We offer quality guarantees with multi-stage inspection processes. Every garment undergoes fabric testing, color fastness checks, and final QC. We stand behind our products and address any quality concerns promptly.'
    }
];

function FAQItem({ faq, index, isOpen, toggle }) {
    return (
        <motion.div
            className={`faq__item ${isOpen ? 'faq__item--open' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
        >
            <button className="faq__question" onClick={toggle}>
                <span>{faq.question}</span>
                <motion.div
                    className="faq__icon"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                </motion.div>
            </button>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        className="faq__answer-wrapper"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                        <div className="faq__answer">{faq.answer}</div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default function FAQ() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [openIndex, setOpenIndex] = useState(0);

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section className="faq section-padding" ref={ref}>
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">Got Questions?</span>
                    <h2 className="section-title">
                        Frequently Asked <span className="text-gradient">Questions</span>
                    </h2>
                    <p className="section-desc">
                        Find answers to common questions about our manufacturing process and services
                    </p>
                </motion.div>

                <div className="faq__list">
                    {faqs.map((faq, i) => (
                        <FAQItem
                            key={i}
                            faq={faq}
                            index={i}
                            isOpen={openIndex === i}
                            toggle={() => toggleFAQ(i)}
                        />
                    ))}
                </div>

                <motion.div
                    className="faq__cta"
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6, delay: 0.4 }}
                >
                    <p>Still have questions?</p>
                    <a href="#contact" className="faq__cta-btn">
                        Contact Us
                    </a>
                </motion.div>
            </div>
        </section>
    );
}
