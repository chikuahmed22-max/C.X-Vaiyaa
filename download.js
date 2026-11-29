
async function handleDownload(sock, msg, command, args = []) {
    const chat = msg.key.remoteJid;
    const url = args.join(' ').trim();

    try {
        if (!url) {
            return sock.sendMessage(chat, {
                text: `📥 DOWNLOAD MENU

ব্যবহার:
.tiktok URL
.instagram URL
.facebook URL
.video URL
.song URL

⚠️ শুধু নিজের বা অনুমতিপ্রাপ্ত কনটেন্ট ডাউনলোড করো।`
            }, { quoted: msg });
        }

        let parsed;

        try {
            parsed = new URL(url);
        } catch {
            return sock.sendMessage(chat, {
                text: '❌ সঠিক URL দাও।'
            }, { quoted: msg });
        }

        if (!['http:', 'https:'].includes(parsed.protocol)) {
            return sock.sendMessage(chat, {
                text: '❌ এই URL গ্রহণযোগ্য নয়।'
            }, { quoted: msg });
        }

        const supportedHosts = [
            'tiktok.com',
            'www.tiktok.com',
            'vm.tiktok.com',
            'instagram.com',
            'www.instagram.com',
            'facebook.com',
            'www.facebook.com',
            'fb.watch',
            'youtube.com',
            'www.youtube.com',
            'youtu.be'
        ];

        if (!supportedHosts.includes(parsed.hostname.toLowerCase())) {
            return sock.sendMessage(chat, {
                text: '❌ এই সাইট এখন সাপোর্ট করে না।'
            }, { quoted: msg });
        }

        return sock.sendMessage(chat, {
            text: '📥 লিংক গ্রহণ করা হয়েছে।\n\n⚠️ Download API এখনো যুক্ত করা হয়নি। পরবর্তী ধাপে নিরাপদ Download API যুক্ত করতে হবে।'
        }, { quoted: msg });

    } catch (error) {
        console.error('Download Error:', error);

        return sock.sendMessage(chat, {
            text: '❌ Download কমান্ডে সমস্যা হয়েছে।'
        }, { quoted: msg });
    }
}

module.exports = { handleDownload };
