# Bindery - API Keys Quick Reference

> Get all your API keys in under 10 minutes

## 🔑 The Keys You Need

Bindery requires 2 API keys:

| Service | Purpose | Cost | Setup Time |
|---------|---------|------|-----------|
| **Groq** | LLM for answers | Free tier available | 2 min |
| **Pinecone** | Vector database | Free tier (5MB) | 5 min |

---

## 1️⃣ Groq API Key (2 Minutes)

### What Does Groq Do?
Groq is the AI engine that reads your documents and generates answers. It's **fast** and has a **free tier**.

### Get Your Key

**Step 1:** Go to https://console.groq.com

**Step 2:** Create Account
- Click **Sign Up** or **Create Account**
- Enter email & verify
- Set up password

**Step 3:** Get API Key
- In dashboard, click **API Keys** (left sidebar)
- Click **Create New API Key**
- Copy the key that looks like: `gsk_xxxxxxxxxxxxxxxxxxxx`

**Step 4:** Add to Project
```env
# server/.env
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
```

### Free Tier Limits
- ✅ 30 requests per minute
- ✅ Unlimited model usage
- ✅ Perfect for testing

### Pro Tip
If you hit rate limits during testing, just wait 1 minute and try again!

---

## 2️⃣ Pinecone API Key (5 Minutes)

### What Does Pinecone Do?
Pinecone stores your document vectors (embeddings) so Bindery can search them instantly. It's **serverless** and **easy to scale**.

### Get Your Keys & Index

**Step 1:** Go to https://console.pinecone.io

**Step 2:** Create Account
- Click **Sign Up**
- Use email or Google/GitHub
- Verify email

**Step 3:** Create an Index
This is where your document vectors live.

1. In dashboard, click **Create Index**
2. Fill in:
   - **Name:** `bindery-rag` (or any name you like)
   - **Dimension:** `384` (very important!)
   - **Metric:** `Cosine`
   - **Cloud:** `AWS` (default is fine)
   - **Region:** `us-east-1` (or closest to you)
3. Click **Create Index**
4. Wait for it to be ready (usually <1 min)

**Step 4:** Get API Key
1. Click **API Keys** (left sidebar)
2. Click **+ Add API Key**
3. Name it `bindery`
4. Copy the key (looks like: `pcsk_xxxxxxxxxxxxxxxxxxxx`)

**Step 5:** Add to Project
```env
# server/.env
PINECONE_API_KEY=pcsk_xxxxxxxxxxxxxxxxxxxx
PINECONE_INDEX_NAME=bindery-rag
PINECONE_CLOUD=aws
PINECONE_REGION=us-east-1
```

### Important!
The **384 dimension** is critical. Don't change it unless you change the embedding model.

### Free Tier Limits
- ✅ 5MB storage
- ✅ Unlimited queries
- ✅ No credit card required

---

## Complete .env File

After getting both keys, your `server/.env` should look like:

```env
# Groq (LLM)
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx

# Pinecone (Vector DB)
PINECONE_API_KEY=pcsk_xxxxxxxxxxxxxxxxxxxx
PINECONE_INDEX_NAME=bindery-rag
PINECONE_CLOUD=aws
PINECONE_REGION=us-east-1

# Server
PORT=3001
FRONTEND_URL=http://localhost:3000
```

And `client/.env.local`:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```

---

## ✅ Verification Checklist

After getting your keys:

- [ ] `GROQ_API_KEY` is in `server/.env`
- [ ] `PINECONE_API_KEY` is in `server/.env`
- [ ] `PINECONE_INDEX_NAME` is in `server/.env`
- [ ] Pinecone index created with 384 dimensions
- [ ] `FRONTEND_URL` points to your frontend
- [ ] `NEXT_PUBLIC_API_BASE_URL` points to your API

---

## 🚀 Next Steps

1. Add these env variables to your `.env` files
2. Start the server: `cd server && npm run dev`
3. Start the frontend: `cd client && npm run dev`
4. Upload a test PDF
5. Ask a question!

---

## 🆘 Troubleshooting

### "Invalid API Key"
- ✓ Copy the entire key (including `gsk_` or `pcsk_` prefix)
- ✓ No extra spaces
- ✓ Restart server after adding key

### "Index not found"
- ✓ Check `PINECONE_INDEX_NAME` exactly matches your index
- ✓ Check region matches (`PINECONE_REGION`)
- ✓ Wait a few seconds if you just created the index

### "Rate limit exceeded"
- ✓ Wait 1 minute
- ✓ Upgrade to paid plan for more requests
- ✓ Add request queuing to your server

---

## 💡 Security Tips

1. **Never share your keys** - they give access to your account
2. **Keep .env local** - git ignore this file
3. **Rotate keys** - change them every 3 months
4. **Different keys per environment** - test vs production

---

## 📞 Getting Help

- **Groq Issues:** https://console.groq.com/docs
- **Pinecone Issues:** https://docs.pinecone.io
- **General:** Check the main README.md

---

**Ready to go?** You should have everything you need now! 🎉
