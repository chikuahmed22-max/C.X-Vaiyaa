
const OWNER_NUMBER = '8801836053445';

function getNumber(jid) {
    return jid?.split('@')[0].split(':')[0] || '';
}

function isOwner(jid) {
    return getNumber(jid) === OWNER_NUMBER;
}

async function handleOwner(sock, msg, command, args = []) {
    try {
        const chat = msg.key.remoteJid;
        const sender = msg.key.participant || msg.key.remoteJid;

        if (!isOwner(sender)) {
            return sock.sendMessage(chat, {
                text: '❌ এই কমান্ড শুধু Bot Owner ব্যবহার করতে পারবে।'
            }, { quoted: msg });
        }

        switch (command) {
            case 'owner':
                return sock.sendMessage(chat, {
                    text: `╭━━〔 👑 BOT OWNER 〕━━╮

🤖 Bot: CX VAIYAA MD BOT
👑 Owner: CX VAIYAA
📞 Number: ${OWNER_NUMBER}

╰━━━━━━━━━━━━━━━━━━╯`
                }, { quoted: msg });

            case 'block':
            case 'unblock': {
                const mentioned = msg.message?.extendedTextMessage
                    ?.contextInfo?.mentionedJid || [];

                const target = mentioned[0] || args[0];

                if (!target) {
                    return sock.sendMessage(chat, {
                        text: `ব্যবহার: .${command} @user`
                    }, { quoted: msg });
                }

                const jid = target.includes('@')
                    ? target
                    : `${target.replace(/\D/g, '')}@s.whatsapp.net`;

                if (!jid.endsWith('@s.whatsapp.net')) {
                    return sock.sendMessage(chat, {
                        text: '❌ সঠিক WhatsApp নম্বর বা Mention দাও।'
                    }, { quoted: msg });
                }

                if (getNumber(jid) === OWNER_NUMBER) {
                    return sock.sendMessage(chat, {
                        text: '❌ নিজের নম্বর ব্লক করা যাবে না।'
                    }, { quoted: msg });
                }

                await sock.updateBlockStatus(
                    jid,
                    command === 'block' ? 'block' : 'unblock'
                );

                return sock.sendMessage(chat, {
                    text: command === 'block'
                        ? '✅ ইউজার ব্লক করা হয়েছে।'
                        : '✅ ইউজার আনব্লক করা হয়েছে।'
                }, { quoted: msg });
            }

            case 'broadcast': {
                const text = args.join(' ').trim();

                if (!text) {
                    return sock.sendMessage(chat, {
                        text: 'ব্যবহার: .broadcast তোমার মেসেজ'
                    }, { quoted: msg });
                }

                const chats = await sock.groupFetchAllParticipating();
                const groups = Object.keys(chats);
                let sent = 0;

                for (const group of groups) {
                    try {
                        await sock.sendMessage(group, {
                            text: `📢 OWNER ANNOUNCEMENT\n\n${text}`
                        });
                        sent++;
                    } catch (error) {
                        console.error(error);
                    }
                }

                return sock.sendMessage(chat, {
                    text: `✅ Broadcast শেষ।\nপাঠানো হয়েছে: ${sent} টি গ্রুপে।`
                }, { quoted: msg });
            }

            default:
                return sock.sendMessage(chat, {
                    text: '❌ এই Owner কমান্ডটি পাওয়া যায়নি।'
                }, { quoted: msg });
        }
    } catch (error) {
        console.error('Owner Command Error:', error);
        await sock.sendMessage(msg.key.remoteJid, {
            text: '❌ Owner কমান্ড চালাতে সমস্যা হয়েছে।'
        }, { quoted: msg });
    }
}

module.exports = { handleOwner, isOwner };
