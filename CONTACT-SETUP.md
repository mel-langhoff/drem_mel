# DREM.MEL — Contact page

This update adds an independent /#/contact page. The existing Commissions page
remains and its request button points to the new contact form. The shop and
Stripe integration are unchanged. Uses your existing Marlee engraving photo.

## Connect the contact form (one-time setup)

1. Go to https://formspree.io/ and create your own project/form for DREM.MEL.
2. Choose the email address that should receive messages and verify it.
   This is not tied to mel-langhoff.com, Stripe, or an existing contact page.
3. Copy the form ID from the form's endpoint: if the endpoint is
   https://formspree.io/f/abcd1234, the ID is abcd1234 (example only).
4. In Vercel, open the existing Drem.Mel project, Settings > Environment Variables.
   Add **VITE_CONTACT_FORM_ID** with your actual Formspree form ID, Production.
   Form IDs are public routing identifiers, not secret credentials.
5. Save and deploy. Settings for the existing Stripe key stay unchanged.
   Formspree currently offers 50 monthly submissions on its free plan. Review
   its pricing, spam settings and submission limits at https://formspree.io/plans.
   The free form uses an optional reference-photo URL rather than an upload.

## Install (from the repository root with Git Bash)

```bash
cd ~/Documents/coding_projects/drem_mel
unzip -o ~/Downloads/Drem-Mel-Contact-0.5.zip -d .
python install-contact.py
cd frontend
npm test
npm run build
cd ..
vercel --prod
```

Visit https://drem-mel.com/#/contact and send yourself a test message.
If the form ID has not been configured, the button is disabled and the page
explicitly indicates it is not connected. After a successful delivery, check
the Formspree submission dashboard and your actual receiving inbox.

## Optional: commit the new page

```bash
git add frontend/src/Contact.jsx frontend/src/contact.css frontend/src/contact-form.js frontend/src/main.jsx frontend/tests/contact-form.test.js CONTACT-SETUP.md install-contact.py
git commit -m "Add Drem.Mel contact page"
git push
```

The installer creates frontend/src/main.jsx.before-contact to allow a rollback.
Do not commit the backup.

## If your main.jsx structure differs

The included installer will stop without modifying your file if it cannot
identify the expected navigation or route. Make these changes by hand in
frontend/src/main.jsx if needed:

- Add: import Contact from './Contact.jsx';
- Add ['contact','Contact'] to the sections array.
- In readRoute, strip the query string after the hash route (use
  location.hash.slice(2).split('?')[0]) so #/contact?type=commission works.
- In App's route selection, add route==='contact'?<Contact/>: before <About/>.
- Change the existing Request a commission link to "#/contact?type=commission".

The included tests check the form endpoint, submission and error handling with
mocked responses. Actual email delivery depends on your configured Formspree
account and still needs a live test.
