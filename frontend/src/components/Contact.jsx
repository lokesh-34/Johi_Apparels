import { motion, useInView } from 'framer-motion';
import { useRef, useState, useMemo } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, Package, Loader2 } from 'lucide-react';
import { FaWhatsapp, FaInstagram, FaFacebookF } from 'react-icons/fa';
import emailjs from '@emailjs/browser';
import './Contact.css';
import { trackFormSubmit } from '../utils/analytics';

// Initialize EmailJS with your Public Key
emailjs.init('O7HZ0KdG0aBs_mSeL');

// Pricing configuration matching admin page
const pricing = {
    products: {
        'T-Shirt': 150,
        'Hoodie': 450,
        'Jacket': 550,
        'Polo': 250,
        'Cap': 120,
    },
    fabrics: {
        'Cotton': 0,
        'Polyester': 20,
        'Blend': 40,
        'Linen': 80,
    },
    customizations: {
        'None': 0,
        'Embroidery': 100,
        'Screen Print': 50,
        'Digital Print': 75,
    },
    deliverySpeeds: [
        { label: 'Standard (7-10 days)', value: 'standard', multiplier: 1 },
        { label: 'Express (3-5 days)', value: 'express', multiplier: 1.25 },
        { label: 'Rush (1-2 days)', value: 'rush', multiplier: 1.5 },
    ],
    bulkDiscounts: {
        tier1: { minQty: 50, discount: 10 },
        tier2: { minQty: 100, discount: 15 },
    }
};

const productTypes = Object.keys(pricing.products);
const fabrics = Object.keys(pricing.fabrics);
const customizations = Object.keys(pricing.customizations);

const contactInfo = [
    {
        icon: <MapPin size={22} />,
        label: 'Visit Us',
        value: 'Tirupur, Tamil Nadu - 641001,\nIndia',
    },
    {
        icon: <Phone size={22} />,
        label: 'Call Us',
        value: '+91 9003342370 | +91 9003295570',
    },
    {
        icon: <Mail size={22} />,
        label: 'Email Us',
        value: 'johi_apparels@johi.com',
    },
    {
        icon: <Clock size={22} />,
        label: 'Working Hours',
        value: 'Mon - Sat: 9:00 AM - 7:00 PM',
    },
];

