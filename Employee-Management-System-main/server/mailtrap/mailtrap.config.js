import * as brevo from '@getbrevo/brevo';
import dotenv from "dotenv";

dotenv.config();

console.log("=== Brevo Email Configuration ===");
console.log("BREVO_API_KEY exists:", !!process.env.BREVO_API_KEY);
console.log("BREVO_API_KEY length:", process.env.BREVO_API_KEY?.length || 0);
console.log("SENDER_EMAIL:", process.env.SENDER_EMAIL);
console.log("==================================\n");

// Create Brevo API instance
const apiInstance = new brevo.TransactionalEmailsApi();

// Set API key
const apiKey = process.env.BREVO_API_KEY || '';
if (!apiKey) {
  console.error("⚠️ WARNING: BREVO_API_KEY is not set in .env file!");
}
apiInstance.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, apiKey);

export const Emailclient = apiInstance;

export const sender = {
  email: process.env.SENDER_EMAIL || "gauravsingh30062003@gmail.com",
  name: process.env.COMPANY_NAME || "Employee Management System",
};
