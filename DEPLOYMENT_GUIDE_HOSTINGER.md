Check# 🚀 How to Deploy to Hostinger

This guide is designed for beginners. Follow these steps exactly to get your site live!

## Phase 1: Upload Files

1.  **Login to Hostinger** and go to your **hPanel Dashboard**.
2.  Navigate to **Websites** and click **Manage** on your domain.
3.  On the left sidebar, find **Files** > **File Manager**.
4.  Double-click into the `public_html` folder.
    *   *(Note: If you have other files here you don't need, delete them. If you are deploying to a subdomain, go into that folder instead.)*
5.  **Upload** the `ucl-hostinger-deploy.zip` file I created for you.
6.  Right-click the zip file and select **Extract**.
    *   Extract it into the current folder (`.`).
    *   *(You should now see folders like `public`, `routes`, `config`, and a `package.json` file. If they are inside a subfolder, move them all OUT to the main folder).*

## Phase 2: Setup Database

1.  Go back to **hPanel Dashboard**.
2.  Navigate to **Databases** > **Management**.
3.  **Create a New MySQL Database**:
    *   **Database Name**: e.g., `ucl_db`
    *   **Username**: e.g., `ucl_user`
    *   **Password**: *Create a strong password and SAVE IT!*
4.  Click **Create**.
5.  Scroll down to "List of Current MySQL Databases" and click **Enter phpMyAdmin** next to your new database.
6.  In phpMyAdmin:
    *   Click the **Import** tab at the top.
    *   Click **Choose File** and upload the `database-schema.sql` file (I included this in the zip, download it separately if needed).
    *   Click **Go** at the bottom to import the tables.

## Phase 3: Connect the Code

1.  Go back to **File Manager**.
2.  Find the file named `.env.example`.
3.  Right-click it and choose **Rename**. Name it just `.env`.
4.  Right-click `.env` and choose **Edit**.
5.  Update these lines with your NEW database info from Phase 2:
    ```
    DB_HOST=localhost
    DB_USER=ucl123_ucl_user  <-- Use the specific one Hostinger gave you
    DB_NAME=ucl123_ucl_db    <-- Use the specific one Hostinger gave you
    DB_PASSWORD=YourStrongPassword
    ```
6.  **Save** the file.

### ⚡ Quick-Copy Credentials (based on what you sent me)
I created a file named `HOSTINGER_ENV.txt` with these exact values. You can copy-paste from there or here:

```env
NODE_ENV=production
# Hostinger Node App often ignores PORT but good to have
PORT=3000

DB_HOST=localhost
DB_USER=u109567155_uclu
DB_PASSWORD=Shri9424518471@#$
DB_NAME=u109567155_ulcdb
DB_PORT=3306

JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
CORS_ORIGIN=https://darkgray-stinkbug-699196.hostingersite.com
```

## Phase 4: Start the Server

1.  Go back to **hPanel Dashboard**.
2.  Search for **Node.js** (or go to **Advanced** > **Node.js App**).
3.  **Create Application**:
    *   **Node.js Version**: Select 18 or higher (Recommended: v18 or v20).
    *   **Application Startup File**: `server.js` (Type this manually if needed).
    *   **Application Root**: Leave as is (usually `public_html` or your folder path).
4.  Click **Create**.
5.  Once created, click the **NPM Install** button. (This installs dependencies).
6.  Once checking shows "Installed", click **Restart** (or Start).

## Phase 5: Access Your Site!

*   Visit your website URL (e.g., `yourdomain.com`).
*   You should see the login page!
*   **Default Login**: `admin` / `password123`

---
### Troubleshooting
*   **500 Error?** Check the logs in the Node.js settings or the `logs` folder.
*   **Database Error?** Double-check your `.env` password and username.
