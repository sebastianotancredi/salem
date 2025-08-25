
// NAMESPACE ISOLATO - evita conflitti con altre funzioni[139]
(function() {
    'use strict';

    
    // Variabili private nel closure - non accessibili dall'esterno
    const langBtn = document.getElementById('langSwitcherBtn');
    const langDropdown = document.getElementById('langDropdown');
    const langOptions = langDropdown.querySelectorAll('.lang-option');
    
    // Funzione per aprire/chiudere dropdown (privata)
    function toggleLanguageDropdown() {
        langDropdown.classList.toggle('show');
    }
    
     // Funzione per selezionare lingua (privata)
function selectLanguageOption(langCode) {
    // Trova l'elemento con il data-lang corrispondente
    const selectedOption = langDropdown.querySelector('[data-lang="' + langCode + '"]');
    const targetHref = selectedOption ? selectedOption.getAttribute('data-href') : null;
    
    if (targetHref) {
        window.location.href = targetHref;
    }
    
    langDropdown.classList.remove('show');
}
    
    // Event listener per il bottone
    if (langBtn) {
        langBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggleLanguageDropdown();
        });
    }
    
    // Event listener per le opzioni lingua
    langOptions.forEach(function(option) {
        option.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const selectedLang = this.getAttribute('data-lang');
            selectLanguageOption(selectedLang);
        });
    });
    
    // Chiude dropdown cliccando fuori
    document.addEventListener('click', function(e) {
        if (langBtn && langDropdown && 
            !langBtn.contains(e.target) && 
            !langDropdown.contains(e.target)) {
            langDropdown.classList.remove('show');
        }
    });
    
    // Chiude dropdown con tasto ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && langDropdown.classList.contains('show')) {
            langDropdown.classList.remove('show');
        }
    });
    
})(); // IIFE - esegue immediatamente e isola tutto
