# ORBIT
Responsive opportunity explorer with a React/Vite client and Axum API. All opportunities and scores in src/data.json are illustrative. Bookmarks use browser localStorage.

With Node 24 and stable Rust installed, run

    npm ci
    npm run build
    cargo run

Visit http://localhost:8080. For frontend hot reload run npm run dev in another terminal while the API runs on 8080. Rebuild Rust after editing the embedded dataset.

For the optional Chromium check on Linux install Python Playwright and Chromium at /usr/bin/chromium, run PORT=8190 cargo run and execute python smoke.py in a second terminal.

Run python standalone.py after npm run build to bundle dist/ORBIT.html with embedded sample data. Run python check.py with Playwright and Chromium to test the bundle. Tracker entries persist per browser origin and remain when an opportunity is unbookmarked.
