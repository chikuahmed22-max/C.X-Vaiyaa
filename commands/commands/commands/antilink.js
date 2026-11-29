
const db = require('../database');

const DEFAULT_LIMIT = 3;

function getSender(msg) {
    return msg.key.participant || msg.key.remoteJid;
}

function getText(msg) {
    const m = msg.message || {};

    return (
        m.conversation ||
        m.extendedTextMessage?.text ||
        m.imageMessage?.caption ||
        m.videoMessage?.caption ||
        ''
    );
}

function isAdmin(member) {
    return member?.admin === 'admin' ||
           member?.admin === 'superadmin';
}

function getSettings(group) {
    return db.get(`antilink_${group}`) || {
        enabled: false,
        warnLimit: DEFAULT_LIMIT,
        warnings: {}
    };
}

function saveSettings(group, settings) {
    db.set(`antilink_${group}`, settings);
}

function hasLink(text) {
    return /(?:https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/|t\.me\/|telegram\.me\/|facebook\.com\/|instagram\.com\/|youtube\.com\/|youtu\.be\/|tiktok\.com\/|bit\.ly\/)/i.test(text);
}

async function handleAntiLinkCommand(sock, msg, command, args = []) {
    const group = msg.key.remoteJid;

    if (!group || !group.endsWith('@g.us')) return false;

    const sender = getSender(msg);

    const metadata = await sock.groupMetadata(group);
    const senderInfo = metadata.participants.find(p => p.id === sender);

    if (!isAdmin(senderInfo)) {
        await sock.sendMessage(group, {
            text: '🚫 Only group admins can use Anti-Link settings.'
        }, { quoted: msg });

        return true;
    }

    const settings = getSettings(group);

    if (command === 'antilink') {
        const action = (args[0] || '').toLowerCase();

        if (!['on', 'off'].includes(action)) {
            await sock.sendMessage(group, {
                text: `🛡️ Anti-Link: ${settings.enabled ? 'ON' : 'OFF'}\nUse: .antilink on/off`
            }, { quoted: msg });

            return true;
        }

        settings.enabled = action === 'on';
        saveSettings(group, settings);

        await sock.sendMessage(group, {
            text: `✅ Anti-Link ${action.toUpperCase()}`
        }, { quoted: msg });

        return true;
    }

    if (command === 'warnlimit') {
        const limit = Number(args[0]);

        if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
            await sock.sendMessage(group, {
                text: 'Usage: .warnlimit 3 (1-10)'
            }, { quoted: msg });

            return true;
        }

        settings.warnLimit = limit;
        saveSettings(group, settings);

        await sock.sendMessage(group, {
            text: `✅ Warning limit set to ${limit}.`
        }, { quoted: msg });

        return true;
    }

    if (command === 'warnings') {
        const list = Object.entries(settings.warnings)
            .map(([id, count]) => `@${id.split('@')[0]} : ${count}`)
            .join('\n');

        await sock.sendMessage(group, {
            text: list || 'No warnings found.',
            mentions: Object.keys(settings.warnings)
        }, { quoted: msg });

        return true;
    }

    if (command === 'resetwarn') {
        const mentions =
            msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];

        const target = mentions[0];

        if (!target) {
            await sock.sendMessage(group, {
                text: 'Usage: .resetwarn @user'
            }, { quoted: msg });

            return true;
        }

        delete settings.warnings[target];
        saveSettings(group, settings);

        await sock.sendMessage(group, {
            text: '✅ Warning reset successfully.'
        }, { quoted: msg });

        return true;
    }

    return false;
}

async function handleAntiLink(sock, msg) {
    const group = msg.key.remoteJid;

    if (!group || !group.endsWith('@g.us') || msg.key.fromMe) return;

    const settings = getSettings(group);

    if (!settings.enabled) return;

    const sender = getSender(msg);
    const text = getText(msg);

    if (!hasLink(text)) return;

    try {
        const metadata = await sock.groupMetadata(group);

        const member = metadata.participants.find(p => p.id === sender);
        const botJid = sock.user.id.split(':')[0] + '@s.whatsapp.net';
        const botMember = metadata.participants.find(p => p.id === botJid);

        // Admin protection
        if (isAdmin(member)) return;

        if (!isAdmin(botMember)) {
            console.log('Bot must be a group admin.');
            return;
        }

        // Delete link message
        await sock.sendMessage(group, {
            delete: msg.key
        });

        settings.warnings[sender] =
            (settings.warnings[sender] || 0) + 1;

        const count = settings.warnings[sender];
        const limit = settings.warnLimit || DEFAULT_LIMIT;

        if (count >= limit) {
            await sock.sendMessage(group, {
                text: `🚫 @${sender.split('@')[0]} removed after ${limit} warnings.`,
                mentions: [sender]
            });

            await sock.groupParticipantsUpdate(
                group,
                [sender],
                'remove'
            );

            delete settings.warnings[sender];
        } else {
            await sock.sendMessage(group, {
                text: `⚠️ ANTI-LINK WARNING!\n\nMember: @${sender.split('@')[0]}\nWarning: ${count}/${limit}\n\nPlease don't send links again.`,
                mentions: [sender]
            });
        }

        saveSettings(group, settings);

    } catch (error) {
        console.error('ANTI-LINK ERROR:', error);
    }
}

module.exports = {
    handleAntiLink,
    handleAntiLinkCommand
};
