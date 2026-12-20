GYANVERGE Phase 2 — bilingual website

Official contact email configured:
gyanvergeofficial@gmail.com

Files:
- index.html — website content and page structure
- style.css — responsive navy/white design
- script.js — English/Hindi switcher, mobile menu and enquiry email behaviour

WHAT THE ENQUIRY FORM DOES
When a visitor submits the form, their device opens its email app with an enquiry addressed to gyanvergeofficial@gmail.com. The visitor must press Send. This static website does not store submissions or send them automatically. To collect enquiries even when visitors do not have an email app configured, connect a Google Form in a later step.

UPLOAD TO GITHUB PAGES (Android / desktop)
1. Open your GitHub repository: gyanvergeinternational / Gyanverge-platform.
2. Open the Code tab.
3. Choose Add file → Upload files.
4. Extract this ZIP first. Upload the THREE files inside the folder directly:
   index.html, style.css, script.js
   Do not upload only the ZIP file.
5. If GitHub says index.html already exists, replacing it is expected. Make sure the new index.html, style.css and script.js are uploaded together.
6. Scroll down to Commit changes. Use message: Update GYANVERGE bilingual website and commit to main.
7. Wait a few minutes, then open:
   https://gyanvergeinternational.github.io/Gyanverge-platform/
8. Refresh the page. Test the English/Hindi buttons and the enquiry form.

IMPORTANT
- Keep GitHub Pages source set to Deploy from a branch → main → /(root).
- Do not change repository visibility or delete existing files.
- Test the enquiry form using your own email first. It opens the device email app; it does not silently send anything.
- Never put email passwords, GitHub passwords, API keys or other secrets in website files.

CURRENT SCOPE
This is an informational and enquiry website. It does not yet include a secure admin panel, student accounts, payments, live classes, or a database. Those need separate secure services and later development phases.
