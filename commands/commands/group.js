
const db = require('../database');

function getSender(msg) {
    return msg.key.participant || msg.key.remoteJid;
}

function isAdmin(member) {
    return member?.admin === 'admin' ||
           member?.admin === 'superadmin';
}

async function handleGroupCommand(sock, msg, command, args = []) {
    const group = msg.key.remoteJid;

    if (!group || !group.endsWith('@g.us')) return false;

    const sender = getSender(msg);

    try {
        const metadata = await sock.groupMetadata(group);
        const members = metadata.participants;

        const senderInfo = members.find(p => p.id === sender);
        const botJid = sock.user.id.split(':')[0] + '@s.whatsapp.net';
        const botInfo = members.find(p => p.id === botJid);

        const senderIsAdmin = isAdmin(senderInfo);
        const botIsAdmin = isAdmin(botInfo);

        const adminCommands = [
            'tagall', 'hidetag', 'kick', 'add',
            'promote', 'demote', 'groupinfo',
            'admins', 'grouplink', 'revoke',
            'groupclose', 'groupopen', 'setname',
            'setdesc', 'welcome', 'goodbye'
        ];

        if (!adminCommands.includes(command)) return false;

        if (!senderIsAdmin) {
            await sock.sendMessage(group, {
                text: '🚫 Only group admins can use this command.'
            }, { quoted: msg });
            return true;
        }

        const send = async (text, mentions = []) => {
            await sock.sendMessage(group, {
                text,
                mentions
            }, { quoted: msg });
        };

        if (command === 'groupinfo') {
            await send(
                `📊 GROUP INFORMATION\n\n` +
                `Name: ${metadata.subject}\n` +
                `Members: ${members.length}\n` +
                `Admins: ${members.filter(isAdmin).length}`
            );
            return true;
        }

        if (command === 'admins') {
            const admins = members.filter(isAdmin);

            await send(
                '👑 GROUP ADMINS\n' +
                admins.map((p, i) =>
                    `${i + 1}. @${p.id.split('@')[0]}`
                ).join('\n'),
                admins.map(p => p.id)
            );
            return true;
        }

        if (command === 'tagall' || command === 'hidetag') {
            const mentions = members.map(p => p.id);
            const message = args.join(' ') || 'Attention Everyone!';

            const text = command === 'tagall'
                ? `📢 GROUP ANNOUNCEMENT\n\n${message}\n\n` +
                  mentions.map(id => `@${id.split('@')[0]}`).join('\n')
                : `📢 ${message}`;

            await send(text, mentions);
            return true;
        }

        if (command === 'welcome' || command === 'goodbye') {
            const key = `${command}_${group}`;
            const action = (args[0] || '').toLowerCase();

            if (!['on', 'off'].includes(action)) {
                await send(
                    `${command.toUpperCase()}: ${db.get(key) ? 'ON' : 'OFF'}\n` +
                    `Use: .${command} on/off`
                );
                return true;
            }

            db.set(key, action === 'on');

            await send(
                `✅ ${command.toUpperCase()} ${action.toUpperCase()}`
            );
            return true;
        }

        if (!botIsAdmin) {
            await send('⚠️ Make the bot an admin first.');
            return true;
        }

        if (command === 'groupclose' || command === 'groupopen') {
            await sock.groupSettingUpdate(
                group,
                command === 'groupclose'
                    ? 'announcement'
                    : 'not_announcement'
            );

            await send(
                command === 'groupclose'
                    ? '🔒 Only admins can send messages.'
                    : '🔓 All members can send messages.'
            );
            return true;
        }

        if (command === 'setname') {
            const name = args.join(' ').trim();

            if (!name || name.length > 100) {
                await send('Usage: .setname New Group Name');
                return true;
            }

            await sock.groupUpdateSubject(group, name);
            await send('✅ Group name updated.');
            return true;
        }

        if (command === 'setdesc') {
            const description = args.join(' ').trim();

            if (!description || description.length > 500) {
                await send('Usage: .setdesc New Description');
                return true;
            }

            await sock.groupUpdateDescription(group, description);
            await send('✅ Group description updated.');
            return true;
        }

        if (command === 'grouplink') {
            const code = await sock.groupInviteCode(group);

            await send(`🔗 https://chat.whatsapp.com/${code}`);
            return true;
        }

        if (command === 'revoke') {
            await sock.groupRevokeInvite(group);
            await send('🔐 Group invitation link reset.');
            return true;
        }

        const context =
            msg.message?.extendedTextMessage?.contextInfo || {};

        const targets = [
            ...(context.mentionedJid || []),
            ...(context.participant ? [context.participant] : [])
        ];

        if (command === 'add' && targets.length === 0) {
            const number = (args[0] || '').replace(/\D/g, '');

            if (!number || number.length < 10) {
                await send('Usage: .add 8801XXXXXXXXX');
                return true;
            }

            targets.push(number + '@s.whatsapp.net');
        }

        const uniqueTargets = [...new Set(targets)];

        if (!uniqueTargets.length) {
            await send(`Tag a member or reply to their message.\n.${command} @user`);
            return true;
        }

        for (const target of uniqueTargets) {
            const targetInfo = members.find(p => p.id === target);

            if (target === sender || target === botJid) {
                await send('🚫 You cannot target yourself or the bot.');
                continue;
            }

            if (targetInfo?.admin) {
                await send('🛡️ Protected: Cannot target an existing admin.');
                continue;
            }

            if (command !== 'add' && !targetInfo) {
                await send('❌ Member not found in this group.');
                continue;
            }

            const action = {
                kick: 'remove',
                add: 'add',
                promote: 'promote',
                demote: 'demote'
            }[command];

            if (!action) continue;

            await sock.groupParticipantsUpdate(
                group,
                [target],
                action
            );

            await send(
                `✅ ${command.toUpperCase()} request processed for ${target.split('@')[0]}.`
            );
        }

        return true;

    } catch (error) {
        console.error('GROUP COMMAND ERROR:', error);

        await sock.sendMessage(group, {
            text: '❌ Group command failed. Check bot permissions.'
        }, { quoted: msg });

        return true;
    }
}

module.exports = { handleGroupCommand };
