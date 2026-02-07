<?php
// unzip_deploy.php - Debug Version
$path = getcwd();
echo "Current Dir: " . $path . "<br>";
echo "<h3>File List:</h3><ul>";
$files = scandir($path);
foreach ($files as $file) {
    if ($file != '.' && $file != '..') {
        echo "<li>$file (" . filesize($file) . " bytes)</li>";
    }
}
echo "</ul>";

$file = 'frontend_dist.zip';
if (file_exists($file)) {
    echo "Found archive $file. Extracting...<br>";
    $zip = new ZipArchive;
    if ($zip->open($file) === TRUE) {
        $zip->extractTo($path);
        $zip->close();
        echo "<h2 style='color:green'>SUCCESS: Frontend Extracted!</h2>";
    } else {
        echo "<h2 style='color:red'>ERROR: Zip open failed</h2>";
    }
} else {
    echo "<h2 style='color:red'>ERROR: $file NOT FOUND</h2>";
}
?>