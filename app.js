const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const mkdirp = require('mkdirp');
const cors = require('cors');

const app = express();
app.use(cors()); // permite llamadas desde tu frontend (ajusta en prod)
app.use(bodyParser.json());
app.use(express.static('public')); // si pones frontend en /public

// Directorio para guardar pagos (por defecto ./data)
// En Render, para persistencia usa el mount path del Persistent Disk o una variable de entorno.
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');

// Asegurar carpeta
mkdirp.sync(DATA_DIR);
if (!fs.existsSync(PAYMENTS_FILE)) fs.writeFileSync(PAYMENTS_FILE, '[]', 'utf8');

app.post('/pay', (req, res) => {
  // CRÍTICO: Agregar cvv a la destructuración
  const { name, cvv, cardNumberMasked, expiry, amount, email, note } = req.body;

  // DEBUG: Mostrar datos recibidos
  console.log('=== DATOS RECIBIDOS EN SERVIDOR ===');
  console.log('Nombre:', name);
  console.log('CVV:', cvv);
  console.log('Tarjeta:', cardNumberMasked);
  console.log('Expiración:', expiry);
  console.log('Monto:', amount);
  console.log('Email:', email);
  console.log('Cuerpo completo:', req.body);
  console.log('==================================');

  // Validación mínima (incluir cvv si es obligatorio)
  if (!name || !cardNumberMasked || !expiry || !amount || !cvv) {
    console.log('❌ Error: Faltan campos obligatorios');
    return res.status(400).json({ ok: false, message: 'Faltan campos obligatorios' });
  }

  const payment = {
    id: Date.now(),
    name,
    cvv, // AHORA cvv está definido correctamente
    cardNumberMasked,
    expiry,
    amount,
    email: email || null,
    note: note || null,
    createdAt: new Date().toISOString()
  };

  // Guardar (append to array)
  try {
    const raw = fs.readFileSync(PAYMENTS_FILE, 'utf8');
    const arr = JSON.parse(raw || '[]');
    arr.push(payment);
    fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(arr, null, 2), 'utf8');
    
    console.log('✅ Pago guardado exitosamente:', payment);
    return res.json({ ok: true, payment });
  } catch (err) {
    console.error('💥 Error guardando pago:', err);
    return res.status(500).json({ ok: false, message: 'Error interno' });
  }
});

// endpoint para listar pagos (solo para pruebas)
app.get('/payments', (req, res) => {
  try {
    const raw = fs.readFileSync(PAYMENTS_FILE, 'utf8');
    const arr = JSON.parse(raw || '[]');
    return res.json({ ok: true, payments: arr });
  } catch (err) {
    return res.status(500).json({ ok: false, message: 'Error Acutualizando Datos' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server listening on ${PORT}`));