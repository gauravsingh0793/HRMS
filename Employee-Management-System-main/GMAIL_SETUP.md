# Gmail SMTP Setup Guide

## Step 1: Enable 2-Step Verification on Your Gmail Account

1. Go to your Google Account: https://myaccount.google.com/
2. Click on **Security** in the left menu
3. Under "Signing in to Google", click on **2-Step Verification**
4. Follow the steps to enable it (if not already enabled)

## Step 2: Generate an App Password

1. Go to https://myaccount.google.com/apppasswords
2. You might need to sign in again
3. In the "Select app" dropdown, choose **Mail**
4. In the "Select device" dropdown, choose **Other (Custom name)**
5. Type "Employee Management System" or any name you prefer
6. Click **Generate**
7. **Copy the 16-character password** shown (it will look like: `xxxx xxxx xxxx xxxx`)

## Step 3: Update Your .env File

Open the `.env` file in the `server` folder and update these values:

```env
GMAIL_USER=your-actual-email@gmail.com
GMAIL_APP_PASSWORD=xxxxxxxxxxxxxxxx
COMPANY_NAME=Your Company Name
```

**Important**: 
- Remove all spaces from the App Password when pasting it in .env
- Example: If Google shows `abcd efgh ijkl mnop`, use `abcdefghijklmnop`

## Step 4: Restart Your Server

After updating the .env file:
1. Stop your server (Ctrl + C in the terminal)
2. Start it again with `npm run dev` or `npm start`

## Step 5: Test the Email

Schedule an interview and the applicant should receive a real email at their Gmail address!

## Troubleshooting

### "Invalid login" error
- Make sure 2-Step Verification is enabled
- Verify you're using an App Password, not your regular password
- Check that there are no spaces in the App Password

### "Less secure app" error
- This should not happen if you're using App Passwords
- Make sure you generated an App Password from the correct link above

### Emails going to spam
- Ask recipients to check their spam folder
- Mark the email as "Not Spam" to whitelist future emails
- Consider using a custom domain email for better deliverability

## Security Notes

- Never commit your .env file to Git
- The .env file should already be in .gitignore
- Keep your App Password secure - it provides access to send emails from your account
- You can revoke App Passwords anytime from Google Account settings
