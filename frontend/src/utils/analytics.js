import ReactGA from 'react-ga4';

// Initialize Google Analytics
export const initGA = (measurementId = 'G-XXXXXXXXXX') => {
    ReactGA.initialize(measurementId);
};

// Log page views
export const logPageView = () => {
    ReactGA.send({ hitType: 'pageview', page: window.location.pathname + window.location.search });
};

// Track specific events
export const logEvent = (category, action, label, value) => {
    ReactGA.event({
        category,
        action,
        label,
        value
    });
};

// Track button clicks
export const trackButtonClick = (buttonName, section) => {
    logEvent('Button', 'Click', `${section} - ${buttonName}`);
};

// Track form submissions
export const trackFormSubmit = (formName) => {
    logEvent('Form', 'Submit', formName);
};

// Track product views
export const trackProductView = (productName, category) => {
    logEvent('Product', 'View', `${category} - ${productName}`);
};

// Track WhatsApp clicks
export const trackWhatsAppClick = () => {
    logEvent('Contact', 'WhatsApp Click', 'WhatsApp Button');
};

// Track newsletter signup
export const trackNewsletterSignup = (email) => {
    logEvent('Newsletter', 'Signup', email);
};
