const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

// Paths
const rootDir = __dirname;
const frontendDir = path.join(rootDir, 'frontend');
const backendDir = path.join(rootDir, 'backend');
const backendPublicDir = path.join(backendDir, 'public');
const distZip = path.join(rootDir, 'ucl-hostinger-deploy.zip');

console.log('🚀 Starting Universal Cables Deployment Packager...');

try {
    // 1. Install & Build Frontend
    console.log('\n📦 [1/4] Building Frontend...');
    // Ensure .env.production exists (or just rely on local build if configured)
    // We'll create a temp production env if needed
    const envProdPath = path.join(frontendDir, '.env.production');
    if (!fs.existsSync(envProdPath)) {
        console.log('   Creating .env.production for build...');
        // Point to RELATIVE path or "/" because on same domain
        fs.writeFileSync(envProdPath, 'REACT_APP_API_URL=/api\n');
    }

    // Check if node_modules exists
    if (!fs.existsSync(path.join(frontendDir, 'node_modules'))) {
        console.log('   Installing frontend dependencies (this may take a while)...');
        execSync('npm install', { cwd: frontendDir, stdio: 'inherit' });
    }

    console.log('   Running npm run build...');
    execSync('npm run build', { cwd: frontendDir, stdio: 'inherit' });

    // 2. Prepare Backend Public Folder
    console.log('\n📂 [2/4] Preparing Backend Static Files...');
    if (fs.existsSync(backendPublicDir)) {
        fs.rmSync(backendPublicDir, { recursive: true, force: true });
    }
    fs.mkdirSync(backendPublicDir);

    // Copy build to backend/public
    console.log('   Copying build files to backend/public...');
    execSync(`cp -R "${path.join(frontendDir, 'build')}/" "${backendPublicDir}"`);

    // 3. Zip It Up
    console.log('\n🤐 [3/4] Creating Zip Archive...');
    const zip = new AdmZip();

    // Add Backend Files (Exclude unnecessary items)
    const backendFiles = fs.readdirSync(backendDir);
    backendFiles.forEach(file => {
        if (
            file !== 'node_modules' &&
            file !== '.git' &&
            file !== '.env' && // Exclude .env for security, user should create it
            !file.endsWith('.log') &&
            !file.endsWith('.zip') &&
            file !== 'public' // We add public separately below to be safe, or just let it recursive
        ) {
            const filePath = path.join(backendDir, file);
            const stat = fs.statSync(filePath);

            if (stat.isDirectory()) {
                zip.addLocalFolder(filePath, file);
            } else {
                zip.addLocalFile(filePath);
            }
        }
    });

    // Explicitly add .env.example if it exists (dotfiles may be skipped)
    const envExamplePath = path.join(backendDir, '.env.example');
    if (fs.existsSync(envExamplePath)) {
        console.log('   Adding .env.example to package...');
        zip.addLocalFile(envExamplePath);
    }

    // Explicitly check public folder if missed
    // (Though recursive add above covers it if 'public' is not excluded)
    // We removed 'public' from exclusion list above? No, we said file !== 'public'
    // Let's add public explicitly to be sure
    zip.addLocalFolder(backendPublicDir, 'public');

    zip.writeZip(distZip);

    console.log('\n✅ [4/4] SUCCESS!');
    console.log(`\n🎉 Deployment Zip Created: ${distZip}`);
    console.log('   Upload this file to your Hostinger File Manager in public_html (or subdomain folder).');

} catch (error) {
    console.error('\n❌ Error during deployment preparation:', error.message);
}
