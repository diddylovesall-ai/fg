Simple Global Chat - README

Files:
- index.html
- style.css
- main.js
- netlify.toml

Instructions:
1. Make sure your Firebase Realtime Database exists and its rules are set to public for testing:
{
  "rules": {
    ".read": true,
    ".write": true
  }
}

2. Confirm the DATABASE_URL constant in main.js matches your DB URL (must end with a slash). It is currently set to:
https://instashittest-default-rtdb.firebaseio.com/

3. Upload these files to the root of a GitHub repository and deploy to Netlify (import repo).
4. Open the Netlify URL in two browsers/devices; edits should appear within ~1 second.

Notes:
- This avoids the Firebase SDK and works reliably even when CDNs are blocked.
- For production secure your DB rules and consider authenticated access.
