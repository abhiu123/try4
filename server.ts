import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Parse JSON bodies
  app.use(express.json());

  // API proxy route to send email securely from the backend (Node environment has no CORS restriction)
  app.post("/api/send-email", async (req, res) => {
    const { accessToken, toEmail, otpCode } = req.body;
    if (!accessToken || !toEmail || !otpCode) {
      return res.status(400).json({ error: "Missing required parameters: accessToken, toEmail, and otpCode." });
    }

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; background-color: #f4f6f9; padding: 30px; margin: 0; color: #333333;">
        <div style="max-width: 550px; background-color: #ffffff; border-radius: 12px; margin: 0 auto; box-shadow: 0 4px 15px rgba(0,0,0,0.05); overflow: hidden; border: 1px solid #e1e8ed;">
          <div style="background-color: #1e3a8a; padding: 24px; text-align: center; color: #ffffff;">
            <h2 style="margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;">MKG Groups Security Gateway</h2>
          </div>
          <div style="padding: 30px; line-height: 1.6;">
            <p style="margin-top: 0; font-size: 15px;">Hello Administrator,</p>
            <p style="font-size: 14px; color: #4b5563;">You requested a passcode recovery for your administrative panel. Please use the secure authorization code below to complete your sign-in.</p>
            
            <div style="text-align: center; margin: 25px 0;">
              <span style="display: inline-block; background-color: #f1f5f9; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 12px 24px; font-size: 24px; font-weight: 900; letter-spacing: 5px; color: #1e40af; font-family: 'Courier New', Courier, monospace;">
                ${otpCode}
              </span>
            </div>
            
            <p style="font-size: 12px; color: #6b7280; margin-bottom: 0;">This security code is active for 15 minutes. If you did not request this recovery code, please secure your administrative access credentials immediately.</p>
          </div>
          <div style="background-color: #f8fafc; padding: 15px 30px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #94a3b8; font-family: monospace;">
            FIPS 140-2 ENCRYPTION ACTIVE
          </div>
        </div>
      </div>
    `;

    const encodeBase64Url = (str: string): string => {
      const base64 = Buffer.from(str, 'utf-8').toString('base64');
      return base64
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
    };

    const mimeParts = [
      `To: ${toEmail}`,
      `Subject: Administrative Passcode Recovery OTP - MKG Groups Portal`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=utf-8`,
      `Content-Transfer-Encoding: 7bit`,
      ``,
      htmlBody
    ];
    const rawEmail = encodeBase64Url(mimeParts.join('\r\n'));

    try {
      const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ raw: rawEmail })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Gmail API Error Response:', errorText);
        let errorMsg = 'Failed to send message via Gmail API.';
        try {
          const errJson = JSON.parse(errorText);
          errorMsg = errJson?.error?.message || errorMsg;
        } catch (_) {}
        return res.status(response.status).json({ error: errorMsg });
      }

      const data = await response.json();
      return res.json({ success: true, data });
    } catch (error: any) {
      console.error('Error in proxy send-email:', error);
      return res.status(500).json({ error: error?.message || 'Failed to send message via proxy server.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
