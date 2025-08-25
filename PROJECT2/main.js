/*
 * PERFORMANCE BANNER GENERATOR
 * Soluzione completa e performante per banner pubblicitari
 * Vanilla JavaScript - Zero dipendenze esterne - Ottimizzato per Core Web Vitals
 */

class PerformanceBanner {
    constructor(options = {}) {
        // Configurazione predefinita
        this.config = {
            // Posizione del banner
            position: options.position || 'top', // 'top' | 'bottom' | 'fixed'
            
            // Dimensioni responsive
            desktop: {
                width: options.desktop?.width || 728,
                height: options.desktop?.height || 90
            },
            tablet: {
                width: options.tablet?.width || 468,
                height: options.tablet?.height || 60
            },
            mobile: {
                width: options.mobile?.width || 320,
                height: options.mobile?.height || 50
            },
            
            // Stili e animazioni
            backgroundColor: options.backgroundColor || '#f8f9fa',
            textColor: options.textColor || '#333333',
            borderColor: options.borderColor || '#dee2e6',
            borderRadius: options.borderRadius || '8px',
            
            // Contenuto dinamico
            messages: options.messages || [
                'Benvenuto sul nostro sito!',
                'Scopri le nostre novità',
                'Iscriviti alla newsletter per offerte esclusive',
                'Contattaci per maggiori informazioni'
            ],
            
            // Comportamento
            autoRotate: options.autoRotate !== undefined ? options.autoRotate : true,
            rotateInterval: options.rotateInterval || 5000, // millisecondi
            showCloseButton: options.showCloseButton !== undefined ? options.showCloseButton : true,
            persistClose: options.persistClose !== undefined ? options.persistClose : false,
            
            // Performance
            lazyLoad: options.lazyLoad !== undefined ? options.lazyLoad : true,
            loadDelay: options.loadDelay || 1000, // ritardo caricamento
            
            // Callback personalizzate
            onShow: options.onShow || null,
            onClose: options.onClose || null,
            onClick: options.onClick || null
        };
        
        // Stato interno
        this.isVisible = false;
        this.currentMessageIndex = 0;
        this.rotationTimer = null;
        this.bannerElement = null;
        this.isInitialized = false;
        this.observer = null;
        
        // Storage key per persistenza
        this.storageKey = 'performanceBanner_closed';
        
        // Bind dei metodi
        this.handleResize = this.handleResize.bind(this);
        this.handleClose = this.handleClose.bind(this);
        this.handleClick = this.handleClick.bind(this);
        this.rotateMessage = this.rotateMessage.bind(this);
    }
    
    // Inizializzazione principale
    init() {
        if (this.isInitialized) return;
        
        // Controlla se il banner è stato chiuso precedentemente
        if (this.config.persistClose && this.isClosed()) {
            return;
        }
        
        // Caricamento lazy o immediato
        if (this.config.lazyLoad) {
            this.setupLazyLoad();
        } else {
            this.render();
        }
        
        this.isInitialized = true;
    }
    
    // Setup lazy loading con Intersection Observer e ritardo
    setupLazyLoad() {
        const loadBanner = () => {
            setTimeout(() => {
                this.render();
            }, this.config.loadDelay);
        };
        
        // Carica il banner quando l'utente interagisce o dopo il ritardo
        const triggers = ['scroll', 'mousemove', 'click', 'keydown'];
        let triggered = false;
        
        const triggerLoad = () => {
            if (!triggered) {
                triggered = true;
                triggers.forEach(event => {
                    document.removeEventListener(event, triggerLoad, { passive: true });
                });
                loadBanner();
            }
        };
        
        // Aggiungi event listeners per le interazioni
        triggers.forEach(event => {
            document.addEventListener(event, triggerLoad, { passive: true });
        });
        
        // Fallback timer
        setTimeout(triggerLoad, Math.max(this.config.loadDelay, 3000));
    }
    
    // Render del banner
    render() {
        this.createBannerElement();
        this.setupEventListeners();
        this.insertBanner();
        this.startRotation();
        this.isVisible = true;
        
        // Callback onShow
        if (this.config.onShow && typeof this.config.onShow === 'function') {
            this.config.onShow(this.bannerElement);
        }
    }
    
    // Creazione dell'elemento banner
    createBannerElement() {
        const banner = document.createElement('div');
        banner.className = 'performance-banner';
        banner.setAttribute('role', 'banner');
        banner.setAttribute('aria-label', 'Banner pubblicitario');
        
        // Applica gli stili inline per evitare dipendenze CSS
        this.applyStyles(banner);
        
        // Contenuto del banner
        banner.innerHTML = `
            <div class="performance-banner-content">
                <div class="performance-banner-message" aria-live="polite">
                    ${this.getCurrentMessage()}
                </div>
                ${this.config.showCloseButton ? '<button class="performance-banner-close" aria-label="Chiudi banner" type="button">&times;</button>' : ''}
            </div>
        `;
        
        this.bannerElement = banner;
    }
    
