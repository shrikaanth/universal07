# IMMEDIATE FIX: IPv6 Connection Error (::1)

## Error
```
Access denied for user 'u109567155_helloworld'@'::1' (using password: YES)
```

## Root Cause
Node.js is resolving `localhost` to IPv6 (`::1`) instead of IPv4 (`127.0.0.1`). MySQL user only has permissions for IPv4.

## Solution Applied
✅ Updated `database.js` to:
1. Force IPv4 family (`family: 4`)
2. Convert `localhost` to `127.0.0.1` automatically
3. Prevent IPv6 resolution

## What You Need to Do

### Option 1: Update .env File (REQUIRED)
**SSH into Hostinger and update `.env`:**

```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
nano .env
```

**Change this line:**
```env
DB_HOST=localhost
```

**To:**
```env
DB_HOST=127.0.0.1
```

**Save:** Ctrl+X, then Y, then Enter

**Restart app from hPanel**

### Option 2: Quick SSH Command
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
sed -i 's/^DB_HOST=localhost$/DB_HOST=127.0.0.1/' .env
sed -i 's/^DB_HOST=127\.0\.0\.1$/DB_HOST=127.0.0.1/' .env
cat .env | grep DB_HOST
```

Then restart from hPanel.

## Verify Fix
1. Restart app from hPanel
2. Test: `https://whitesmoke-cattle-281594.hostingersite.com/api/health`
3. Try login: `admin` / `admin123`

## Why This Works
- `family: 4` forces Node.js to use IPv4 only
- `127.0.0.1` explicitly uses IPv4 (never resolves to ::1)
- MySQL user has permissions for `127.0.0.1` or `localhost` (IPv4)

---

**This fix is already in the updated package!**


