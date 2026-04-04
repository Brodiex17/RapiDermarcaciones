const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
    // CORS headers just in case
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Metodo no permitido' });
    }

    const { nombre, correo, mensaje, phone } = req.body || {};

    if (!nombre || !correo || !mensaje || !phone) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'fabrizio26hernandez@gmail.com', 
                pass: 'raki hbhk vtwe odck'           
            }
        });

        const mailOptions = {
            from: 'tu_correo_de_envio@gmail.com',
            to: 'fabrizio26hernandez@gmail.com',      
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

        await transporter.sendMail(mailOptions);
        return res.status(200).json({ success: true, message: "Cotización enviada exitosamente" });

    } catch (error) {
        console.error("Error enviando el correo:", error);
        return res.status(500).json({ error: "Fallo al enviar la cotización" });
    }
};
