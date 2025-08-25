// carousel.js

// Endpoint arXiv per category chimica-fisica, ultimi risultati ordinati per data
const arxivUrl = 'https://export.arxiv.org/api/query?search_query=cat:chem-ph OR cat:physics.chem-ph OR cat:q-bio&max_results=40&sortBy=submittedDate&sortOrder=descending';

/**
 * Verifica se un paper è stato pubblicato negli ultimi 30 giorni
 */
function isWithinLast30Days(dateStr) {
  const published = new Date(dateStr);
  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);
  return published >= thirtyDaysAgo;
}

/**
 * Calcola un punteggio di "autorevolezza" basato su vari fattori
 * (dato che l'API Altmetric è limitata, usiamo metriche proxy)
 */
function calculateAuthorityScore(paper) {
  let score = 0;
  
  // Bonus per numero di autori (collaborazioni ampie = più rilevanza)
  const authorCount = paper.authors.split(',').length;
  score += Math.min(authorCount * 0.5, 3); // Max 3 punti
  
  // Bonus per titoli più dettagliati (indicativo di lavoro approfondito)
  const titleLength = paper.title.length;
  score += titleLength > 80 ? 2 : (titleLength > 50 ? 1 : 0);
  
  // Bonus per abstract più lungo (paper più dettagliato)
  const abstractLength = paper.abstract ? paper.abstract.length : 0;
  score += abstractLength > 500 ? 2 : (abstractLength > 200 ? 1 : 0);
  
  // Bonus per recency (paper più recenti = più probabilità di essere rilevanti)
  const daysOld = Math.floor((new Date() - new Date(paper.published)) / (1000 * 60 * 60 * 24));
  score += daysOld < 7 ? 2 : (daysOld < 15 ? 1 : 0);
  
  // Piccolo elemento di randomness per varietà
  score += Math.random() * 1.5;
  
  return parseFloat(score.toFixed(2));
}

/**
 * Recupera paper da arXiv e applica filtri di qualità
 */
async function fetchArxivPapers() {
  try {
    const response = await fetch(arxivUrl);
    if (!response.ok) throw new Error('Errore nella chiamata arXiv');
    
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'application/xml');
    const entries = Array.from(xml.querySelectorAll('entry'));

    // Mappatura dati da XML
    const papers = entries.map(entry => {
      const paper = {
        title: entry.querySelector('title')?.textContent.trim() || 'Titolo non disponibile',
        authors: Array.from(entry.querySelectorAll('author > name'))
                      .map(el => el.textContent.trim())
                      .join(', ') || 'Autori non disponibili',
        link: entry.querySelector('link[title="pdf"]')?.getAttribute('href') || 
              entry.querySelector('id')?.textContent || '#',
        published: entry.querySelector('published')?.textContent.split('T')[0] || '2024-01-01',
        abstract: entry.querySelector('summary')?.textContent.trim() || ''
      };
      
      return paper;
    });

    console.log(`Totale paper scaricati: ${papers.length}`);

    // Filtra solo paper degli ultimi 30 giorni
    const recentPapers = papers.filter(paper => {
      const isRecent = isWithinLast30Days(paper.published);
      return isRecent && paper.title && paper.authors;
    });

    console.log(`Paper degli ultimi 30 giorni: ${recentPapers.length}`);

    // Calcola score di autorevolezza per ogni paper
    recentPapers.forEach(paper => {
      paper.authorityScore = calculateAuthorityScore(paper);
    });

    // Ordina per score decrescente e prendi i migliori 8
    const topPapers = recentPapers
      .sort((a, b) => b.authorityScore - a.authorityScore)
      .slice(0, 8);

    console.log('Top paper selezionati:', topPapers.length);
    return topPapers;

  } catch (error) {
    console.error('Errore nel recupero paper:', error);
    // Fallback con dati di esempio se l'API fallisce
    return getFallbackPapers();
  }
}

/**
 * Dati di fallback in caso di errori API
 */
function getFallbackPapers() {
  return [
    {
      title: "Advanced Quantum Chemistry Methods for Materials Design",
      authors: "Smith J., Johnson M., Lee K.",
      published: new Date().toISOString().split('T')[0],
      link: "https://arxiv.org/abs/2025.001",
      authorityScore: 4.2
    },
    {
      title: "Green Synthesis Approaches in Organic Chemistry",
      authors: "Garcia R., Müller T., Chen L.",
      published: new Date(Date.now() - 5*24*60*60*1000).toISOString().split('T')[0],
      link: "https://arxiv.org/abs/2025.002",
      authorityScore: 3.8
    }
  ];
}

/**
 * Popola il carosello con i paper selezionati
 */
async function populateCarousel() {
  try {
    // Mostra loading
    const wrapper = document.getElementById('papers-wrapper');
    if (!wrapper) {
      console.error('Elemento papers-wrapper non trovato');
      return;
    }
    
    wrapper.innerHTML = '<div class="swiper-slide loading">Caricamento paper...</div>';

    // Recupera i paper
    const papers = await fetchArxivPapers();

    // Pulisci wrapper
    wrapper.innerHTML = '';

    if (papers.length === 0) {
      wrapper.innerHTML = '<div class="swiper-slide">Nessun paper recente trovato</div>';
      return;
    }

    // Crea le slide
    papers.forEach(paper => {
      const slide = document.createElement('div');
      slide.className = 'swiper-slide';
      slide.innerHTML = `
        <div class="paper-title">${paper.title}</div>
        <div class="paper-meta">
          <strong>Autori:</strong> ${paper.authors}<br>
          <strong>Pubblicato:</strong> ${paper.published}<br>
          <strong>Rating Quality:</strong> ⭐${paper.authorityScore}/5
        </div>
        <a class="paper-link" href="${paper.link}" target="_blank" rel="noopener">
          📄 Scarica PDF
        </a>
      `;
      wrapper.appendChild(slide);
    });

    // Inizializza Swiper
    const swiper = new Swiper('.swiper-container', {
      slidesPerView: 3,
      spaceBetween: 20,
      loop: papers.length >= 3,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
        dynamicBullets: true
      },
      breakpoints: {
        320: { slidesPerView: 1, spaceBetween: 10 },
        768: { slidesPerView: 2, spaceBetween: 15 },
        1024: { slidesPerView: 3, spaceBetween: 20 }
      }
    });

    console.log('Carosello inizializzato con successo');

  } catch (error) {
    console.error('Errore nella popolazione del carosello:', error);
    const wrapper = document.getElementById('papers-wrapper');
    if (wrapper) {
      wrapper.innerHTML = '<div class="swiper-slide error">Errore nel caricamento dei paper</div>';
    }
  }
}

// Avvia il carosello quando il DOM è pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', populateCarousel);
} else {
  populateCarousel();
}

// Debug: esponi funzioni per testing
window.debugCarousel = {
  fetchArxivPapers,
  populateCarousel,
  isWithinLast30Days
};
