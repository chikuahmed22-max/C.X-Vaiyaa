
const db = require('../database');

function getGroupId(msg) {
    return msg.key.remoteJid;
}

function getWelcomeText(name, group) {
    return `╭━━━〔 🎉 WELCOME 🎉 〕━━━╮

👋 স্বাগতম ${name}!

🏠 গ্রুপ: ${group}

💖 আমাদের CX VAIYAA MD BOT
এর পক্ষ থেকে তোমাকে স্বাগতম!

╰━━━━━━━━━━━━━━━━━━╯`;
}

async function handleWelcome(sock, update) {
    try {
        const group = update.id;

        const settings = db.get(`welcome_${group}`) || {
            enabled: true
        };

        if (!settings.enabled) return;

        for (const participant of update.participants || []) {
            if (update.action !== 'add') continue;

            const name = participant.split('@')[0];

            const text = getWelcomeText(name, group);

            await sock.sendMessage(group, {
                text,
                mentions: [participant]
            });
        }
    } catch (error) {
        console.error('Welcome Error:', error);
    }
}

async function handleWelcomeCommand(sock, msg, command) {
    try {
        const group = getGroupId(msg);

        if (!group.endsWith('@g.us')) {
            return sock.sendMessage(group, {
                text: '❌ এই কমান্ড শুধু গ্রুপে ব্যবহার করা যাবে।'
            }, { quoted: msg });
        }

        if (command === 'welcome') {
            const settings = db.get(`welcome_${group}`) || {
                enabled: true
            };

            settings.enabled = !settings.enabled;
            db.set(`welcome_${group}`, settings);

            return sock.sendMessage(group, {
                text: settings.enabled
                    ? '✅ Welcome চালু করা হয়েছে।'
                    : '❌ Welcome বন্ধ করা হয়েছে।'
            }, { quoted: msg });
        }
    } catch (error) {
        console.error('Welcome Command Error:', error);
    }
}

module.exports = {
    handleWelcome,
    handleWelcomeCommand
};
