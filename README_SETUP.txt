CAMP MONITORING — NETLIFY PACKAGE

FILES
- index.html: your existing dashboard UI with a Netlify API bridge and password screen.
- netlify/functions/api.js: private server-side proxy to Apps Script.
- netlify.toml: Netlify build configuration.
- APPS_SCRIPT_ADDON.txt: code block to append to the end of your existing Apps Script Code.gs.

IMPORTANT
Netlify Functions require a Git-connected deploy or Netlify CLI. A simple drag-and-drop static deploy does not reliably publish serverless functions. Recommended route: upload these files to a GitHub repository, then import that repository in Netlify.

SECURITY SETTINGS
Use this generated API secret in BOTH places:
BZN6VBPALh0ZJgKmVQcBAFp8uQ50hW0zGOOwg605TSEi7Y2-

1) In Apps Script:
   - Open the personal Gmail Apps Script project.
   - Project Settings (gear) > Script Properties > Add script property.
   - Property: API_SECRET
   - Value: BZN6VBPALh0ZJgKmVQcBAFp8uQ50hW0zGOOwg605TSEi7Y2-
   - Save.
   - Append the contents of APPS_SCRIPT_ADDON.txt to Code.gs.
   - Save and update the existing Web App deployment to a new version.
   - Keep the deployment URL ending in /exec.

2) In Netlify:
   Site configuration > Environment variables. Add:
   APPS_SCRIPT_URL = your personal Apps Script Web App URL ending in /exec
   APPS_SCRIPT_API_SECRET = BZN6VBPALh0ZJgKmVQcBAFp8uQ50hW0zGOOwg605TSEi7Y2-
   DASHBOARD_PASSWORD = choose a separate password to share with authorized tutors only

   After adding environment variables, trigger a new deploy.

The dashboard password is separate from the API secret. Share only DASHBOARD_PASSWORD with tutors. Never share APPS_SCRIPT_API_SECRET.

DEPLOYMENT
- Push the contents of this folder to a GitHub repository (index.html must be at the repository root).
- In Netlify choose Add new project / Import an existing project and connect that GitHub repository.
- Build command: leave blank.
- Publish directory: .
- Netlify reads netlify.toml and deploys the function from netlify/functions/api.js.

TEST
Open the Netlify site, enter DASHBOARD_PASSWORD, and test:
- Dashboard Checker
- My Camp
- Monthly Recap

If the site reports a connection error, check APPS_SCRIPT_URL and that the Apps Script deployment has been updated after adding doPost.
