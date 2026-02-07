# 🚨 Hostinger 500 Error Debugging Guide

The "500 Internal Server Error" means the backend crashed or failed to process your request. This likely happens because of **incorrect database credentials** or **missing environment variables**.

## 🛠 Step 1: Reveal the Real Error
By default, the server hides the actual error message for security. Let's temporarily enable detailed error reporting.

1.  **Open** `backend/routes/auth.routes.js` locally.
2.  **Find** this block (around line 81):
    ```javascript
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
    ```
3.  **Change verification** to this (to show the error details):
    ```javascript
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            debug_error: error.message, // <--- Added this
            stack: error.stack         // <--- Added this
        });
    }
    ```
4.  **Re-upload** this file to Hostinger: `path/to/public_html/backend/routes/auth.routes.js`.
5.  **Restart** the Node.js server on Hostinger.
6.  **Try logging in again** and check the Network tab response. It will now tell you exactly *why* it failed (e.g., "Access denied for user...", "Unknown database...", "secretOrPrivateKey must have a value").

## 🔍 Step 2: Check Environment Variables
The most common cause is missing variables.
In your Hostinger Node.js Dashboard (or `.env` file on server):
1.  Ensure `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` are set to the **Hostinger Database Details**, not your local ones.
    *   **Host**: Often `localhost` or a specific IP provided by Hostinger.
    *   **User**: `u123456789_root` (Example) - Hostinger prefixes usernames.
    *   **Database**: `u123456789_universal` (Example) - Hostinger prefixes DB names.
2.  Ensure `JWT_SECRET` is set. If missing, login will fail when trying to generate a token.

## 💾 Step 3: Verify Database Table Existence
If the error says "Table 'users' doesn't exist", you need to import your database.
1.  Go to **Hostinger Datebase Management**.
2.  Open **phpMyAdmin**.
3.  Select your database.
4.  If empty, use the **Import** tab to upload `full_database_export.sql` (I just generated this for you).

## ⚡ Step 4: Check Database Connection Code
Ensure your `backend/config/database.js` uses the environment variables correctly.
It should look like this:
```javascript
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'test',
    // ...
});
```
If you hardcoded values, change them to use `process.env`.
