import axios from 'axios';

export default async function handler(req, res) {
    const { model, csc } = req.query;
    if (!model || !csc) return res.status(400).json({ error: "Thiếu thông tin" });

    const url = "https://fota-cloud-dn.ospserver.net/firmware/FUS/check";
    // Định dạng XML chuẩn cho FUS 4.0
    const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><FUSRequest><Device><Model>${model.toUpperCase()}</Model><SalesCode>${csc.toUpperCase()}</SalesCode></Device><Protocol>3.0</Protocol></FUSRequest>`;

    try {
        const response = await axios.post(url, xml, {
            headers: {
                "User-Agent": "FUS-4.0/Android",
                "Content-Type": "application/xml"
            }
        });

        // Samsung trả về dữ liệu Base64, cần giải mã
        const decoded = Buffer.from(response.data, 'base64').toString('utf-8');
        const match = decoded.match(/<fw_version>([^<]+)<\/fw_version>/) || decoded.match(/<latest>([^<]+)<\/latest>/);
        
        res.status(200).json({ version: match ? match[1] : "Không tìm thấy dữ liệu" });
    } catch (e) {
        res.status(500).json({ error: "Lỗi kết nối Server Samsung" });
    }
}

