# Bindery - Complete Deployment Guide

> **Last Updated:** May 2024  
> **Bindery Version:** 1.0.0

## 📋 Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Getting API Keys](#getting-api-keys)
3. [Deployment Options](#deployment-options)
4. [Environment Configuration](#environment-configuration)
5. [Production Security](#production-security)
6. [Monitoring & Troubleshooting](#monitoring--troubleshooting)

---

## 🎯 Pre-Deployment Checklist

- [ ] API keys obtained (Groq, Pinecone)
- [ ] Pinecone index created (384 dimensions)
- [ ] Environment variables configured
- [ ] Tests passing locally
- [ ] Build verification complete
- [ ] Domain name ready (if using custom domain)
- [ ] SSL certificate ready (if HTTPS)

---

## 🔑 Getting API Keys

### 1. Groq API Key

**What it's for:** Runs the LLM (language model) for generating answers

**Steps:**
1. Go to https://console.groq.com
2. Click **Sign Up** (or **Sign In** if you have an account)
3. Complete email verification
4. Navigate to **API Keys** in the dashboard
5. Click **Create New API Key**
6. Copy the key to your `.env` file

**Cost:** Free tier with rate limits (great for testing)

**Example:**
```env
GROQ_API_KEY=gsk_...
```

---

### 2. Pinecone API Key

**What it's for:** Stores and searches document embeddings (vectors)

**Steps:**
1. Go to https://console.pinecone.io
2. Click **Sign Up** (free tier available)
3. Complete signup
4. Create a **Project** (or use default)
5. Click **Create Index** with these settings:
   - **Name:** `bindery-rag` (or your choice)
   - **Dimension:** `384` (matches our embedding model)
   - **Metric:** `cosine`
   - **Cloud/Region:** Choose based on location (e.g., `aws` / `us-east-1`)
6. Go to **API Keys**
7. Copy your API key and index details

**Cost:** Free tier (5MB storage, excellent for prototyping)

**Example:**
```env
PINECONE_API_KEY=pcsk_...
PINECONE_INDEX_NAME=bindery-rag
PINECONE_CLOUD=aws
PINECONE_REGION=us-east-1
```

---

## 🚀 Deployment Options

### Option 1: Vercel + Render (Recommended for Beginners)

**Best for:** Quick deployment, minimal DevOps knowledge

#### Deploy Frontend to Vercel

1. **Prepare Code:**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Connect to Vercel:**
   - Go to https://vercel.com
   - Click **New Project**
   - Import your GitHub repo
   - Select `client` folder as root

3. **Set Environment:**
   - In Vercel dashboard → **Settings** → **Environment Variables**
   - Add: `NEXT_PUBLIC_API_BASE_URL=https://api.your-render-app.onrender.com`

4. **Deploy:**
   - Click **Deploy**
   - Live at `your-project.vercel.app`

#### Deploy Backend to Render

1. **Create Account:**
   - Go to https://render.com
   - Sign up

2. **Create Service:**
   - Click **New +** → **Web Service**
   - Connect GitHub repo
   - Select `server` folder as root directory

3. **Configure:**
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:**
     ```
     GROQ_API_KEY=<your-groq-key>
     PINECONE_API_KEY=<your-pinecone-key>
     PINECONE_INDEX_NAME=bindery-rag
     PINECONE_CLOUD=aws
     PINECONE_REGION=us-east-1
     PORT=3001
     FRONTEND_URL=https://your-project.vercel.app
     ```

4. **Deploy:**
   - Click **Create Web Service**
   - API live at `https://your-render-app.onrender.com`

**Costs:** Vercel (free tier) + Render (free tier, may sleep)

---

### Option 2: Docker + Cloud Run (Google Cloud)

**Best for:** Scalable, serverless deployment

1. **Create Dockerfile:**

```dockerfile
# Backend Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm install --production
COPY server/ .
EXPOSE 3001
CMD ["npm", "start"]
```

2. **Build & Push:**
```bash
docker build -t gcr.io/your-project-id/bindery-api:v1 .
docker push gcr.io/your-project-id/bindery-api:v1
```

3. **Deploy to Cloud Run:**
```bash
gcloud run deploy bindery-api \
  --image gcr.io/your-project-id/bindery-api:v1 \
  --platform managed \
  --region us-central1 \
  --set-env-vars GROQ_API_KEY=<key>,PINECONE_API_KEY=<key>,...
```

---

### Option 3: Traditional VPS (AWS EC2, DigitalOcean, Linode)

**Best for:** Full control, custom configurations

#### AWS EC2 Example

1. **Launch Instance:**
   - AMI: Ubuntu 20.04 LTS
   - Instance Type: t3.micro (free tier)

2. **Connect & Setup:**
```bash
ssh -i key.pem ubuntu@your-instance-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install Git
sudo apt install -y git

# Clone repo
git clone your-repo.git
cd notebooklm

# Install dependencies
cd server && npm install
cd ../client && npm install && npm run build
```

3. **Setup Environment:**
```bash
# Create .env in server directory
sudo nano server/.env
```

4. **Use PM2 for Process Management:**
```bash
# Install PM2 globally
sudo npm install -g pm2

# Start server
cd server && pm2 start "npm start" --name "bindery-api"

# Start client
cd ../client && pm2 start "npm start" --name "bindery-web"

# Save PM2 config
pm2 startup
pm2 save
```

5. **Setup Reverse Proxy (Nginx):**
```bash
sudo apt install -y nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/bindery
```

Add:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
    }

    location / {
        proxy_pass http://localhost:3000;
    }
}
```

Enable & restart:
```bash
sudo ln -s /etc/nginx/sites-available/bindery /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

6. **Setup SSL (Let's Encrypt):**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## ⚙️ Environment Configuration

### Server Environment (.env)

```env
# === API Keys ===
GROQ_API_KEY=gsk_...
PINECONE_API_KEY=pcsk_...

# === Pinecone Config ===
PINECONE_INDEX_NAME=bindery-rag
PINECONE_CLOUD=aws
PINECONE_REGION=us-east-1

# === Server Config ===
PORT=3001
FRONTEND_URL=https://yourdomain.com

# === Optional ===
NODE_ENV=production
LOG_LEVEL=info
```

### Client Environment (.env.local)

```env
NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com
```

---

## 🔐 Production Security

### Essential Security Measures

1. **Environment Variables:**
   - ✅ Never commit `.env` files
   - ✅ Use secure secret management (GitHub Secrets, AWS Secrets Manager)
   - ✅ Rotate keys regularly

2. **HTTPS:**
   - ✅ Always use HTTPS in production
   - ✅ Use Let's Encrypt for free SSL certificates
   - ✅ Redirect HTTP to HTTPS

3. **CORS:**
   - ✅ Set `FRONTEND_URL` to your exact domain
   - ✅ Avoid using wildcard `*` origins

4. **Rate Limiting:**
   Add to Express server:
   ```javascript
   const rateLimit = require("express-rate-limit");
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit per IP
   });
   app.use("/api/", limiter);
   ```

5. **File Upload Limits:**
   - Max size: 32MB (current default)
   - Allowed types: PDF, TXT only
   - Scan for malware in production

6. **Database Security:**
   - Use Pinecone managed keys (no manual key handling)
   - Enable VPC endpoints if available
   - Monitor access logs

---

## 📊 Monitoring & Troubleshooting

### Health Checks

```bash
# Check API health
curl https://api.yourdomain.com/health
# Expected: {"ok":true,"message":"Bindery API is running"}

# Check frontend
curl https://yourdomain.com
# Should return HTML
```

### Common Issues

#### 1. CORS Errors
**Problem:** `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution:**
```bash
# Check FRONTEND_URL matches your domain
# In server/.env:
FRONTEND_URL=https://yourdomain.com  # Not localhost!

# Restart server
npm restart
```

#### 2. Pinecone Connection Failed
**Problem:** `Failed to connect to Pinecone`

**Solution:**
- Verify API key is correct
- Check region matches index region
- Ensure index exists with 384 dimensions

```bash
# Test connection manually
curl -X GET https://api.pinecone.io/indexes \
  -H "Api-Key: your-key"
```

#### 3. Groq Rate Limits
**Problem:** `Rate limit exceeded`

**Solution:**
- Wait 1 minute for rate limit reset
- Upgrade Groq plan for higher limits
- Implement request queuing on server

#### 4. Upload Failures
**Problem:** `413 Payload Too Large`

**Solution:**
```javascript
// In server/index.js, increase limit:
app.use(express.json({ limit: "50mb" }));
upload.limits = { fileSize: 50 * 1024 * 1024 };
```

### Logs & Debugging

```bash
# PM2 Logs
pm2 logs bindery-api
pm2 logs bindery-web

# View error logs
pm2 save logs

# Real-time monitoring
pm2 monit
```

### Performance Monitoring

```javascript
// Add to server/index.js to track API times
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${duration}ms`);
  });
  next();
});
```

---

## 📞 Support & Resources

| Resource | Link |
|----------|------|
| **Groq API Docs** | https://console.groq.com/docs |
| **Pinecone Docs** | https://docs.pinecone.io |
| **Next.js Deploy** | https://nextjs.org/docs/deployment |
| **Express Guide** | https://expressjs.com |

---

**Version History:**
- v1.0.0 — Initial deployment guide (May 2024)

**License:** ISC
