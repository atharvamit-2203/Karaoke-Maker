# 🚨 CRITICAL SECURITY NOTICE

## ⚠️ Exposed API Key - Action Required

An OpenRouter API key was accidentally committed to the git repository and has been **removed from history**.

## ✅ What We Did

1. **Removed from Git History**: Used `git filter-branch` to remove the exposed key from all commits
2. **Force Pushed**: Overwrote GitHub history with cleaned version
3. **Cleaned Local Repo**: Removed all backup refs and garbage collected

## 🔴 CRITICAL: You Must Do This NOW

### 1. Revoke the Exposed OpenRouter API Key

**The old key is still active until you revoke it!**

1. Go to: https://openrouter.ai/keys
2. Log into your account
3. Find the exposed key (starts with `sk-or-v1-60ec94f5...`)
4. **DELETE/REVOKE IT IMMEDIATELY**

### 2. Generate a New API Key

1. While on https://openrouter.ai/keys
2. Click "Create New Key"
3. Give it a name (e.g., "Karaoke Maker")
4. Copy the new key

### 3. Update Your Local Environment

```bash
cd "d:\Karaoke Maker"

# Edit .env file and replace with NEW key
notepad .env

# Update this line:
OPENROUTER_API_KEY=sk-or-v1-YOUR_NEW_KEY_HERE
```

### 4. Verify Backend Still Works

```bash
cd backend
python -m uvicorn main:app --reload
```

## 🔐 Key Security Exposed

**Exposed Key (REVOKE THIS):**
- Starts with: `sk-or-v1-60ec94f5229b...`
- Was in commit: `91416c5`
- **Status**: Removed from GitHub history BUT still active until you revoke it

**What could happen if not revoked:**
- Anyone who saw the GitHub notification email has the key
- They could use your OpenRouter credits
- They could make API calls on your account

## 📝 How This Happened

The key was hardcoded in `backend/ai_services.py` in the initial commit:
```python
if not self.openrouter_key:
    self.openrouter_key = "sk-or-v1-60ec94f5..." # REMOVED
```

This has been fixed. The code now only uses environment variables from `.env` file.

## ✅ Prevention for Future

The following are now in place:

1. **`.gitignore`** - Excludes `.env` file
2. **`.env.example`** - Template without real keys
3. **Clean `ai_services.py`** - Only uses `os.getenv()`
4. **This Warning** - To remind you to revoke the key

## 🔄 If Anyone Else Cloned Your Repo

Anyone who cloned before the force push needs to:

```bash
cd Karaoke-Maker
git fetch origin
git reset --hard origin/main
git reflog expire --expire=now --all
git gc --prune=now --aggressive
```

## 📞 Next Steps

1. ✅ **DONE**: Removed key from git history
2. ✅ **DONE**: Force pushed to GitHub
3. ❌ **YOU MUST DO**: Revoke old key at https://openrouter.ai/keys
4. ❌ **YOU MUST DO**: Generate new key
5. ❌ **YOU MUST DO**: Update `.env` with new key
6. ❌ **YOU SHOULD DO**: Check OpenRouter usage logs for suspicious activity

## 🆘 If You See Suspicious Activity

If you see unexpected API usage on your OpenRouter account:
1. Revoke ALL keys immediately
2. Change your OpenRouter account password
3. Review all API usage logs
4. Contact OpenRouter support if charges are unexplained

## 📧 About the Warning Email

GitHub/OpenRouter's secret scanning detected the exposed key and sent you a warning email. This is a **good thing** - it means their security systems work.

**The key is now removed from GitHub history, but you still need to revoke it from OpenRouter's end.**

---

**Status**: 🔴 Action Required - Revoke old key and create new one

Last Updated: December 18, 2025
