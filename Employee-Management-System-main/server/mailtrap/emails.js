import { VERIFICATION_EMAIL_TEMPLATE, PASSWORD_RESET_REQUEST_TEMPLATE, PASSWORD_RESET_SUCCESS_TEMPLATE } from "./emailtemplates.js"
import { Emailclient, sender } from "./mailtrap.config.js"

export const SendVerificationEmail = async (email, verificationcode) => {
    const receiver = [{ email }]
    try {
        const response = await Emailclient.send({
            from: sender,
            to: receiver,
            subject: "Verify your email",
            html: VERIFICATION_EMAIL_TEMPLATE.replace("{verificationCode}", verificationcode),
            category: "Email verification"
        })
        // console.log("Verification email sent successfully", response)
        return response.success
    } catch (error) {
        console.log(error.message)
        return false
    }
}

export const SendWelcomeEmail = async (email, firstname, lastname, role) => {
    const receiver = [{ email }]
    if (role == "HR-Admin") {
        try {
            const response = await Emailclient.send({
                from: sender,
                to: receiver,
                template_uuid: "4749eba4-dc99-4658-923e-54ccd0c0b99c",
                template_variables: {
                    "company_info_name": "Your Company Name - [EMS]",
                    "name": `${firstname}${lastname} - HR`
                }
            })
            // console.log("Welcome email sent successfully", response)
            return response.success
        } catch (error) {
            console.log(error.message)
            return false
        }
    }
    else {
        try {
            const response = await Emailclient.send({
                from: sender,
                to: receiver,
                template_uuid: "cf9f23f4-ebfb-4baa-a69e-bcb76487ac24",
                template_variables: {
                    "company_info_name": "Company Name - (EMS)",
                    "name": `${firstname} ${lastname}`,
                }
            })
            // console.log("Welcome email sent successfully", response)
            return response.success
        } catch (error) {
            console.log(error.message)
            return false
        }
    }
}

export const SendForgotPasswordEmail = async (email, resetURL) => {
    const receiver = [{ email }]
    try {
        const response = await Emailclient.send({
            from: sender,
            to: receiver,
            subject: "Reset Your Password",
            html: PASSWORD_RESET_REQUEST_TEMPLATE.replace("{resetURL}", resetURL),
            category: "Password Reset Email"
        })
        // console.log("Forgot Password email sent successfully", response)
        return response.success
    } catch (error) {
        console.log(error.message)
        return false
    }
}

export const SendResetPasswordConfimation = async (email) => {
    const receiver = [{ email }]
    try {
        const response = await Emailclient.send({
            from: sender,
            to: receiver,
            subject: "Password Reset Successfully",
            html: PASSWORD_RESET_SUCCESS_TEMPLATE,
            category: "Password Reset Confirmation"
        })
        // console.log("Reset Password confirmation email sent successfully", response)
        return response.success
    } catch (error) {
        console.log(error.message)
        return false
    }
}

export const sendInterviewScheduleEmail = async (applicantEmail, applicantName, interviewerName, interviewDate) => {
    
    console.log("=== Sending Interview Email ===")
    console.log("To:", applicantEmail)
    console.log("Name:", applicantName)
    console.log("Interviewer:", interviewerName)
    console.log("Date:", interviewDate)
    console.log("Sender Email:", sender.email)
    console.log("API Key Present:", !!process.env.BREVO_API_KEY)
    
    try {
        const emailHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Interview Scheduled</h1>
                    </div>
                    <div class="content">
                        <p>Dear ${applicantName},</p>
                        <p>We are pleased to inform you that an interview has been scheduled with our team.</p>
                        <h3>Interview Details:</h3>
                        <ul>
                            <li><strong>Interviewer:</strong> ${interviewerName}</li>
                            <li><strong>Date & Time:</strong> ${interviewDate}</li>
                        </ul>
                        <p>Please make sure to be available at the scheduled time. If you have any questions or need to reschedule, please contact us as soon as possible.</p>
                        <p>We look forward to meeting you!</p>
                        <p>Best regards,<br>HR Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated email. Please do not reply to this message.</p>
                    </div>
                </div>
            </body>
            </html>
        `
        
        console.log("Attempting to send via Brevo...")
        
        const sendSmtpEmail = {
            sender: { email: sender.email, name: sender.name },
            to: [{ email: applicantEmail, name: applicantName }],
            subject: "Interview Scheduled - Important",
            htmlContent: emailHtml
        };
        
        console.log("Email payload:", JSON.stringify(sendSmtpEmail, null, 2))
        
        const result = await Emailclient.sendTransacEmail(sendSmtpEmail);
        
        console.log("✅ Email sent successfully!")
        console.log("Response:", JSON.stringify(result, null, 2))
        return true
    } catch (error) {
        console.error("❌ Error sending interview email:")
        console.error("Error message:", error.message)
        console.error("Error name:", error.name)
        if (error.response) {
            console.error("Response status:", error.response.status)
            console.error("Response body:", error.response.body)
            console.error("Response text:", error.response.text)
        }
        if (error.statusCode) {
            console.error("Status code:", error.statusCode)
        }
        console.error("Full error:", JSON.stringify(error, null, 2))
        return false
    }
}