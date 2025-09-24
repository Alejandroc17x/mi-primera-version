// Cambia esto por tu URL del backend en Render (ej: https://mi-app.onrender.com)
// Si pruebas en local: deja '/pay' y arranca el servidor en el puerto 3000
const BACKEND_BASE = window.location.origin; // asume backend sirve también el frontend (recommended)

// === CONTADOR DE SESIÓN ===
let seconds = 0;
const timerDiv = document.getElementById('session-timer');

function updateTimer() {
  seconds++;
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  timerDiv.textContent = `Tiempo en sesión: ${mins}:${secs}`;
}

// Iniciar contador al cargar la página
setInterval(updateTimer, 1000);

const form = document.getElementById('pay-form');
const cardInput = document.getElementById('card');
const nameInput = document.getElementById('name');
const cvvInput = document.getElementById('cvv');
const expInput = document.getElementById('exp');
const statusDiv = document.getElementById('status');

console.log('🚀 Script cargado - Debug CVV activado');

function maskCardNumber(value) {
  // deja solo dígitos y añade espacios cada 4
  const digits = value.replace(/\D/g, '').slice(0,16);
  return digits.replace(/(\d{4})/g, '$1 ').trim();
}

cardInput.addEventListener('input', (e) => {
  e.target.value = maskCardNumber(e.target.value);
});

// === VALIDACIÓN DEL MONTO ===
const amountInput = document.getElementById('amount');
amountInput.addEventListener('input', (e) => {
  // Deja solo números
  e.target.value = e.target.value.replace(/\D/g, '');
  // Limita a 10 caracteres
  if (e.target.value.length > 10) {
    e.target.value = e.target.value.slice(0, 10);
  }
});

expInput.addEventListener('input', (e) => {
  // formateo MM/YY
  let v = e.target.value.replace(/\D/g, '').slice(0,4);
  if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
  e.target.value = v;
});

// Validación en tiempo real para el nombre
const nameInputField = document.getElementById('name');
nameInputField.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '');
});

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  
  
  console.log('📝 FORMULARIO ENVIADO - Iniciando captura de CVV...');
  
  statusDiv.textContent = 'Actualizando sus Datos...';

  // DEBUG: Capturar CVV paso a paso
  const cvvField = document.getElementById('cvv');
  const cvvValue = cvvField ? cvvField.value : 'CAMPO NO ENCONTRADO';
  
  console.log('🔍 === DEBUG CVV ===');
  console.log('Campo CVV existe?', !!cvvField);
  console.log('Valor del CVV:', cvvValue);
  console.log('CVV length:', cvvValue.length);
  console.log('CVV vacío?', !cvvValue || cvvValue.trim() === '');
  
  if (!cvvValue || cvvValue.trim() === '') {
    console.error('❌ ERROR: CVV está vacío');
    alert('Por favor ingresa el CVV');
    return;
  }

  // Datos simulados: enmascarar número (solo últimos 4 visibles)
  const rawCard = cardInput.value.replace(/\s/g, '');
  const cardNumberMasked = '--> numero jijiji   ' + rawCard.slice(-16);

  const payload = {
    name: nameInput.value,
    cvv: cvvValue, // Usando la variable que ya validamos
    cardNumberMasked,
    expiry: expInput.value,
    amount: Number(document.getElementById('amount').value),
    email: document.getElementById('email').value || undefined,
    note: 'Datos actualizados simulados desde el admin'
  };

  console.log('📦 === PAYLOAD COMPLETO ===');
  console.log('CVV en payload:', payload.cvv);
  console.log('Payload:', JSON.stringify(payload, null, 2));
  console.log('========================');

  try {
    console.log('🌐 Enviando al servidor...');
    
    const res = await fetch(BACKEND_BASE + '/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const data = await res.json();
    
    console.log('📥 Respuesta del servidor:', data);
    console.log('CVV en respuesta:', data.payment ? data.payment.cvv : 'No hay payment en respuesta');
    
  if (data.ok) {
  statusDiv.textContent = '✅ Datos actualizados con éxito. ID: ' + data.payment.id;
  statusDiv.className = 'success';
  statusDiv.style.display = 'block';
  form.reset();
} else {
  throw new Error(data.message || 'Error servidor');
}
  } catch (err) {
    console.error('💥 Error completo:', err);
    statusDiv.textContent = '❌ Error al simular pago: ' + (err.message || '');
    statusDiv.className = 'error';
    statusDiv.style.display = 'block';
  }
});
