export const configs = {
  Laravel: `MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null`,
  'Node.js': `import nodemailer from 'nodemailer'

const smtp = nodemailer.createTransport({
  host: '127.0.0.1',
  port: 1025,
  secure: false
})`,
  Django: `EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = '127.0.0.1'
EMAIL_PORT = 1025
EMAIL_USE_TLS = False
EMAIL_USE_SSL = False`,
  Rails: `config.action_mailer.delivery_method = :smtp
config.action_mailer.smtp_settings = {
  address: '127.0.0.1',
  port: 1025,
  authentication: nil,
  enable_starttls_auto: false
}`,
  'Next.js': `// Server-side route handler
import nodemailer from 'nodemailer'

const transport = nodemailer.createTransport({
  host: '127.0.0.1', port: 1025, secure: false
})`,
  'Nuxt.js': `// nuxt.config.js with nuxt-mail
export default {
  modules: [['nuxt-mail', {
    message: { to: 'recipient@example.com' },
    smtp: { host: '127.0.0.1', port: 1025 }
  }]]
}`,
  WordPress: `add_action('phpmailer_init', function ($mail) {
    $mail->isSMTP();
    $mail->Host = '127.0.0.1';
    $mail->Port = 1025;
    $mail->SMTPAuth = false;
    $mail->SMTPSecure = false;
});`,
  Go: String.raw`package main
import "net/smtp"

func main() {
    msg := []byte("Subject: Hello\r\n\r\nTest email")
    to := []string{"test@example.com"}
    err := smtp.SendMail("127.0.0.1:1025", nil,
        "sender@example.com", to, msg)
    if err != nil { panic(err) }
}`,
  Python: String.raw`import smtplib

with smtplib.SMTP('127.0.0.1', 1025) as smtp:
    smtp.sendmail('sender@example.com',
        'test@example.com',
        'Subject: Hello\r\n\r\nTest email')`,
  Java: `Properties props = new Properties();
props.put("mail.smtp.host", "127.0.0.1");
props.put("mail.smtp.port", "1025");
Session session = Session.getInstance(props, null);`
}