    // Applicazione degli stili CSS dinamici
    applyStyles(element) {
        const deviceType = this.getDeviceType();
        const dimensions = this.config[deviceType];
        
        const styles = {
            // Layout base
            position: this.config.position === 'fixed' ? 'fixed' : 'relative',
            top: this.config.position === 'top' || this.config.position === 'fixed' ? '0' : 'auto',
            bottom: this.config.position === 'bottom' && this.config.position !== 'fixed' ? '0' : 'auto',
            left: '0',
            right: '0',
            width: '100%',
            maxWidth: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            margin: this.config.position === 'fixed' ? '0' : '0 auto',
            
            // Stili visivi
            backgroundColor: this.config.backgroundColor,
            color: this.config.textColor,
            border: `1px solid ${this.config.borderColor}`,
            borderRadius: this.config.borderRadius,
            
            // Layout interno
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '10px 15px',
            boxSizing: 'border-box',
            
            // Performance e animazioni
            zIndex: this.config.position === 'fixed' ? '1000' : '1',
            transition: 'opacity 0.3s ease-in-out, transform 0.3s ease-in-out',
            willChange: 'transform, opacity',
            backfaceVisibility: 'hidden',
            
            // Typography
            fontSize: this.getResponsiveFontSize(),
            fontFamily: 'Arial, sans-serif',
            lineHeight: '1.4',
            textAlign: 'center',
            
            // Accessibility
            outline: 'none'
        };
        
        // Applica tutti gli stili
        Object.assign(element.style, styles);
        
        // Stili per il contenuto
        const content = `
        .performance-banner-content {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            position: relative;
        }
        
        .performance-banner-message {
            flex: 1;
            padding-right: ${this.config.showCloseButton ? '30px' : '0'};
        }
        
        .performance-banner-close {
            position: absolute;
            right: 0;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            font-size: 20px;
            line-height: 1;
            cursor: pointer;
            padding: 5px;
            color: inherit;
            opacity: 0.7;
            transition: opacity 0.2s ease;
        }
        
        .performance-banner-close:hover {
            opacity: 1;
        }
        
        .performance-banner-close:focus {
            outline: 2px solid currentColor;
            outline-offset: 2px;
        }
        
        @media (max-width: 768px) {
            .performance-banner {
                border-radius: 0;
                margin: 0;
            }
        }
        `;
        
        // Inietta gli stili se non esistono già
        if (!document.getElementById('performance-banner-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'performance-banner-styles';
            styleSheet.textContent = content;
            document.head.appendChild(styleSheet);
        }
    }
    
    // Determina il tipo di dispositivo
    getDeviceType() {
        const width = window.innerWidth;
        if (width <= 480) return 'mobile';
        if (width <= 768) return 'tablet';
        return 'desktop';
    }
    
    // Calcola la dimensione del font responsive
    getResponsiveFontSize() {
        const deviceType = this.getDeviceType();
        const baseSizes = {
            desktop: '14px',
            tablet: '13px',
            mobile: '12px'
        };
        return baseSizes[deviceType];
    }
    
    // Ottiene il messaggio corrente
    getCurrentMessage() {
        return this.config.messages[this.currentMessageIndex] || this.config.messages[0];
    }
    
    // Rotazione automatica dei messaggi
    rotateMessage() {
        if (this.config.messages.length <= 1) return;
        
        this.currentMessageIndex = (this.currentMessageIndex + 1) % this.config.messages.length;
        
        if (this.bannerElement) {
            const messageElement = this.bannerElement.querySelector('.performance-banner-message');
            if (messageElement) {
                messageElement.textContent = this.getCurrentMessage();
            }
        }
    }
    
    // Avvia la rotazione automatica
    startRotation() {
        if (this.config.autoRotate && this.config.messages.length > 1) {
            this.rotationTimer = setInterval(this.rotateMessage, this.config.rotateInterval);
        }
    }
    
    // Ferma la rotazione
    stopRotation() {
        if (this.rotationTimer) {
            clearInterval(this.rotationTimer);
            this.rotationTimer = null;
        }
    }
    
    // Setup degli event listeners
    setupEventListeners() {
        if (!this.bannerElement) return;
        
        // Close button
        const closeButton = this.bannerElement.querySelector('.performance-banner-close');
        if (closeButton) {
            closeButton.addEventListener('click', this.handleClose);
        }
        
        // Banner click
        this.bannerElement.addEventListener('click', this.handleClick);
        
        // Resize handler
        window.addEventListener('resize', this.handleResize);
        
        // Keyboard accessibility
        this.bannerElement.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.handleClose();
            }
        });
    }
    
    // Inserisce il banner nel DOM
    insertBanner() {
        if (!this.bannerElement) return;
        
        let targetElement;
        
        if (this.config.position === 'top' || this.config.position === 'fixed') {
            targetElement = document.body.firstChild;
            document.body.insertBefore(this.bannerElement, targetElement);
        } else {
            document.body.appendChild(this.bannerElement);
        }
        
        // Animazione di entrata
        requestAnimationFrame(() => {
            this.bannerElement.style.opacity = '0';
            this.bannerElement.style.transform = 'translateY(-100%)';
            
            requestAnimationFrame(() => {
                this.bannerElement.style.opacity = '1';
                this.bannerElement.style.transform = 'translateY(0)';
            });
        });
    }
    
    // Handler per la chiusura
    handleClose(event) {
        if (event) {
            event.stopPropagation();
        }
        
        this.close();
        
        // Callback onClose
        if (this.config.onClose && typeof this.config.onClose === 'function') {
            this.config.onClose();
        }
    }
    
    // Handler per il click
    handleClick(event) {
        // Non gestire click sul pulsante di chiusura
        if (event.target.classList.contains('performance-banner-close')) {
            return;
        }
        
        // Callback onClick
        if (this.config.onClick && typeof this.config.onClick === 'function') {
            this.config.onClick(event, this.getCurrentMessage());
        }
    }
    
    // Handler per il resize
    handleResize() {
        if (this.bannerElement) {
            // Riapplica gli stili responsive
            this.applyStyles(this.bannerElement);
        }
    }
    
    // Chiude il banner
    close() {
        if (!this.isVisible || !this.bannerElement) return;
        
        this.stopRotation();
        
        // Animazione di uscita
        this.bannerElement.style.opacity = '0';
        this.bannerElement.style.transform = 'translateY(-100%)';
        
        setTimeout(() => {
            if (this.bannerElement && this.bannerElement.parentNode) {
                this.bannerElement.parentNode.removeChild(this.bannerElement);
            }
            this.cleanup();
        }, 300);
        
        // Salva lo stato di chiusura
        if (this.config.persistClose) {
            this.setClosed();
        }
        
        this.isVisible = false;
    }
    
    // Pulisce le risorse
    cleanup() {
        this.stopRotation();
        
        // Rimuovi event listeners
        window.removeEventListener('resize', this.handleResize);
        
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        
        this.bannerElement = null;
    }
    
    // Metodi per la persistenza dello stato
    isClosed() {
        try {
            return localStorage.getItem(this.storageKey) === 'true';
        } catch (e) {
            return false;
        }
    }
    
    setClosed() {
        try {
            localStorage.setItem(this.storageKey, 'true');
        } catch (e) {
            // Ignora errori di localStorage
        }
    }
    
    // Reset dello stato di chiusura
    resetCloseState() {
        try {
            localStorage.removeItem(this.storageKey);
        } catch (e) {
            // Ignora errori di localStorage
        }
    }
    
    // Metodi pubblici per controllo esterno
    show() {
        if (!this.isVisible && this.isInitialized) {
            this.render();
        }
    }
    
    hide() {
        this.close();
    }
    
    updateMessage(newMessage, index = null) {
        if (index !== null && index >= 0 && index < this.config.messages.length) {
            this.config.messages[index] = newMessage;
        } else {
            this.config.messages[this.currentMessageIndex] = newMessage;
        }
        
        if (this.bannerElement) {
            const messageElement = this.bannerElement.querySelector('.performance-banner-message');
            if (messageElement) {
                messageElement.textContent = this.getCurrentMessage();
            }
        }
    }
    
    addMessage(message) {
        this.config.messages.push(message);
        
        // Riavvia la rotazione se era ferma
        if (this.config.autoRotate && !this.rotationTimer && this.config.messages.length > 1) {
            this.startRotation();
        }
    }
    
    // Destroy completo
    destroy() {
        this.close();
        this.cleanup();
        this.isInitialized = false;
    }
}

