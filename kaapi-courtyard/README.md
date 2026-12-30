# Kaapi Courtyard
Café website: menu API, order-total tray, table booking, owner dashboard, 3 themes.
Stack: HTML, CSS, JavaScript, Node.js, Express, JSON file storage.

## Run
    npm install
    ADMIN_KEY=choose-a-secret npm start
Windows PowerShell: `$env:ADMIN_KEY="choose-a-secret"; npm start`
Open http://localhost:3000 (owner page: /admin.html).

## Customise for your business
Name and address: `public/index.html`. Menu: `data/menu.json`. Colours: top of `public/style.css`.

## GitHub
    git init && git add . && git commit -m "Cafe website"
    git branch -M main
    git remote add origin <your-repo-url>
    git push -u origin main

## Live demo (Render)
New Web Service, connect the repo, build `npm install`, start `npm start`, add env var `ADMIN_KEY`.
Note: on Render's free tier, saved bookings are lost on restart or redeploy. Use a database before real use.


## Latest features
- Kitchen queue filters and one-click order status progression.
- Account-specific menu management for Main Admin and Demo Admin.
- Main Admin menu changes publish to the customer website; Demo Admin menu changes remain isolated.
- Customer order tracking reads the official Main Admin order status and can be refreshed.


## Customer Reviews & Ratings
- Customers can submit a 1–5 star rating and written review from the public website.
- Public reviews are displayed on the website with an average rating.
- New reviews are copied to Main Admin and Demo Admin storage.
- Each admin can view and delete reviews from their own account without affecting the other account.
