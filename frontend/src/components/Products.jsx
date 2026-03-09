import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState } from 'react';
import { Eye, X, ShoppingCart } from 'lucide-react';
import './Products.css';
import { trackProductView } from '../utils/analytics';

const categories = ['All', 'T-Shirts', 'Polo Shirts', 'Kids Wear', 'Casual Wear'];

const products = [
    {
        name: 'Classic Round Neck Tee',
        category: 'T-Shirts',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
        colors: ['#1a1a2e', '#ffffff', '#e74c3c', '#2ecc71'],
        priceRange: 'MOQ: 500 pcs',
    },
    {
        name: 'Premium V-Neck',
        category: 'T-Shirts',
        image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&q=80',
        colors: ['#2c3e50', '#ecf0f1', '#3498db'],
        priceRange: 'MOQ: 500 pcs',
    },
    {
        name: 'Sport Polo Classic',
        category: 'Polo Shirts',
        image: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&q=80',
        colors: ['#1a1a2e', '#c0392b', '#f1c40f', '#2ecc71'],
        priceRange: 'MOQ: 300 pcs',
    },
    {
        name: 'Kids Fun Print Tee',
        category: 'Kids Wear',
        image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80',
        colors: ['#e74c3c', '#3498db', '#f39c12', '#9b59b6'],
        priceRange: 'MOQ: 500 pcs',
    },
    {
        name: 'Henley Casual Shirt',
        category: 'Casual Wear',
        image: 'https://images.unsplash.com/photo-1603251578711-3290ca1a0187?w=800&q=80',
        colors: ['#2c3e50', '#7f8c8d', '#bdc3c7'],
        priceRange: 'MOQ: 300 pcs',
    },
    {
        name: 'Oversized Drop Shoulder',
        category: 'T-Shirts',
        image: 'https://images.unsplash.com/photo-1622519407650-3df9883f76a8?w=800&q=80',
        colors: ['#000000', '#ffffff', '#95a5a6'],
        priceRange: 'MOQ: 500 pcs',
    },
    {
        name: 'Striped Polo Premium',
        category: 'Polo Shirts',
        image: 'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=800&q=80',
        colors: ['#2c3e50', '#e74c3c', '#3498db'],
        priceRange: 'MOQ: 300 pcs',
    },
    {
        name: 'Casual Weekend Tee',
        category: 'Casual Wear',
        image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&q=80',
        colors: ['#1abc9c', '#e74c3c', '#f39c12', '#2c3e50'],
        priceRange: 'MOQ: 500 pcs',
    },
];

export default function Products() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [activeCategory, setActiveCategory] = useState('All');
    const [selectedProduct, setSelectedProduct] = useState(null);

    const handleProductClick = (product) => {
        trackProductView(product.name, product.category);
        setSelectedProduct(product);
    };

    const filteredProducts = activeCategory === 'All'
        ? products
        : products.filter(p => p.category === activeCategory);

    return (
        <section id="products" className="products section-padding" ref={ref}>
            <div className="container">
                <motion.div
                    className="section-header"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">Our Collection</span>
                    <h2 className="section-title">
                        Featured <span className="text-gradient">Products</span>
                    </h2>
                    <p className="section-desc">
                        Explore our diverse range of premium garments crafted with precision and style
                    </p>
                </motion.div>

                <motion.div
                    className="products__filters"
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    {categories.map((cat) => (
                        <motion.button
                            key={cat}
                            className={`products__filter ${activeCategory === cat ? 'products__filter--active' : ''}`}
                            onClick={() => setActiveCategory(cat)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {cat}
                        </motion.button>
                    ))}
                </motion.div>

                <motion.div className="products__grid" layout>
                    {filteredProducts.map((product, i) => (
                        <motion.div
                            className="product-card"
                            key={product.name}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.4, delay: i * 0.05 }}
                            whileHover={{ y: -10 }}
                        >
                            <div className="product-card__image-wrapper">
                                <img src={product.image} alt={product.name} className="product-card__image" />
                                <div className="product-card__overlay">
                                    <motion.button
                                        onClick={() => setSelectedProduct(product)}
                                        className="product-card__view"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                    >
                                        <Eye size={20} />
                                    </motion.button>
                                </div>
                                <span className="product-card__category">{product.category}</span>
                            </div>
                            <div className="product-card__info">
                                <h3 className="product-card__name">{product.name}</h3>
                                <div className="product-card__meta">
                                    <div className="product-card__colors">
                                        {product.colors.map((c, ci) => (
                                            <span
                                                key={ci}
                                                className="product-card__color"
                                                style={{ backgroundColor: c }}
                                            />
                                        ))}
                                    </div>
                                    <span className="product-card__moq">{product.priceRange}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {/* Product Modal */}
                    <AnimatePresence>
                        {selectedProduct && (
                            <motion.div
                                className="product-modal"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSelectedProduct(null)}
                            >
                                <motion.div
                                    className="product-modal__content"
                                    initial={{ scale: 0.8, opacity: 0, y: 50 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    exit={{ scale: 0.8, opacity: 0, y: 50 }}
                                    transition={{ type: "spring", duration: 0.5 }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <button
                                        className="product-modal__close"
                                        onClick={() => setSelectedProduct(null)}
                                    >
                                        <X size={24} />
                                    </button>

                                    <div className="product-modal__grid">
                                        <div className="product-modal__image-wrapper">
                                            <img
                                                src={selectedProduct.image}
                                                alt={selectedProduct.name}
                                                className="product-modal__image"
                                            />
                                        </div>

                                        <div className="product-modal__details">
                                            <span className="product-modal__category">
                                                {selectedProduct.category}
                                            </span>
                                            <h3 className="product-modal__name">
                                                {selectedProduct.name}
                                            </h3>

                                            <div className="product-modal__section">
                                                <h4>Available Colors</h4>
                                                <div className="product-modal__colors">
                                                    {selectedProduct.colors.map((color, i) => (
                                                        <div
                                                            key={i}
                                                            className="product-modal__color"
                                                            style={{ backgroundColor: color }}
                                                        />
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="product-modal__section">
                                                <h4>Minimum Order</h4>
                                                <p className="product-modal__moq">{selectedProduct.priceRange}</p>
                                            </div>

                                            <div className="product-modal__section">
                                                <h4>Product Details</h4>
                                                <ul className="product-modal__features">
                                                    <li>Premium quality fabric</li>
                                                    <li>Available in all standard sizes</li>
                                                    <li>Customization options available</li>
                                                    <li>Fast turnaround time</li>
                                                    <li>Bulk order discounts</li>
                                                </ul>
                                            </div>

                                            <motion.a
                                                href="#contact"
                                                className="product-modal__cta"
                                                onClick={() => setSelectedProduct(null)}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                            >
                                                <ShoppingCart size={20} />
                                                Request Quote
                                            </motion.a>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </section>
    );
}