// Utility functions e factory
const BannerUtils = {
    // Crea un banner con configurazione rapida
    createSimpleBanner(message, options = {}) {
        return new PerformanceBanner({
            messages: [message],
            autoRotate: false,
            ...options
        });
    },
    
    // Crea un banner rotante
    createRotatingBanner(messages, options = {}) {
        return new PerformanceBanner({
            messages: messages,
            autoRotate: true,
            ...options
        });
    },
    
    // Crea un banner promozionale
    createPromoBanner(promoText, ctaText = "Scopri di più", options = {}) {
        const message = ctaText ? `${promoText} - ${ctaText}` : promoText;
        return new PerformanceBanner({
            messages: [message],
            backgroundColor: '#007bff',
            textColor: '#ffffff',
            borderColor: '#0056b3',
            ...options
        });
    },
    
    // Controlla se il browser supporta le funzionalità necessarie
    isSupported() {
        return !!(
            window.localStorage &&
            window.requestAnimationFrame &&
            document.createElement &&
            document.addEventListener
        );
    }
};

// Auto-inizializzazione se configurato
if (typeof window !== 'undefined') {
    window.PerformanceBanner = PerformanceBanner;
    window.BannerUtils = BannerUtils;
    
    // Supporto per inizializzazione via data attributes
    document.addEventListener('DOMContentLoaded', () => {
        const autoInitElements = document.querySelectorAll('[data-performance-banner]');
        autoInitElements.forEach(element => {
            try {
                const config = JSON.parse(element.getAttribute('data-performance-banner') || '{}');
                const banner = new PerformanceBanner(config);
                banner.init();
            } catch (e) {
                console.warn('Errore nell\'auto-inizializzazione del banner:', e);
            }
        });
    });
}

// Export per ambienti module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PerformanceBanner, BannerUtils };
}


