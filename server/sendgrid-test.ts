const SENDGRID_API_KEY=''


// using Twilio SendGrid's v3 Node.js Library
// https://github.com/sendgrid/sendgrid-nodejs
const sgMail = require('@sendgrid/mail')
sgMail.setApiKey(SENDGRID_API_KEY)
// sgMail.setDataResidency('eu'); 
// uncomment the above line if you are sending mail using a regional EU subuser

const msg = {
  to: 'hhaizuka@gmail.com', // Change to your recipient
  from: 'noreply@firsttry.jp', // Change to your verified sender
  subject: 'Sending with SendGrid is Fun',
  text: 'and easy to do anywhere, even with Node.js',
  html: '<strong>and easy to do anywhere, even with Node.js</strong>',
}
sgMail
  .send(msg)
  .then(() => {
    console.log('Email sent')
  })
  .catch((error: any) => {
    console.error('Error details:')
    console.error('Code:', error.code)
    if (error.response) {
      console.error('Response body:', JSON.stringify(error.response.body, null, 2))
      console.error('Response headers:', error.response.headers)
    }
    console.error('Full error:', error)
  })