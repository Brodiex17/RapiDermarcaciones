const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const quoteHandler = require('../api/quote');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
// Servir archivos estáticos del frontend (index.html, assets, etc.)
app.use(express.static(path.join(__dirname, '..')));

// Endpoint unificado con la función serverless de Vercel (/api/quote)
app.all('/api/quote', (req, res) => quoteHandler(req, res));

// Arrancar el backend
app.listen(PORT, () => {
    console.log(`Backend de Rapi Demarcaciones corriendo en: http://localhost:${PORT}`);
    console.log(`Página principal disponible en: http://localhost:${PORT}`);
    console.log(`API de cotizaciones lista en: http://localhost:${PORT}/api/quote`);
});
