import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

export const verifyEmail=(token,email)=>{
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
    subject: 'Email Verification',
    text: `please verify your email by clicking the following link: http://localhost:5173/verify/${token} Thank you`
};

mailTransporter
    .sendMail(mailDetails,
        function (err, data) {
            if (err) {
                console.log('Error Occurs');
            } else {
                console.log('Email sent successfully');
            }
        });
}





