# DREM.MEL — completed commissions

The Commissions page displays the original photographs beside their actual glass
engravings: Francis (green glass) and Marlee (teal glass). The two provided reference
images are included byte-for-byte, with descriptive filenames. Finished artwork
uses the existing gallery files. Click either image for its full-size original.

Install from the repository root:
```bash
cd ~/Documents/coding_projects/drem_mel
unzip -o ~/Downloads/Drem-Mel-Commission-Pairs-0.6.zip -d .
python install-commissions.py
cd frontend
npm run build
cd ..
vercel --prod
```

The installer modifies only the existing Commissions component and adds a component
import. It preserves your shop, contact page, gallery and all existing artwork.
If the Contact update is installed, the commission button links to the DREM.MEL
commission inquiry form; otherwise it retains the previous portfolio contact link.
A backup of main.jsx is made as main.jsx.before-commissions.

If you have substantially edited main.jsx, the installer will stop without
overwriting your file. To install manually, add the import
`import CommissionPortfolio from './CommissionPortfolio.jsx';` and replace the
body of your Commissions component with
`return <CommissionPortfolio/>;` (the independent Contact page should be installed
before using this default link).

To commit only the changed files:
```bash
git add frontend/src/CommissionPortfolio.jsx frontend/src/commission-portfolio.css frontend/src/main.jsx frontend/public/assets/francis-reference.webp frontend/public/assets/marlee-reference.webp install-commissions.py COMMISSIONS-SETUP.md
git commit -m "Show completed pet commissions with reference photos"
git push
```
