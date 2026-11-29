
async function handleTools(sock, msg, command, args = []) {
    const chat = msg.key.remoteJid;

    try {
        switch (command) {
            case 'calc': {
                const expression = args.join('');

                if (!/^[0-9+\-*/().% ]+$/.test(expression)) {
                    return sock.sendMessage(chat, {
                        text: '❌ সঠিক হিসাব দাও।\nউদাহরণ: .calc 50+50'
                    }, { quoted: msg });
                }

                const result = Function(
                    '"use strict"; return (' + expression + ')'
                )();

                if (!Number.isFinite(result)) throw new Error('Invalid');

                return sock.sendMessage(chat, {
                    text: `🧮 উত্তর: ${result}`
                }, { quoted: msg });
            }

            case 'qr': {
                const text = args.join(' ').trim();

                if (!text) {
                    return sock.sendMessage(chat, {
                        text: 'ব্যবহার: .qr তোমার লেখা'
                    }, { quoted: msg });
                }

                const url = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' +
                    encodeURIComponent(text);

                return sock.sendMessage(chat, {
                    image: { url },
                    caption: '✅ তোমার QR Code তৈরি হয়েছে।'
                }, { quoted: msg });
            }

            case 'time': {
                return sock.sendMessage(chat, {
                    text: `🕒 বাংলাদেশ সময়: ${new Date().toLocaleString('en-GB', {
                        timeZone: 'Asia/Dhaka'
                    })}`
                }, { quoted: msg });
            }

            case 'date': {
                return sock.sendMessage(chat, {
                    text: `📅 তারিখ: ${new Date().toLocaleDateString('en-GB', {
                        timeZone: 'Asia/Dhaka'
                    })}`
                }, { quoted: msg });
            }

            case 'sticker':
                return sock.sendMessage(chat, {
                    text: '🖼️ Sticker ফিচার পরবর্তী আপডেটে যুক্ত করা হবে।'
                }, { quoted: msg });

            case 'help':
                return sock.sendMessage(chat, {
                    text: `╭━━〔 🛠️ TOOLS MENU 〕━━╮

🧮 .calc 50+50
📱 .qr Hello
🕒 .time
📅 .date
🖼️ .sticker

╰━━━━━━━━━━━━━━━━━━╯`
                }, { quoted: msg });

            default:
                return sock.sendMessage(chat, {
                    text: '❌ এই Tools কমান্ডটি পাওয়া যায়নি।'
                }, { quoted: msg });
        }
    } catch (error) {
        console.error('Tools Error:', error);

        return sock.sendMessage(chat, {
            text: '❌ কমান্ড চালাতে সমস্যা হয়েছে।'
        }, { quoted: msg });
    }
}

module.exports = { handleTools };
