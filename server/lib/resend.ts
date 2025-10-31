import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return {
    apiKey: connectionSettings.settings.api_key, 
    fromEmail: connectionSettings.settings.from_email
  };
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
export async function getUncachableResendClient() {
  const { apiKey } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail: connectionSettings.settings.from_email
  };
}

export async function sendEarlyAccessConfirmation(email: string) {
  try {
    const { client, fromEmail } = await getUncachableResendClient();
    
    const { data, error } = await client.emails.send({
      from: fromEmail,
      to: [email],
      subject: 'Welcome to SAMLCheck Early Access',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to SAMLCheck</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">🛡️ SAMLCheck</h1>
            </div>
            
            <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
              <h2 style="color: #1f2937; margin-top: 0;">Thanks for joining our early access list!</h2>
              
              <p style="color: #4b5563; font-size: 16px;">
                We're thrilled you're interested in SAMLCheck's professional PDF audit reports.
              </p>
              
              <p style="color: #4b5563; font-size: 16px;">
                You'll be among the first to know when we launch:
              </p>
              
              <ul style="color: #4b5563; font-size: 16px; padding-left: 20px;">
                <li>Professional PDF validation reports</li>
                <li>Downloadable audit documentation</li>
                <li>Enterprise-grade SAML security analysis</li>
                <li>Compliance-ready certification summaries</li>
              </ul>
              
              <div style="background: #f3f4f6; border-left: 4px solid #667eea; padding: 15px; margin: 25px 0; border-radius: 4px;">
                <p style="margin: 0; color: #4b5563; font-size: 14px;">
                  <strong>In the meantime:</strong> You can continue using SAMLCheck for free to validate your SAML metadata instantly at 
                  <a href="https://samlcheck.com" style="color: #667eea; text-decoration: none;">samlcheck.com</a>
                </p>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                Best regards,<br>
                The SAMLCheck Team
              </p>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
              <p style="margin: 5px 0;">
                SAMLCheck - Secure SAML Metadata Validator
              </p>
              <p style="margin: 5px 0;">
                <a href="https://samlcheck.com" style="color: #9ca3af; text-decoration: none;">samlcheck.com</a>
              </p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      throw new Error('Failed to send email');
    }

    console.log('✅ Confirmation email sent:', data);
    return data;
  } catch (error) {
    console.error('Error sending early access confirmation:', error);
    throw error;
  }
}
