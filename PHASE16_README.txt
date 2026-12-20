GYANVERGE PHASE 16 — ADMIN + TEACHER PORTAL PREVIEW

UPLOAD
1. Extract this ZIP.
2. Upload ALL files in this folder to the ROOT of the existing GitHub repository:
   gyanvergeinternational/Gyanverge-platform
3. Replace files with matching names and commit to main.
4. Keep the existing Firebase project and database. Do not create another project.

WHAT IS INCLUDED
- Existing consolidated website files and Firebase client config.
- A Staff Portal link in the main navigation.
- staff-portal.html and staff-portal.css: responsive Admin + Teacher workspace preview.

IMPORTANT SECURITY LIMITATION
This is NOT a live Admin/Teacher backend. The staff page is intentionally a non-data-bearing preview. It does not assign roles, read private student records, manage courses, or provide admin powers. The current student registration flow only creates role=student profiles. Never let a public browser form set role=admin or role=teacher.

To activate real staff functionality safely, a trusted server-side environment using Firebase Admin SDK must assign custom claims or protected role records; Firestore rules must enforce those roles. That requires a separate secure backend implementation and owner-controlled setup. Do not expose service-account credentials in GitHub or browser files. Do not loosen Firestore rules to make the preview work.

FREE PLAN
Keep Firebase Spark. No billing or upgrade is required for this preview. Hosting remains GitHub Pages.

TEST
After upload, open:
https://gyanvergeinternational.github.io/Gyanverge-platform/staff-portal.html
You should see the staff portal preview and a clear notice that staff access is not activated.
