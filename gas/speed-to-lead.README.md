# Speed to Lead — Google Apps Script

## What this is

The Apps Script that powers the Speed to Lead auto-responder.  
It lives as a **bound script** inside the master Google Sheet template:

> **Template sheet:** https://docs.google.com/spreadsheets/d/1sx54pGySoggkXDGBl9uFRKn0Q43RlvJkdS61P7TDqHA

When a client clicks "Open your Speed to Lead sheet" on the form, they make a copy of this template. The script comes with it. They paste their Setup Code, run Activate once, and it starts polling their Gmail every minute.

---

## How to view or edit the live script

1. Open the template sheet above
2. Click **Extensions → Apps Script**
3. The script opens in the Apps Script editor at `script.google.com`

To update the master (which all future client copies inherit):  
edit the script in the template sheet, save, then paste the updated code into `speed-to-lead.gs` in this folder and commit.

---

## What the script does

| Function | Purpose |
|---|---|
| `onOpen()` | Adds the "Auto Responder" menu to the sheet |
| `activateFromSetupCode()` | Reads the base64 Setup Code, writes config into the Setup tab, creates the time-based trigger |
| `checkAndRespond()` | Runs every 1 minute — finds Gmail threads tagged with a trigger label, sends the configured reply, logs to Lead Log |
| `sendTestEmail()` | Fires a test reply to the staff email so they can verify formatting |
| `checkLabels()` | Confirms Gmail labels exist and are correctly named |
| `deactivate()` | Removes the time-based trigger |

---

## How the email aesthetic works (for Scott)

The email body is **plain text** pulled directly from the Setup tab, column B, rows 14–15 (Response Body).  
Whatever is in that cell is exactly what the lead receives.

**To change how the email looks:**  
Edit the `checkAndRespond()` function in the Apps Script. The send call looks like this:

```javascript
GmailApp.sendEmail(toAddress, subject, body, {
  name: senderName,
  replyTo: staffEmail
});
```

To send **HTML email** (formatted, with colors, buttons, etc.), add an `htmlBody` parameter:

```javascript
GmailApp.sendEmail(toAddress, subject, body, {
  name: senderName,
  replyTo: staffEmail,
  htmlBody: '<p>Hi <strong>' + firstName + '</strong>,</p><p>...</p>'
});
```

The `body` (plain text fallback) is still required alongside `htmlBody`.  
HTML email formatting is a Beacon upgrade — not part of the default free tool.

---

## File in this folder

| File | Contents |
|---|---|
| `speed-to-lead.gs` | Full Apps Script source — paste latest version here after edits |
| `speed-to-lead.README.md` | This file |
