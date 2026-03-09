import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Products from './components/Products';
import Process from './components/Process';
import Stats from './components/Stats';
import Team from './components/Team';
import Gallery from './components/Gallery';
import Testimonials from './components/Testimonials';
import FAQ from './components/FAQ';
import Newsletter from './components/Newsletter';
import Contact from './components/Contact';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import ToastContainer from './components/Toast';
import AnimatedCursor from './components/AnimatedCursor';
import { useToast } from './hooks/useToast';

function App() {
    const { toasts, addToast, removeToast } = useToast();

    return (
        <>
            <AnimatedCursor />
            <ScrollProgress />
            <Navbar />
            <main>
                <Hero />
                <About />
                <Services />
                <Products />
                <Stats />
                <Process />
                <Team />
                <Gallery />
                <Testimonials />
                <FAQ />
                <Newsletter />
                <Contact />
            </main>
            <Footer />
            <WhatsAppButton />
            <BackToTop />
            <ToastContainer toasts={toasts} removeToast={removeToast} />
        </>
    );
}

export default App;
