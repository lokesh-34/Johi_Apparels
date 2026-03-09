import { motion } from 'framer-motion';
import './PageLoader.css';

export default function PageLoader() {
    return (
        <motion.div
            className="page-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
        >
            <div className="page-loader__content">
                <motion.div
                    className="page-loader__logo"
                    animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, 180, 360]
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                >
                    J
                </motion.div>
                <motion.div
                    className="page-loader__text"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    JOHI APPARELS
                </motion.div>
                <motion.div className="page-loader__bar">
                    <motion.div
                        className="page-loader__bar-fill"
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 2, ease: "easeInOut" }}
                    />
                </motion.div>
            </div>
        </motion.div>
    );
}
