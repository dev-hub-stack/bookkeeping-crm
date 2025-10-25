// Simple script to create placeholder icon files
const fs = require('fs');
const path = require('path');

const iconSizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, 'public', 'icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Create placeholder files for each icon size
iconSizes.forEach(size => {
  const filename = `icon-${size}x${size}.png`;
  const filepath = path.join(iconsDir, filename);
  
  // Create a simple placeholder file
  const placeholder = `# Placeholder icon ${size}x${size}\n# Replace with actual PNG file`;
  fs.writeFileSync(filepath, placeholder);
  console.log(`Created placeholder: ${filename}`);
});

// Create shortcut icons
const shortcuts = ['shortcut-task.png', 'shortcut-timer.png', 'shortcut-portal.png'];
shortcuts.forEach(shortcut => {
  const filepath = path.join(iconsDir, shortcut);
  const placeholder = `# Placeholder shortcut icon\n# Replace with actual PNG file`;
  fs.writeFileSync(filepath, placeholder);
  console.log(`Created placeholder: ${shortcut}`);
});

console.log('All placeholder icons created successfully!');
console.log('Remember to replace these with actual PNG files before production deployment.');