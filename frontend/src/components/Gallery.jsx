import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import './Gallery.css';

const galleryImages = [
    {
        src: 'https://images.unsplash.com/photo-1621607903818-f35e6f7a6098?w=800&q=80',
        title: 'Modern Manufacturing Facility',
        category: 'Factory'
    },
    {
        src: 'https://images.unsplash.com/photo-1558769132-cb1aea8f6b2d?w=800&q=80',
        title: 'Quality T-Shirt Production',
        category: 'Products'
    },
    {
        src: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&q=80',
        title: 'Expert Craftsmanship',
        category: 'Team'
    },
    {
        src: 'https://images.unsplash.com/photo-1603251578711-3290ca1a0187?w=800&q=80',
        title: 'Fabric Selection Process',
        category: 'Process'
    },
    {
        src: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&q=80',
        title: 'Premium Garment Production',
        category: 'Products'
    },
    {
        src: 'https://images.unsplash.com/photo-1622519407650-3df9883f76a8?w=800&q=80',
        title: 'Advanced Machinery',
        category: 'Factory'
    },
    {
        src: 'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=800&q=80',
        title: 'Skilled Workforce',
        category: 'Team'
    },
    {
        src: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&q=80',
        title: 'Quality Control',
        category: 'Process'
    }
];

export default function Gallery() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [selectedImage, setSelectedImage] = useState(null);

    return (
        <section className="gallery section-padding" ref={ref}>
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">Our Facility</span>
                    <h2 className="section-title">
                        Behind the <span className="text-gradient">Scenes</span>
                    </h2>
                    <p className="section-desc">
                        Take a look at our state-of-the-art manufacturing facility and dedicated team
                    </p>
                </motion.div>

                <div className="gallery__grid">
                    {galleryImages.map((image, i) => (
                        <motion.div
                            key={i}
                            className="gallery__item"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={isInView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ duration: 0.5, delay: i * 0.08 }}
                            whileHover={{ y: -8 }}
                            onClick={() => setSelectedImage(image)}
                        >
                            <div className="gallery__image-wrapper">
                                <img
                                    src={image.src}
                                    alt={image.title}
                                    className="gallery__image"
                                    loading="lazy"
                                />
                                <div className="gallery__overlay">
                                    <motion.div
                                        className="gallery__zoom"
                                        whileHover={{ scale: 1.1 }}
                                    >
                                        <ZoomIn size={24} />
                                    </motion.div>
                                </div>
                            </div>
                            <div className="gallery__info">
                                <span className="gallery__category">{image.category}</span>
                                <h4 className="gallery__title">{image.title}</h4>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Lightbox */}
            {selectedImage && (
                <motion.div
                    className="gallery__lightbox"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedImage(null)}
                >
                    <button
                        className="gallery__lightbox-close"
                        onClick={() => setSelectedImage(null)}
                    >
                        <X size={24} />
                    </button>
                    <motion.div
                        className="gallery__lightbox-content"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", duration: 0.5 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={selectedImage.src}
                            alt={selectedImage.title}
                            className="gallery__lightbox-image"
                        />
                        <div className="gallery__lightbox-info">
                            <span className="gallery__lightbox-category">{selectedImage.category}</span>
                            <h3 className="gallery__lightbox-title">{selectedImage.title}</h3>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </section>
    );
}
