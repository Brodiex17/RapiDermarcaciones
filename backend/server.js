const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors()); // Permite peticiones del frontend (que probablemente corre en otro puerto/archivo)
app.use(express.json());

// Endpoint para recibir las cotizaciones
app.post('/api/quote', async (req, res) => {
    const { nombre, correo, mensaje, phone } = req.body;

    if (!nombre || !correo || !mensaje || !phone) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        // --- CONFIGURACIÓN DEL CORREO DE ENVÍO ---
        // Aquí deberás configurar el correo DESDE el cual se van a enviar los mensajes.
        // Si usas Gmail, tu "pass" debe ser una "Contraseña de aplicación" de Google de 16 dígitos, 
        // NO tu contraseña normal.
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'fabrizio26hernandez@gmail.com', // <-- CAMBIAR: El correo que enviará (puede ser el tuyo mismo)
                pass: 'raki hbhk vtwe odck'           // <-- CAMBIAR: Contraseña de aplicación de Google
            }
        });

        const mailOptions = {
            from: 'tu_correo_de_envio@gmail.com',
            to: 'fabrizio26hernandez@gmail.com',      // <-- Destino final que me pediste
            subject: `Nueva Cotización Web de: ${nombre}`,
            text: `

Has recibido una nueva cotización desde tu sitio web:

Nombre del Cliente: ${nombre}
Correo de Contacto: ${correo}
Numero de telefono: ${phone}

Mensaje / Requerimiento:
${mensaje}
            `,
        };

        // Enviar el correo
        await transporter.sendMail(mailOptions);

        res.status(200).json({ success: true, message: "Cotización enviada exitosamente" });

    } catch (error) {
        console.error("Error enviando el correo:", error);
        res.status(500).json({ error: "Fallo al enviar la cotización" });
    }
});

// Arrancar el backend
app.listen(PORT, () => {
    console.log(`Backend de Rapi Demarcaciones corriendo en la dirección: http://localhost:${PORT}`);
    console.log(`¡API lista para recibir peticiones en http://localhost:${PORT}/api/quote!`);
});
