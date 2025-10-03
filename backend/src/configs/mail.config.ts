import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API)
const domain = process.env.PUBLIC_APP_URL;

export const sendVerificationEmail = async (email: string, token: string) => {
    await resend.emails.send({
        from: 'hello@mail.workbymh.site',
        to: email,
        subject: "Verify your Email",
        html: `<!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email Address</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #ffffff;
              border-radius: 8px;
              padding: 30px;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              max-width: 150px;
              margin-bottom: 20px;
            }
            h1 {
              color: #2c3e50;
              margin-bottom: 20px;
            }
            .verification-code {
              background-color: #f8f9fa;
              border-radius: 4px;
              padding: 15px;
              font-size: 32px;
              letter-spacing: 8px;
              text-align: center;
              font-weight: bold;
              margin: 25px 0;
              color: #2c3e50;
            }
            .expiration {
              background-color: #edf7ff;
              border-left: 4px solid #3498db;
              padding: 12px;
              margin: 20px 0;
            }
            .footer {
              margin-top: 30px;
              font-size: 12px;
              color: #7f8c8d;
              text-align: center;
            }
            .divider {
              border-top: 1px solid #eaeaea;
              margin: 20px 0;
            }
            .help-text {
              background-color: #f9f9f9;
              padding: 15px;
              border-radius: 4px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Verify Your Email Address</h1>
            </div>
            
            <p>Hello,</p>
            
            <p>Thank you for registering! To complete your registration and verify your email address, please enter the verification code below on the verification page:</p>
            
            <div class="verification-code">${token}</div>
            
            <div class="expiration">
              <p><strong>Important:</strong> This verification code will expire in 60 minutes.</p>
            </div>
            
            <p>If you didn't create an account with us, you can safely ignore this email.</p>
            
            <div class="help-text">
              <p><strong>Need help?</strong> If you're having trouble verifying your email, please contact our support team at <a href="mailto:support@yourcompany.com">support@yourcompany.com</a>.</p>
            </div>
            
            <div class="divider"></div>
            
            <div class="footer">
              <p>This email was sent to ${email} as part of your registration process.</p>
              <p>&copy; 2025 Wellappoint. All rights reserved.</p>
              <p>123 Business Street, City, ABC</p>
            </div>
          </div>
        </body>
        </html>`
    })
}

export const sendPasswordEmail = async (email: string, token: string) => {
    await resend.emails.send({
        from: 'hello@mail.workbymh.site',
        to: email,
        subject: `Reset Your Password of Email ${email}`,
        html: `<!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
            body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            }
            .container {
            background-color: #ffffff;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            }
            .header {
            text-align: center;
            margin-bottom: 30px;
            }
            .logo {
            max-width: 150px;
            margin-bottom: 20px;
            }
            h1 {
            color: #2c3e50;
            margin-bottom: 20px;
            }
            .button {
            display: inline-block;
            background-color: #3498db;
            color: white;
            text-decoration: none;
            padding: 12px 25px;
            border-radius: 4px;
            margin: 20px 0;
            font-weight: 500;
            }
            .footer {
            margin-top: 30px;
            font-size: 12px;
            color: #7f8c8d;
            text-align: center;
            }
            .divider {
            border-top: 1px solid #eaeaea;
            margin: 20px 0;
            }
            .warning {
            background-color: #fef9e7;
            border-left: 4px solid #f1c40f;
            padding: 12px;
            margin: 20px 0;
            }
        </style>
        </head>
        <body>
        <div class="container">
            <div class="header">
            <h1>Password Reset Request</h1>
            </div>
            
            <p>Hello,</p>
            
            <p>We received a request to reset your password. If you didn't make this request, you can safely ignore this email.</p>
            
            <p>To reset your password, please click the button below:</p>
            
            <div style="text-align: center;">
            <a href="${domain}/reset-password/${token}" class="button">Reset Password</a>
            </div>
            
            <div class="warning">
            <p><strong>Note:</strong> This link will expire in 24 hours for security reasons.</p>
            </div>
            
            <div class="divider"></div>
            
            <p>If the button above doesn't work, copy and paste the URL below into your web browser:</p>
            <p style="word-break: break-all;">${domain}/reset-password/${token}</p>
            
            <div class="footer">
            <p>This email was sent to ${email}. If you have any questions, please contact our support team.</p>
            <p>&copy; 2025 Wellappoint. All rights reserved.</p>
            </div>
        </div>
        </body>
        </html>`
    })
}