export async function sendBookingEmail(user, service, booking) {
  // Skip email delivery until Brevo credentials are configured.
  if (!process.env.BREVO_API_KEY || !process.env.SENDER_EMAIL) return;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'ELARA',
          email: process.env.SENDER_EMAIL,
        },
        to: [{ email: user.email, name: user.name }],
        subject: 'Your booking is confirmed',
        htmlContent: `<h2>Hi ${user.name}, you are booked!</h2><p><b>${service.name}</b><br>${booking.date} at ${booking.startTime}<br>Amount: Rs ${booking.price}</p>`,
      }),
    });

    if (!res.ok) {
      console.error('Brevo error', res.status);
    }
  } catch (e) {
    // An email failure must not cancel a successful booking.
    console.error('Email failed:', e.message);
  }
}
