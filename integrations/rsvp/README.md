# Activate wedding RSVPs

If you already have a configured `Code.gs`, keep it local. To configure a fresh copy, duplicate `Code.example.gs` as `Code.gs` and replace `YOUR_SPREADSHEET_ID` and both instances of `YOUR_TEST_EMAIL` with your spreadsheet ID and organizer test email. Git ignores the configured copy.

1. Open the wedding RSVP spreadsheet. Choose **Extensions → Apps Script**. Paste the contents of the adjacent **Code.gs** file into the editor and save.
2. Run **setup** once from the editor as the sheet owner. Approve Google’s prompts for Sheets, outgoing mail, and triggers. This creates the RSVPs tab and schedules hourly retries for unsent notifications.
3. In **Project Settings → Script properties**, copy the generated RSVP_SECRET into the website’s server-only **RSVP_WEB_APP_SECRET** environment variable.
4. Choose **Deploy → New deployment → Web app**. Execute as yourself and allow access by **Anyone** so the website server can submit without an interactive Google login. The script checks the shared secret before accepting a response. Keep the spreadsheet private.
5. Copy the deployment URL ending in **/exec** into **RSVP_WEB_APP_URL**. Set both variables in .env.local for local preview and in the hosting environment for the live site. Restart the preview or redeploy after setting them.
6. Set **RSVP_SITE_URL** to the public HTTPS origin of the wedding website, without /wedding. Vercel deployments can use VERCEL_PROJECT_PRODUCTION_URL automatically. Development defaults to http://127.0.0.1:3000, so preview links only work on the computer running the preview.
7. Keep columns I–M on the RSVPs tab available. The script uses them for guest email delivery, the response revision, the site address, Buddymoon interest and WhatsApp numbers. Column H tracks the organizer email. Pending emails are retried hourly. Sent means Google accepted the message.

## Updating an existing deployment

On the RSVPs tab, check that columns L and M are empty or already labeled **Buddymoon interest** and **WhatsApp number**, respectively. Replace the Apps Script editor contents with Code.gs. Save, then select Deploy → Manage deployments → Edit → New version → Deploy. Keep the existing deployment URL and secret. You don’t need to run setup again. The script adds the column headers automatically.

The optional WhatsApp field appears after invitation lookup or during edits once the deployment reports `whatsapp: true`. Column M stores each guest’s number with the country code. A blank cell means the guest has not opted in. Use the latest numbers when creating the group. The website does not create a group, message anyone on WhatsApp or include numbers in RSVP emails.

The website shows the optional El Nido question after invitation lookup or when editing a reply, once the deployment reports `buddymoonInterest: true`. Filter column L by **Interested**, **Maybe**, or **No** to see individual guests’ responses. A blank cell means the guest has not answered. Guests can change or clear their interest without changing their wedding plans.

Each invitation has one contact email. New submissions and edits send that address a copy with a private link for the entire invitation. The organizer notification goes to the configured test address during testing. Use a test invitation and your own contact address to test both messages. For existing replies, use “Already replied?” with a guest name and the original email. This also works for responses submitted before the edit feature.

The edit link requires the wedding site password on a new device. Keep response IDs and the script secret stable so links continue to work. The guest list uses First Name, Last Name, and Invitation ID in columns A–C. Leave the ID blank for a solo invitation.
