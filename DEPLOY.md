# Running Pane in the Glass at painintheglass.org

Your site is a Node.js app (HTML, CSS, JS + a small API for reviews). To use **painintheglass.org**, you need to (1) host the app on the internet and (2) point the domain to that host.

---

## 1. Host the site (pick one)

### Option A: Render (free tier, good for Node)

1. Push your project to **GitHub** (create a repo, push this folder).
2. Go to [render.com](https://render.com) and sign up.
3. **New → Web Service**, connect your GitHub repo.
4. Settings:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Plan:** Free (or paid if you prefer).
5. Deploy. Render will give you a URL like `https://pane-in-the-glass.onrender.com`.

### Option B: Railway

1. Push to GitHub, then go to [railway.app](https://railway.app).
2. **New Project → Deploy from GitHub** and select your repo.
3. Railway detects Node and runs `npm start`. You get a URL like `https://yoursite.up.railway.app`.

### Option C: Your own VPS (e.g. DigitalOcean, Linode)

1. Create a small server (e.g. Ubuntu).
2. Install Node.js, clone or upload your project, run `npm install` and `npm start`.
3. Use **PM2** so it keeps running: `npm install -g pm2` then `pm2 start server.js --name painintheglass`.
4. Put **Nginx** (or Caddy) in front as a reverse proxy and add SSL (e.g. Let’s Encrypt). Point the server’s public IP in DNS (see below).

---

## 2. Point painintheglass.org to your host

Where you manage DNS (your domain registrar, e.g. GoDaddy, Namecheap, Cloudflare, or your host):

- If the host gave you a **URL** (e.g. Render/Railway):
  - Add a **CNAME** record:  
    **Name:** `@` (or `www` if you want www.painintheglass.org)  
    **Target:** the host URL, e.g. `yoursite.onrender.com` or `yoursite.up.railway.app`
  - Many hosts (Render, Railway) let you add a **custom domain** in their dashboard: enter `painintheglass.org` and follow their instructions; they’ll tell you what CNAME or A record to set.

- If you have an **IP address** (e.g. VPS):
  - Add an **A** record:  
    **Name:** `@`  
    **Value:** your server’s IP  
  - Optionally add **www** as a CNAME to the same place or to your main domain.

After saving DNS, wait 5–60 minutes (sometimes longer) for it to propagate. Then open `https://painintheglass.org` in your browser.

---

## 3. HTTPS (recommended)

- **Render / Railway:** They usually provide free HTTPS when you add your custom domain.
- **VPS:** Use Nginx + Let’s Encrypt (e.g. Certbot) or Caddy with automatic HTTPS.

---

## 4. Quick checklist

- [ ] Code is on GitHub (or uploaded to your host).
- [ ] Host is running the app and you have a public URL or IP.
- [ ] Custom domain `painintheglass.org` is added in the host’s dashboard (if they support it).
- [ ] DNS CNAME or A record for `painintheglass.org` points to that host.
- [ ] HTTPS is enabled (via host or Nginx/Caddy).
- [ ] You’ve tested the site and the reviews form at the new URL.

If you tell me which option you’re using (Render, Railway, or VPS), I can give you step-by-step commands or screens for that one.
