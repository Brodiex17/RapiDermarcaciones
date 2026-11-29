const nodemailer = require('nodemailer');
require('dotenv').config();

module.exports = async function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    const { nombre, correo, mensaje, phone } = req.body || {};

    if (!nombre || !correo || !mensaje || !phone) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    // Validar que las variables de entorno críticas estén configuradas
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const emailTo = process.env.EMAIL_TO || 'info@rapi-demarcaciones.com';

    if (!user || !pass) {
        console.error('Variables de entorno SMTP_USER o SMTP_PASS no configuradas.');
        return res.status(500).json({
            error: "El servidor de correo no está configurado. Contacte al administrador."
        });
    }

    try {
        // Configuración para Google Workspace / Gmail empresarial
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT, 10) || 587,
            secure: false,       // TLS en puerto 587
            requireTLS: true,
            auth: {
                user: user,
                pass: pass        // Para Gmail: usar una App Password de Google
            }
        });

        const fechaHora = new Date().toLocaleString('es-CR', {
            timeZone: 'America/Costa_Rica',
            dateStyle: 'full',
            timeStyle: 'short'
        });

        const mailOptions = {
            from: `"Rapi Demarcaciones Web" <${user}>`,
            to: emailTo,
            replyTo: correo,
            subject: `🚦 Nueva Cotización Web — ${nombre}`,
            html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- HEADER -->
        <tr>
          <td style="background:#F15A24;padding:32px 40px;border-radius:16px 16px 0 0;text-align:center;">
            <div style="color:#fff;font-size:28px;font-weight:900;letter-spacing:-1px;">RAPI DEMARCACIONES</div>
            <div style="color:rgba(255,255,255,0.85);font-size:13px;font-weight:600;letter-spacing:3px;text-transform:uppercase;margin-top:6px;">Nueva Solicitud de Cotización</div>
          </td>
        </tr>
        <!-- BODY -->
        <tr>
          <td style="background:#fff;padding:40px;border-radius:0 0 16px 16px;">
            <p style="margin:0 0 24px;font-size:16px;color:#1d1d1f;line-height:1.6;">Se ha recibido una nueva solicitud de cotización desde el sitio web. Aquí están los detalles:</p>

            <!-- Datos del cliente -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;border-radius:12px;overflow:hidden;margin-bottom:24px;">
              <tr>
                <td style="padding:16px 20px;border-bottom:1px solid #e8e8ed;">
                  <span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#86868b;">Nombre</span><br>
                  <span style="font-size:17px;font-weight:600;color:#1d1d1f;">${nombre}</span>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 20px;border-bottom:1px solid #e8e8ed;">
                  <span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#86868b;">Correo Electrónico</span><br>
                  <a href="mailto:${correo}" style="font-size:17px;font-weight:600;color:#F15A24;text-decoration:none;">${correo}</a>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 20px;">
                  <span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#86868b;">Teléfono</span><br>
                  <a href="tel:${phone}" style="font-size:17px;font-weight:600;color:#F15A24;text-decoration:none;">${phone}</a>
                </td>
              </tr>
            </table>

            <!-- Mensaje -->
            <div style="background:#fff7f4;border-left:4px solid #F15A24;border-radius:0 12px 12px 0;padding:20px 24px;margin-bottom:32px;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#86868b;margin-bottom:10px;">Mensaje / Requerimiento</div>
              <p style="margin:0;font-size:15px;color:#1d1d1f;line-height:1.7;white-space:pre-line;">${mensaje}</p>
            </div>

            <!-- CTA: Responder -->
            <div style="text-align:center;margin-bottom:32px;">
              <a href="mailto:${correo}?subject=Re: Cotización Rapi Demarcaciones" style="display:inline-block;background:#F15A24;color:#fff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:100px;">Responder al Cliente</a>
            </div>

            <hr style="border:none;border-top:1px solid #e8e8ed;margin:0 0 24px;">
            <p style="margin:0;font-size:12px;color:#86868b;text-align:center;">Recibido el ${fechaHora} · Rapi Demarcaciones · Tres Ríos, Cartago, Costa Rica</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
            `,
            // Versión texto plano como fallback
            text: `Nueva Cotización Web — Rapi Demarcaciones\n\nNombre: ${nombre}\nCorreo: ${correo}\nTeléfono: ${phone}\n\nMensaje:\n${mensaje}\n\nRecibido: ${fechaHora}`
        };

        await transporter.sendMail(mailOptions);
        return res.status(200).json({ success: true, message: "Cotización enviada exitosamente" });

    } catch (error) {
        console.error("Error enviando el correo:", error);
        let msg = "Ocurrió un error al enviar. Intente de nuevo más tarde.";
        if (error.code === 'EAUTH') {
            msg = "Error de autenticación. Revise las credenciales SMTP en las variables de entorno.";
        } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
            msg = "No se pudo conectar al servidor de correo. Verifique la configuración SMTP.";
        }
        return res.status(500).json({ error: msg });
    }
};
