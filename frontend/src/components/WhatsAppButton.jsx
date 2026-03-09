import { motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import './WhatsAppButton.css';
import { trackWhatsAppClick } from '../utils/analytics';

export default function WhatsAppButton() {
    const handleClick = () => {
        trackWhatsAppClick();
    };

    return (
        <motion.a
            href="https://wa.me/919003342370?text=Hi%20Johi%20Apparels%2C%20I%20would%20like%20to%20inquire%20about%20your%20products."
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-btn"
            onClick={handleClick}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 2, duration: 0.4, type: 'spring' }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Chat on WhatsApp"
        >
            <FaWhatsapp size={28} />
            <span className="whatsapp-btn__tooltip">Chat with us</span>
            <span className="whatsapp-btn__pulse" />
        </motion.a>
    );
}
