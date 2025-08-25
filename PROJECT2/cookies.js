 <!-- Caricamento sicuro e asincrono del cookieconsent -->

(function(){
  const MyCookieManager = {
    debug: false,
    loadCookieConsent: function() {
      return new Promise((resolve, reject) => {
        if(window.CookieConsent){
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = "https://cdn.jsdelivr.net/gh/orestbida/cookieconsent@3.1.0/dist/cookieconsent.umd.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Errore caricamento cookieconsent script"));
        document.head.appendChild(script);
      });
    },
    init: function(){
      if(!window.CookieConsent){
        if(this.debug) console.warn("CookieConsent non trovato.");
        return;
      }

      CookieConsent.run({
        cookie: {
          name: 'cc_cookie',
          domain: location.hostname,
          path: '/',
          expiresAfterDays: 365,
          sameSite: "Lax",
          secure: location.protocol === 'https:'
        },

        // Disabilitato gestione automatica per evitare interferenze
        manageScriptTags: false,
        autoClearCookies: false,
        hideFromBots: true,
        revision: 1,

        guiOptions: {
          consentModal: {
            layout: 'cloud',
            position: 'bottom center',
            equalWeightButtons: true,
            flipButtons: false
          },
          preferencesModal: {
            layout: 'box',
            position: 'left',
            equalWeightButtons: true,
            flipButtons: false
          }
        },

        categories: {
          necessary: {
            enabled: true,
            readOnly: true,
            autoClear: {
              cookies: [
                { name: /^cc_cookie$/ },
                { name: /^PHPSESSID$/ },
                { name: /^JSESSIONID$/ }
              ]
            }
          },
          analytics: {
            enabled: false,
            readOnly: false,
            autoClear: {
              cookies: [
                { name: /^_ga/ },
                { name: '_gid' },
                { name: '_gat' },
                { name: '__utma' },
                { name: '__utmb' },
                { name: '__utmc' },
                { name: '__utmz' },
                { name: '__utmt' }
              ],
              reloadPage: false
            },
            services: {
              ga: {
                label: 'Google Analytics',
                onAccept: () => {
                  if(MyCookieManager.debug) console.log('Google Analytics abilitato');
                  // Inserire qui l’inizializzazione di Google Analytics
                  if(typeof gtag === 'function'){
                    gtag('config', 'GA_MEASUREMENT_ID');
                  }
                },
                onReject: () => {
                  if(MyCookieManager.debug) console.log('Google Analytics disabilitato');
                }
              }
            }
          },
          marketing: {
            enabled: false,
            readOnly: false,
            autoClear: {
              cookies: [
                { name: '_fbp' },
                { name: '_fbc' },
                { name: 'fr' },
                { name: /^_gcl_/ },
                { name: '__Secure-3PAPISID' },
                { name: '__Secure-3PSID' }
              ],
              reloadPage: false
            },
            services: {
              facebook: {
                label: 'Facebook Pixel',
                onAccept: () => {
                  if(MyCookieManager.debug) console.log('Facebook Pixel abilitato');
                  // Inserire qui l’inizializzazione Facebook Pixel
                  if(typeof fbq === 'function'){
                    fbq('init', 'YOUR_PIXEL_ID');
                    fbq('track', 'PageView');
                  }
                },
                onReject: () => {
                  if(MyCookieManager.debug) console.log('Facebook Pixel disabilitato');
                }
              }
            }
          },
          personalization: {
            enabled: false,
            readOnly: false,
            autoClear: {
              cookies: [
                { name: 'user_preferences' },
                { name: 'theme_mode' },
                { name: /^custom_/ }
              ]
            }
          }
        },

        language: {
          default: 'it',
          autoDetect: 'browser',
          rtl: 'rtl',
          translations: {
            it: {
              consentModal: {
                title: '🍪 Utilizziamo i Cookie',
                description: 'Utilizziamo i cookie per migliorare la tua esperienza di navigazione, analizzare il traffico del sito e per finalità di marketing.',
                acceptAllBtn: 'Accetta tutto',
                acceptNecessaryBtn: 'Solo necessari',
                showPreferencesBtn: 'Gestisci preferenze',
                footer: '<a href="/privacy-policy">Privacy Policy</a><br><a href="/cookie-policy">Cookie Policy</a>'
              },
              preferencesModal: {
                title: 'Gestisci le tue preferenze sui Cookie',
                acceptAllBtn: 'Accetta tutto',
                acceptNecessaryBtn: 'Rifiuta tutto',
                savePreferencesBtn: 'Salva preferenze',
                closeIconLabel: 'Chiudi',
                serviceCounterLabel: 'Servizio|Servizi',
                sections: [
                  {
                    title: 'Utilizzo dei Cookie',
                    description: 'Utilizziamo i cookie per garantire le funzionalità di base del sito web e per migliorare la tua esperienza online. Puoi scegliere per ogni categoria di attivare/disattivare quando vuoi.'
                  },
                  {
                    title: 'Cookie Strettamente Necessari',
                    description: 'Questi cookie sono essenziali per il corretto funzionamento del sito web.',
                    linkedCategory: 'necessary'
                  },
                  {
                    title: 'Cookie Analitici',
                    description: 'Questi cookie ci permettono di contare le visite e fonti di traffico.',
                    linkedCategory: 'analytics'
                  },
                  {
                    title: 'Cookie di Marketing',
                    description: 'Questi cookie vengono utilizzati per fornire contenuti pubblicitari più rilevanti per te.',
                    linkedCategory: 'marketing'
                  },
                  {
                    title: 'Cookie di Personalizzazione',
                    description: 'Questi cookie permettono di ricordare le tue preferenze.',
                    linkedCategory: 'personalization'
                  },
                  {
                    title: 'Ulteriori informazioni',
                    description: 'Per qualsiasi domanda, <a href="/contatti">contattaci</a>.'
                  }
                ]
              }
            }
          }
        },

        onFirstConsent: ({cookie}) => {
          if(MyCookieManager.debug) console.log('🍪 Primo consenso ricevuto:', cookie);
        },

        onConsent: ({cookie}) => {
          if(MyCookieManager.debug) console.log('✅ Consenso aggiornato:', cookie);
          // Eventuali azioni aggiuntive alla modifica del consenso
        },

        onChange: ({cookie, changedCategories}) => {
          if(MyCookieManager.debug) console.log('🔄 Preferenze cambiate:', changedCategories);
        },

        onModalReady: ({modalName}) => {
          if(MyCookieManager.debug) console.log('📦 Modal pronto:', modalName);
        },

        onModalShow: ({modalName}) => {
          if(MyCookieManager.debug) console.log('👁️ Modal mostrato:', modalName);
        },

        onModalHide: ({modalName}) => {
          if(MyCookieManager.debug) console.log('🙈 Modal nascosto:', modalName);
        }
      });
    }
  };

  // Avvio gestione cookie consent
  MyCookieManager.loadCookieConsent()
    .then(() => {
      MyCookieManager.init();
    })
    .catch(err => {
      console.error('Errore nel caricamento del Cookie Consent:', err);
    });

  // Espongo funzioni di utilità in modo sicuro
  window.MyCookieManager = {
    isCategoryAccepted: (cat) => window.CookieConsent ? CookieConsent.acceptedCategory(cat) : false,
    openCookieSettings: () => window.CookieConsent ? CookieConsent.showPreferences() : null,
    resetCookieConsent: () => {
      if(window.CookieConsent) {
        CookieConsent.reset(true);
        location.reload();
      }
    }
  };
})();
</script>

<!-- Esempi di script cookie categorizzati da attivare solo se accettati -->
<!-- Google Analytics (categoria analytics) -->
<script data-category="analytics" async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script data-category="analytics">
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>

<!-- Facebook Pixel (categoria marketing) -->
<script data-category="marketing">
  !function(f,b,e,v,n,t,s){
    if(f.fbq)return;n=f.fbq=function(){
      n.callMethod? n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)
  }(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', 'YOUR_PIXEL_ID');
  fbq('track', 'PageView');
