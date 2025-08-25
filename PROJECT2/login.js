// 1. Seleziono il form e i campi
const loginForm     = document.getElementById('loginForm');
const emailInput    = document.getElementById('loginEmail');
const passwordInput = document.getElementById('loginPassword');
const successMsg    = document.getElementById('loginSuccess');

// 2. Funzione di validazione email con regex base
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// 3. Mostra messaggio di errore vicino all'input
function showError(inputElem, message) {
  const errorElem = inputElem.parentElement.querySelector('.error-message');
  errorElem.innerText = message;
  errorElem.style.display = 'block';
  inputElem.classList.add('invalid');
}

// 4. Pulisce eventuali errori
function clearError(inputElem) {
  const errorElem = inputElem.parentElement.querySelector('.error-message');
  errorElem.innerText = '';
  errorElem.style.display = 'none';
  inputElem.classList.remove('invalid');
}

// 5. Alla sottomissione del form…
loginForm.addEventListener('submit', function(event) {
  event.preventDefault();            // Blocca submit tradizionale
  let isValid = true;               // Flag di validità

  // Reset errori e nascondi messaggio di successo
  [emailInput, passwordInput].forEach(clearError);
  successMsg.style.display = 'none';

  const emailVal    = emailInput.value.trim();
  const passwordVal = passwordInput.value;

  // Validazione email
  if (!isValidEmail(emailVal)) {
    showError(emailInput, 'Inserisci un indirizzo email valido.');
    isValid = false;
  }

  // Validazione password non vuota
  if (passwordVal === '') {
    showError(passwordInput, 'La password è obbligatoria.');
    isValid = false;
  }

  if (!isValid) return;

  // 6. Controllo credenziali in localStorage
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user  = users.find(u => u.email === emailVal && u.password === passwordVal);

  if (!user) {
    // Credenziali non valide
    showError(passwordInput, 'Email o password errati.');
    return;
  }

  // 7. Login riuscito
  successMsg.style.display = 'block';
  loginForm.reset();
});
