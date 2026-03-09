// import nodemailer from 'nodemailer';
// import dotenv from 'dotenv';
// dotenv.config();

// export const sendMail = async (email, html) => {
//     try {
//         const transporter = nodemailer.createTransport({
//             service: 'gmail',
//             auth: {
//                 user: process.env.SMTP_USER,
//                 pass: process.env.SMTP_PASS
//             }
//         });

//         const mailOptions = {
//             from: process.env.SMTP_USER,
//             to: email,
//             subject: 'Your OTP Code for Verification',
//             html,
//         };

//         return await transporter.sendMail(mailOptions);
//     } catch (error) {
//         throw new Error(error.message);
//     }
// };
import nodemailer from "nodemailer";

export const sendMail = async (email, html) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: "Your OTP Code for Verification",
      html,
    };

    return await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Mail Error:", error);
    throw new Error(error.message);
  }
};
