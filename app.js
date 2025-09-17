const express = require('express');
const multer = require('multer');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(express.static('public'));

app.post('/process-json', upload.single('jsonFile'), (req, res) => {
    try {
        const filePath = req.file.path;
        const raw = fs.readFileSync(filePath, 'utf8');
        const data = JSON.parse(raw);

        let html = '';
        data.forEach(msg => {
            const timestamp = new Date(msg.timestamp || 0).toLocaleString('en-GB', { timeZone: 'Europe/Berlin' });
            const initials = (msg.author || '?').slice(-2).toUpperCase();

            html += `
                <div class="message">
                    <div class="avatar">${initials}</div>
                    <div class="message-content">
                        <div class="message-header">
                            <span class="author-id">${msg.author}</span>
                            <span class="timestamp">${timestamp}</span>
                        </div>
                        <div class="message-text">${msg.content || ''}</div>
                    </div>
                </div>
            `;
        });

        res.send(html);
    } catch (err) {
        res.status(500).send('Error processing JSON');
    } finally {
        if (req.file) fs.unlinkSync(req.file.path);
    }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
