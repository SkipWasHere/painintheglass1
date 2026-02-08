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

## 3. HTTPS – Fix “Your connection isn’t private”

That warning means the browser doesn’t trust the connection: either the site is on **HTTP** instead of **HTTPS**, or the **SSL certificate** is missing or wrong for `painintheglass.org`. Fix it on the **host** side, not in code.

### If you’re on **Render**

1. Open your **Render dashboard** → your **Web Service**.
2. Go to **Settings** → **Custom Domains**.
3. Add **painintheglass.org** (and **www.painintheglass.org** if you use www).
4. Render will show the **CNAME** (or A record) to set at your domain registrar. Use exactly what they show (e.g. `painintheglass.org` → `yourservice.onrender.com`).
5. In your **domain registrar** (GoDaddy, Namecheap, Cloudflare, etc.), add that **CNAME** (or A) record. Save.
6. Wait 5–60 minutes. Render will issue a **free SSL certificate** for your domain. Once DNS has propagated, **https://painintheglass.org** should work and the “connection isn’t private” warning should go away.
7. Always open the site as **https://painintheglass.org** (with **https**), not **http**.

### If you’re on **Railway**

1. In **Railway** → your project → **Settings** → **Domains** (or **Networking**).
2. Add **painintheglass.org** as a custom domain. Railway will show the CNAME target (e.g. `yourservice.up.railway.app`).
3. At your **domain registrar**, add the **CNAME** record they give you for `painintheglass.org`.
4. After DNS propagates, Railway will serve HTTPS for your domain and the warning should disappear.
5. Use **https://painintheglass.org**.

### If you’re on **Cloudflare** (proxy in front of any host)

1. Add your site in **Cloudflare** and set nameservers at your registrar to Cloudflare’s.
2. In **SSL/TLS** → set mode to **Full** or **Full (strict)** so Cloudflare uses HTTPS to your origin and to visitors.
3. Ensure **DNS** has the correct record (CNAME or A) pointing to your host. The “connection isn’t private” warning for **painintheglass.org** should clear once Cloudflare’s certificate is active (usually automatic).

### If you’re on your own **VPS** (e.g. DigitalOcean, Linode)

1. Install a web server (e.g. **Nginx** or **Caddy**) and use it as a **reverse proxy** to your Node app (e.g. `http://localhost:3000`).
2. Get a **free SSL certificate** for **painintheglass.org**:
   - **Caddy:** Handles HTTPS automatically when you set the domain in the config.
   - **Nginx:** Use **Certbot** (Let’s Encrypt), e.g. `sudo certbot --nginx -d painintheglass.org`.
3. Ensure the certificate is for **painintheglass.org** (and **www** if you use it). Restart Nginx/Caddy and always use **https://painintheglass.org**.

### Quick checks

- You **must** open **https://painintheglass.org** (with **s**), not **http://**.
- The **custom domain must be added in the host’s dashboard** (Render/Railway/etc.) so they issue a certificate for it.
- **DNS** must point **painintheglass.org** to that host (CNAME or A record). Until that’s correct and propagated, the host can’t provide a valid cert and the warning will stay.

---

## 4. Contact form – get enquiries in your inbox (Formspree)

The **Send enquiry** form uses **Formspree** so enquiries are emailed to you with no SMTP setup.

1. Go to **[formspree.io](https://formspree.io)** and sign up (free).
2. Click **New form**. Set the notification email to **rdocherty2@icloud.com** (and add **jamie@painintheglass.org** as an extra recipient in the form settings if you want both).
3. Formspree will give you a **form ID** (e.g. `mzbjpkzy`). Copy it.
4. In your project, open **index.html** and find the contact form. It has `data-formspree-id="YOUR_FORMSPREE_FORM_ID"`. Replace **YOUR_FORMSPREE_FORM_ID** with your actual form ID (e.g. `data-formspree-id="mzbjpkzy"`).
5. Save and redeploy. New enquiries will be sent to your Formspree notification email(s).

Submissions are also saved in **quotes.json** on your server when they hit your API (fallback when Formspree ID is not set).

---

## 5. Quick checklist

- [ ] Code is on GitHub (or uploaded to your host).
- [ ] Host is running the app and you have a public URL or IP.
- [ ] Custom domain `painintheglass.org` is added in the host’s dashboard (if they support it).
- [ ] DNS CNAME or A record for `painintheglass.org` points to that host.
- [ ] HTTPS is enabled (via host or Nginx/Caddy).
- [ ] You’ve tested the site and the reviews form at the new URL.

If you tell me which option you’re using (Render, Railway, or VPS), I can give you step-by-step commands or screens for that one.
