import nodemailer from "nodemailer";

// Configure nodemailer transporter using environment variables 
const createTransporter = () => {
    const port = Number(process.env.NODEMAILER_PORT) || 587;
    
    return nodemailer.createTransport({
        host: process.env.NODEMAILER_HOST,
        port,
        secure: port === 465,
        auth: {
            user: process.env.NODEMAILER_EMAIL,
            pass: process.env.NODEMAILER_PASSWORD,
        }
    })
};

export const sendEmail = async (to, subject, text, html, from ) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: from || process.env.NODEMAILER_EMAIL,
        to,
        subject,
        text,
        html,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log("Email sent successfully");
    } catch (error) {
        console.error("Error sending email", error);
        throw error;
    }

}

