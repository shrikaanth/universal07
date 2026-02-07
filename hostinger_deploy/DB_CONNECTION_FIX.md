# Database Connection Fix Guide

## Error: Access denied for user 'u109567155_helloworld'@'127.0.0.1'

### Problem
The MySQL user doesn't have permissions for `127.0.0.1`. On Hostinger, MySQL users are typically created with `localhost` permissions only.

### Solution 1: Update .env File (EASIEST - Try This First)

**Change DB_HOST from `127.0.0.1` to `localhost`:**

```env
NODE_ENV=production
PORT=5001
DB_HOST=localhost          # ← CHANGE THIS from 127.0.0.1 to localhost
DB_PORT=3306
DB_USER=u109567155_helloworld
DB_PASSWORD=Shri9424@#
DB_NAME=u109567155_hello
JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
JWT_EXPIRES_IN=24h
CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com
```

**Steps:**
1. SSH into your Hostinger account
2. Navigate to: `/home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html`
3. Edit `.env` file: `nano .env`
4. Change `DB_HOST=127.0.0.1` to `DB_HOST=localhost`
5. Save and exit (Ctrl+X, then Y, then Enter)
6. Restart the app from hPanel

### Solution 2: Grant Permissions via hPanel (If Solution 1 Doesn't Work)

1. **Login to Hostinger hPanel**
2. **Go to:** Databases → MySQL Databases
3. **Find your user:** `u109567155_helloworld`
4. **Click:** "Manage" or "Edit" button
5. **Verify:**
   - User has access to database: `u109567155_hello`
   - User has ALL privileges
6. **If not, add the user:**
   - Go to "Add User to Database"
   - Select user: `u109567155_helloworld`
   - Select database: `u109567155_hello`
   - Grant ALL privileges
   - Click "Add"

### Solution 3: Grant Permissions via SQL (Advanced)

1. **Login to phpMyAdmin** (via hPanel)
2. **Select database:** `u109567155_hello`
3. **Go to SQL tab**
4. **Run this SQL:**

```sql
-- Grant permissions for localhost
GRANT ALL PRIVILEGES ON `u109567155_hello`.* TO `u109567155_helloworld`@`localhost`;

-- Grant permissions for 127.0.0.1
GRANT ALL PRIVILEGES ON `u109567155_hello`.* TO `u109567155_helloworld`@`127.0.0.1`;

-- Apply changes
FLUSH PRIVILEGES;
```

### Solution 4: Verify User Exists (If Still Not Working)

Run this SQL in phpMyAdmin to check if the user exists:

```sql
SELECT User, Host FROM mysql.user WHERE User = 'u109567155_helloworld';
```

**Expected Output:**
- Should show at least one row with `Host = 'localhost'` or `Host = '%'`

**If no rows found:**
- The user doesn't exist - create it via hPanel → Databases → MySQL Databases → Add User

### After Fixing

1. **Restart the Node.js app** from hPanel
2. **Test the connection:** Visit `https://whitesmoke-cattle-281594.hostingersite.com/api/health`
3. **Try logging in** with:
   - Username: `admin`
   - Password: `admin123`

### Still Having Issues?

Check the error logs:
- **SSH:** `tail -f ~/logs/error.log` or check hPanel → Logs
- **Look for:** Any database connection errors

---

**Most Common Fix:** Just change `DB_HOST=127.0.0.1` to `DB_HOST=localhost` in your `.env` file!


