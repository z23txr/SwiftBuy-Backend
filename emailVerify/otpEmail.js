import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

export const sendOtpEmail=(otp,email)=>{
    const mailTransporter =
    nodemailer.createTransport(
        {
            service: 'gmail',
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASSWORD
            }
        }
    );
    let mailDetails = {
    from: process.env.MAIL_USER,
    to: email,
    subject: 'Send OTP mail',
    html: `<p>Your OTP is: <b>${otp}</b></p><p>This OTP is valid for 10 minutes.</p>`
};

mailTransporter
    .sendMail(mailDetails,
        function (err, data) {
            if (err) {
                console.log('Error Occurs');
            } else {
                console.log('OTP sent successfully');
            }
        });
}





