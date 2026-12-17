// Makes files for testing the upload
const fs = require('node:fs');
fs.mkdirSync('test-files', { recursive: true });
// tiny real PNG
fs.writeFileSync('test-files/valid.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpBXQAAAABJRU5ErkJggg==', 'base64'));
// unsupported type
fs.writeFileSync('test-files/notes.txt', 'This is not an image');
// text file renamed to .jpg
fs.writeFileSync('test-files/fake.jpg', 'This is not an image');
// 3 MB file with a JPG header
const big = Buffer.alloc(3 * 1024 * 1024);
big.set([0xff, 0xd8, 0xff]);
fs.writeFileSync('test-files/big.jpg', big);
console.log('Created files in the test-files folder');
