
        // Questo è l
        const banner = new PerformanceBanner({
            messages: ['Benvenuto sul nostro sito!'],
            position: 'top'
        });
        banner.init();
 
    


document.addEventListener('DOMContentLoaded', function() {
    console.log('Script caricato correttamente');
    
    const footerContainer = document.getElementById('footer-banner-container');
    
    if (footerContainer) {
        console.log('Container trovato');
        
        // Messaggi che ruoteranno
        const messages = [
            '🎉 Benvenuto sul nostro sito!',
            '📧 Iscriviti alla newsletter per offerte esclusive',
            '🚚 Spedizione gratuita sopra €50',
            '💬 Assistenza clienti H24'
        ];
        
        let currentMessageIndex = 0;
        
        // Crea il banner
        const banner = document.createElement('div');
        banner.style.cssText = `
            
            height: 80px;
            background-color: #343a40;
            color: #ffffff;
            margin: 20px auto;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            font-family: Arial, sans-serif;
            font-size: 16px;
            border-radius: 8px;
            padding: 0 20px;
            box-sizing: border-box;
        `;
        
        // Aggiungi il messaggio
        const messageElement = document.createElement('div');
        messageElement.textContent = messages[currentMessageIndex];
        banner.appendChild(messageElement);
        
        // Inserisci il banner nel container
        footerContainer.appendChild(banner);
        
        console.log('Banner creato e inserito');
        
        // Funzione per cambiare messaggio
        function rotateMessage() {
            currentMessageIndex = (currentMessageIndex + 1) % messages.length;
            messageElement.textContent = messages[currentMessageIndex];
        }
        
        // Ruota messaggi ogni 5 secondi
        setInterval(rotateMessage, 5000);
        
        // Responsive per mobile
        function makeResponsive() {
            if (window.innerWidth <= 768) {
                banner.style.fontSize = '14px';
                banner.style.height = '60px';
                banner.style.padding = '0 15px';
                banner.style.borderRadius = '0';
            } else {
                banner.style.fontSize = '16px';
                banner.style.height = '80px';
                banner.style.padding = '0 20px';
                banner.style.borderRadius = '8px';
            }
        }
        
        // Applica responsive al caricamento e al resize
        makeResponsive();
        window.addEventListener('resize', makeResponsive);
        
    } else {
        console.error('Container footer-banner-container non trovato!');
    }
});
