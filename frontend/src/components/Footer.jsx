import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { FaWhatsapp, FaInstagram, FaFacebookF, FaLinkedinIn } from 'react-icons/fa';
import './Footer.css';

const footerLinks = {
    company: [
        { name: 'About Us', href: '#about' },
        { name: 'Our Services', href: '#services' },
        { name: 'Products', href: '#products' },
        { name: 'Process', href: '#process' },
    ],
    services: [
        { name: 'T-Shirt Manufacturing', href: '#services' },
        { name: 'Custom Printing', href: '#services' },
        { name: 'Private Labeling', href: '#services' },
        { name: 'Bulk Orders', href: '#services' },
    ],
    support: [
        { name: 'Contact Us', href: '#contact' },
        { name: 'Get a Quote', href: '#contact' },
        { name: 'FAQs', href: '#' },
        { name: 'Shipping Info', href: '#' },
    ],
};

export default function Footer() {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="footer">
            {/* CTA Banner */}
            <div className="footer__cta-banner">
                <div className="container">
                    <div className="footer__cta-content">
                        <div>
                            <h3 className="footer__cta-title">Ready to Start Your Next Project?</h3>
                            <p className="footer__cta-desc">
                                Get in touch today for a free consultation and competitive quotation
                            </p>
                        </div>
                        <motion.a
                            href="#contact"
                            className="footer__cta-btn"
                            whileHover={{ scale: 1.05, boxShadow: '0 8px 40px rgba(201,169,110,0.3)' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => { e.preventDefault(); document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' }); }}
                        >
                            Get Free Quote →
                        </motion.a>
                    </div>
                </div>
            </div>

            <div className="footer__main">
                <div className="container">
                    <div className="footer__grid">
                        {/* Brand */}
                        <div className="footer__brand">
                            <div className="footer__logo">
                                <span className="footer__logo-icon">J</span>
                                <div className="footer__logo-text">
                                    <span className="footer__logo-brand">JOHI</span>
                                    <span className="footer__logo-sub">APPARELS</span>
                                </div>
                            </div>
                            <p className="footer__brand-desc">
                                Premium T-shirt and readymade garment manufacturers based in
                                Tirupur, Tamil Nadu. Crafting quality apparel since 2019.
                            </p>
                            <div className="footer__socials">
                                {[
                                    { icon: <FaWhatsapp size={16} />, href: '#' },
                                    { icon: <FaInstagram size={16} />, href: '#' },
                                    { icon: <FaFacebookF size={16} />, href: '#' },
                                    { icon: <FaLinkedinIn size={16} />, href: '#' },
                                ].map((s, i) => (
                                    <motion.a
                                        key={i}
                                        href={s.href}
                                        className="footer__social"
                                        whileHover={{ scale: 1.1, y: -2 }}
                                    >
                                        {s.icon}
                                    </motion.a>
                                ))}
                            </div>
                        </div>

                        {/* Links */}
                        {[
                            { title: 'Company', links: footerLinks.company },
                            { title: 'Services', links: footerLinks.services },
                            { title: 'Support', links: footerLinks.support },
                        ].map((section, i) => (
                            <div className="footer__links-group" key={i}>
                                <h4 className="footer__links-title">{section.title}</h4>
                                <ul className="footer__links">
                                    {section.links.map((link, li) => (
                                        <li key={li}>
                                            <a
                                                href={link.href}
                                                className="footer__link"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    document.querySelector(link.href)?.scrollIntoView({ behavior: 'smooth' });
                                                }}
                                            >
                                                {link.name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="footer__bottom">
                        <p className="footer__copyright">
                            © 2019 – {new Date().getFullYear()} Johi Apparels. All rights reserved.
                            <span className="footer__gstin">GSTIN: 33AARFJ5158R1ZH</span>
                        </p>
                        <motion.button
                            className="footer__scroll-top"
                            onClick={scrollToTop}
                            whileHover={{ scale: 1.1, y: -4 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <ArrowUp size={18} />
                        </motion.button>
                    </div>
                </div>
            </div>
        </footer>
    );
}