export default function Contact() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [submitted, setSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        // Billing info
        name: '',
        email: '',
        phone: '',
        company: '',
        address: '',
        // Quote details
        productType: productTypes[0],
        quantity: 10,
        fabric: fabrics[0],
        customization: customizations[0],
        deliverySpeed: pricing.deliverySpeeds[0].value,
        message: '',
    });

    // Calculate quote estimate
    const quoteEstimate = useMemo(() => {
        const basePrice = pricing.products[formData.productType] || 0;
        const fabricPrice = pricing.fabrics[formData.fabric] || 0;
        const customPrice = pricing.customizations[formData.customization] || 0;
        const deliveryMultiplier = pricing.deliverySpeeds.find(d => d.value === formData.deliverySpeed)?.multiplier || 1;

        let unitPrice = (basePrice + fabricPrice + customPrice) * deliveryMultiplier;
        let total = unitPrice * formData.quantity;

        let discount = 0;
        if (formData.quantity >= pricing.bulkDiscounts.tier2.minQty) {
            discount = pricing.bulkDiscounts.tier2.discount;
            total *= (1 - discount / 100);
        } else if (formData.quantity >= pricing.bulkDiscounts.tier1.minQty) {
            discount = pricing.bulkDiscounts.tier1.discount;
            total *= (1 - discount / 100);
        }

        const gst = total * 0.18;
        const grandTotal = total + gst;

        return { unitPrice, total, discount, gst, grandTotal };
    }, [formData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === 'quantity' ? Number(value) : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Prevent multiple submissions
        if (isLoading) return;

        setIsLoading(true);

        try {
            // Send quote request to backend API
            const response = await fetch('http://localhost:5000/api/quotes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    customer: {
                        name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        company: formData.company,
                        address: formData.address,
                    },
                    items: [{
                        productType: formData.productType,
                        quantity: formData.quantity,
                        fabric: formData.fabric,
                        customization: formData.customization,
                        deliverySpeed: formData.deliverySpeed,
                    }],
                    message: formData.message,
                }),
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message || 'Failed to submit quote');
            }

            // Track form submission
            trackFormSubmit('Quote Request Form');
            setSubmitted(true);
            setFormData({
                name: '',
                email: '',
                phone: '',
                company: '',
                address: '',
                productType: productTypes[0],
                quantity: 10,
                fabric: fabrics[0],
                customization: customizations[0],
                deliverySpeed: pricing.deliverySpeeds[0].value,
                message: ''
            });
            setTimeout(() => setSubmitted(false), 4000);
        } catch (error) {
            console.error('Error submitting quote:', error);
            alert('Failed to send quote request. Please try again or contact us directly.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section id="contact" className="contact section-padding" ref={ref}>
            <div className="contact__bg-glow" />
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">Get In Touch</span>
                    <h2 className="section-title">
                        Let's <span className="text-gradient">Connect</span>
                    </h2>
                    <p className="section-desc">
                        Ready to start your next project? Contact us for a free consultation and quote
                    </p>
                </motion.div>

                <div className="contact__grid">
                    {/* Contact Info */}
                    <motion.div
                        className="contact__info"
                        initial={{ opacity: 0, x: -40 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        <h3 className="contact__info-title">Contact Information</h3>
                        <p className="contact__info-desc">
                            Reach out to us for inquiries about T-shirt manufacturing, bulk orders,
                            or custom garment production.
                        </p>

                        <div className="contact__info-items">
                            {contactInfo.map((item, i) => (
                                <motion.div
                                    className="contact__info-item"
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                                    transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                                >
                                    <div className="contact__info-icon">{item.icon}</div>
                                    <div>
                                        <span className="contact__info-label">{item.label}</span>
                                        <p className="contact__info-value">{item.value}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <div className="contact__socials">
                            <span className="contact__socials-label">Follow Us</span>
                            <div className="contact__social-links">
                                <motion.a
                                    href="#"
                                    className="contact__social-link"
                                    whileHover={{ scale: 1.1, y: -3 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <FaWhatsapp size={18} />
                                </motion.a>
                                <motion.a
                                    href="#"
                                    className="contact__social-link"
                                    whileHover={{ scale: 1.1, y: -3 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <FaInstagram size={18} />
                                </motion.a>
                                <motion.a
                                    href="#"
                                    className="contact__social-link"
                                    whileHover={{ scale: 1.1, y: -3 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <FaFacebookF size={18} />
                                </motion.a>
                            </div>
                        </div>

                        {/* Map embed */}
                        <div className="contact__map">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3915.287807868295!2d77.3572619!3d11.0919144!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba90770dea11879%3A0x30ac6b3401476b94!2sjohi%20apparels!5e0!3m2!1sen!2sin!4v1771488620127!5m2!1sen!2sin"
                                width="100%"
                                height="300"
                                style={{ border: 0, borderRadius: '12px', opacity: 1 }}
                                allowFullScreen
                                loading="lazy"
                                title="Johi Apparels Location - Tirupur"
                            />
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div
                        className="contact__form-wrapper"
                        initial={{ opacity: 0, x: 40 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.6, delay: 0.3 }}
                    >
                        {submitted ? (
                            <motion.div
                                className="contact__success"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4 }}
                            >
                                <CheckCircle size={56} color="#4CAF50" />
                                <h3>Quote Request Sent!</h3>
                                <p>Thank you! We'll send you a detailed quote within 24 hours.</p>
                            </motion.div>
                        ) : (
                            <form className="contact__form" onSubmit={handleSubmit}>
                                <h3 className="contact__form-title">
                                    <Package size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                    Request a Quote
                                </h3>

                                {/* Contact Details Section */}
                                <div className="contact__form-section-label">Contact Details</div>
                                <div className="contact__form-row">
                                    <div className="contact__form-group">
                                        <label htmlFor="name">Full Name *</label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            placeholder="Your name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="contact__form-group">
                                        <label htmlFor="email">Email *</label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            placeholder="your@email.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="contact__form-row">
                                    <div className="contact__form-group">
                                        <label htmlFor="phone">Phone</label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            placeholder="+91 XXXXX XXXXX"
                                            value={formData.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="contact__form-group">
                                        <label htmlFor="company">Company</label>
                                        <input
                                            type="text"
                                            id="company"
                                            name="company"
                                            placeholder="Company name"
                                            value={formData.company}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                                <div className="contact__form-group contact__form-group--full">
                                    <label htmlFor="address">Address</label>
                                    <input
                                        type="text"
                                        id="address"
                                        name="address"
                                        placeholder="Address, City, State - PIN"
                                        value={formData.address}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Product Details Section */}
                                <div className="contact__form-section-label">Product Details</div>
                                <div className="contact__form-row">
                                    <div className="contact__form-group">
                                        <label htmlFor="productType">Product Type *</label>
                                        <select
                                            id="productType"
                                            name="productType"
                                            value={formData.productType}
                                            onChange={handleChange}
                                            required
                                        >
                                            {productTypes.map(type => (
                                                <option key={type} value={type}>{type} - ₹{pricing.products[type]}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="contact__form-group">
                                        <label htmlFor="quantity">Quantity *</label>
                                        <input
                                            type="number"
                                            id="quantity"
                                            name="quantity"
                                            min="1"
                                            max="10000"
                                            value={formData.quantity}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="contact__form-row">
                                    <div className="contact__form-group">
                                        <label htmlFor="fabric">Fabric</label>
                                        <select
                                            id="fabric"
                                            name="fabric"
                                            value={formData.fabric}
                                            onChange={handleChange}
                                        >
                                            {fabrics.map(fab => (
                                                <option key={fab} value={fab}>{fab} {pricing.fabrics[fab] > 0 ? `(+₹${pricing.fabrics[fab]})` : ''}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="contact__form-group">
                                        <label htmlFor="customization">Customization</label>
                                        <select
                                            id="customization"
                                            name="customization"
                                            value={formData.customization}
                                            onChange={handleChange}
                                        >
                                            {customizations.map(opt => (
                                                <option key={opt} value={opt}>{opt} {pricing.customizations[opt] > 0 ? `(+₹${pricing.customizations[opt]})` : ''}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="contact__form-group contact__form-group--full">
                                    <label htmlFor="deliverySpeed">Delivery Speed</label>
                                    <select
                                        id="deliverySpeed"
                                        name="deliverySpeed"
                                        value={formData.deliverySpeed}
                                        onChange={handleChange}
                                    >
                                        {pricing.deliverySpeeds.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label} {opt.multiplier > 1 ? `(×${opt.multiplier})` : ''}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="contact__form-group contact__form-group--full">
                                    <label htmlFor="message">Additional Requirements</label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        placeholder="Tell us about any special requirements, design details, or questions..."
                                        rows={4}
                                        value={formData.message}
                                        onChange={handleChange}
                                    />
                                </div>
                                <motion.button
                                    type="submit"
                                    className={`contact__submit ${isLoading ? 'contact__submit--loading' : ''}`}
                                    disabled={isLoading}
                                    whileHover={isLoading ? {} : { scale: 1.03, boxShadow: '0 8px 40px rgba(201,169,110,0.3)' }}
                                    whileTap={isLoading ? {} : { scale: 0.97 }}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 size={18} className="contact__spinner" />
                                            Sending Quote...
                                        </>
                                    ) : (
                                        <>
                                            <Send size={18} />
                                            Request Quote
                                        </>
                                    )}
                                </motion.button>
                            </form>
                        )}
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
