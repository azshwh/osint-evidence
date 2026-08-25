const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { Octokit } = require('@octokit/rest');
const fs = require('fs'); // Thêm thư viện quản lý file gốc của Node.js
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static('public'));

// CẤU HÌNH GITHUB - BẠN HÃY SỬA LẠI THÔNG TIN Ở ĐÂY
const GITHUB_TOKEN = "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"; 
const GITHUB_OWNER = "azshwh"; 
const GITHUB_REPO = "osint-evidence"; 

const octokit = new Octokit({ auth: GITHUB_TOKEN });
const upload = multer({ storage: multer.memoryStorage() });

app.post('/upload', upload.single('htmlFile'), async (req, res) => {
    try {
        const fileBuffer = req.file.buffer;
        const base64Content = fileBuffer.toString('base64');
        const customName = req.body.fileName || `bang-chung-${Date.now()}`;
        const description = req.body.description || "Không có miêu tả";
        const filePath = `${customName}.html`;

        // 1. Gọi API đẩy file lên GitHub
        await octokit.repos.createOrUpdateFileContents({
            owner: GITHUB_OWNER,
            repo: GITHUB_REPO,
            path: filePath,
            message: `OSINT Tool: Tự động lưu ${customName}`,
            content: base64Content,
            branch: "main"
        });

        const finalUrl = `https://${GITHUB_OWNER}.github.io/${GITHUB_REPO}/${filePath}`;

        // 2. TỰ ĐỘNG GHI NHẬT KÝ RA FILE LƯU TRỮ (nhat_ky_osint.md)
        const logFilePath = path.join(__dirname, 'nhat_ky_osint.md');
        const timeNow = new Date().toLocaleString('vi-VN');
        const logEntry = `\n### Bằng chứng: ${customName}\n- **Thời gian tạo:** ${timeNow}\n- **Miêu tả mục đích:** ${description}\n- **Link lưu trữ vĩnh viễn:** [Truy cập tại đây](${finalUrl})\n---\n`;
        
        fs.appendFileSync(logFilePath, logEntry, 'utf8');

        res.json({ success: true, url: finalUrl });

    } catch (error) {
        console.error("Lỗi:", error);
        res.status(500).json({ success: false, message: "Lỗi khi upload lên GitHub." });
    }
});

app.listen(3000, () => {
    console.log("OSINT Tool đang chạy tại: http://localhost:3000");
});