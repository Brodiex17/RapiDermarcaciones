const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
// Servir archivos estáticos del frontend (index.html, assets, etc.)
app.use(express.static(__dirname + '/..'));

// Endpoint para recibir las cotizaciones
app.post('/api/quote', async (req, res) => {
    const { nombre, correo, mensaje, phone } = req.body || {};

    if (!nombre || !correo || !mensaje || !phone) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        const host = process.env.SMTP_HOST || 'smtp.gmail.com';
        const port = parseInt(process.env.SMTP_PORT, 10) || 587;
        const secure = false;
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const emailTo = process.env.EMAIL_TO || 'info@rapi-demarcaciones.com';
        const emailFrom = process.env.EMAIL_FROM || user;

        if (!user || !pass || pass === 'PONER_AQUI_TU_APP_PASSWORD_DE_GOOGLE') {
            console.warn("ADVERTENCIA: Configura SMTP_USER y SMTP_PASS en el archivo .env");
            return res.status(400).json({
                error: "El servidor de correo no está configurado. Edita el archivo .env con tu App Password de Google."
            });
        }

        const transporter = nodemailer.createTransport({
            host: host,
            port: port,
            secure: secure,
            requireTLS: true,
            auth: { user, pass }
        });

        const mailOptions = {
            from: emailFrom,
            to: emailTo,
            replyTo: correo,
            subject: `Nueva Cotización Web de: ${nombre}`,
            text: `
Has recibido una nueva cotización desde tu sitio web:

Nombre del Cliente: ${nombre}
Correo de Contacto: ${correo}
Número de Teléfono: ${phone}

Mensaje / Requerimiento:
${mensaje}
            `,
        };

        // Enviar el correo
        await transporter.sendMail(mailOptions);

        return res.status(200).json({ success: true, message: "Cotización enviada exitosamente" });

    } catch (error) {
        console.error("Error enviando el correo:", error);
        let msg = error.message || "Error al conectar con el servidor de correo";
        if (error.code === 'EAUTH') {
            msg = "Error de autenticación SMTP (535): La contraseña o el usuario en el archivo .env son incorrectos.";
        }
        return res.status(500).json({ error: msg });
    }
});

// Arrancar el backend
app.listen(PORT, () => {
    console.log(`Backend de Rapi Demarcaciones corriendo en la dirección: http://localhost:${PORT}`);
    console.log(`Página principal disponible en: http://localhost:${PORT}`);
    console.log(`API de cotizaciones lista en: http://localhost:${PORT}/api/quote`);
});
