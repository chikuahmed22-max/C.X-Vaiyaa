
const config = {
    botName: 'CX VAIYAA MD BOT',
    ownerNumber: process.env.OWNER_NUMBER || ''
};

function getSender(msg) {
    return msg.key.participant || msg.key.remoteJid;
}

function getTargets(msg) {
    const context =
        msg.message?.extendedTextMessage?.contextInfo || {};

    const mentions = context.mentionedJid || [];
    const quoted = context.participant ? [context.participant] : [];

    return [...new Set([...mentions, ...quoted])];
}

function isAdmin(member) {
    return member?.admin === 'admin' ||
           member?.admin === 'superadmin';
}

async function reply(sock, group, msg, text) {
    return sock.sendMessage(group, { text }, { quoted: msg });
}

async function handleAdminCommand(sock, msg, command, args = []) {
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

        const owner = config.ownerNumber.replace(/\D/g, '');
        const senderNumber = sender.split('@')[0].replace(/\D/g, '');
        const isOwner = owner && senderNumber === owner;

        const adminCommands = [
            'kick', 'add', 'promote', 'demote',
            'admins', 'groupclose', 'groupopen',
            'setname', 'setdesc', 'revoke',
            'grouplink', 'groupinfo'
        ];

        if (!adminCommands.includes(command)) return false;

        if (!senderIsAdmin && !isOwner) {
            await reply(sock, group, msg,
                '🚫 ACCESS DENIED!\nOnly Group Admins and Bot Owner can use this command.');
            return true;
        }

        if (command === 'admins') {
            const admins = members.filter(isAdmin);
            const list = admins.map((p, i) =>
                `${i + 1}. @${p.id.split('@')[0]}`
            ).join('\n');

            await sock.sendMessage(group, {
                text: `👑 GROUP ADMINS\n\n${list || 'No admins found.'}`,
                mentions: admins.map(p => p.id)
            }, { quoted: msg });

            return true;
        }

        if (command === 'groupinfo') {
            await reply(sock, group, msg,
                `📊 GROUP INFORMATION\n\n` +
                `Name: ${metadata.subject}\n` +
                `Members: ${members.length}\n` +
                `Admins: ${members.filter(isAdmin).length}\n` +
                `Owner: ${metadata.owner || 'Unknown'}\n` +
                `Bot: ${config.botName}`
            );
            return true;
        }

        if (!botIsAdmin) {
            await reply(sock, group, msg,
                '⚠️ Please make the bot a Group Admin first.');
            return true;
        }

        if (command === 'groupclose' || command === 'groupopen') {
            const setting = command === 'groupclose'
                ? 'announcement'
                : 'not_announcement';

            await sock.groupSettingUpdate(group, setting);

            await reply(sock, group, msg,
                command === 'groupclose'
                    ? '🔒 Group closed. Only admins can send messages.'
                    : '🔓 Group opened. All members can send messages.'
            );
            return true;
        }

        if (command === 'setname') {
            const name = args.join(' ').trim();

            if (!name || name.length > 100) {
                await reply(sock, group, msg, 'Usage: .setname New Group Name');
                return true;
            }

            await sock.groupUpdateSubject(group, name);
            await reply(sock, group, msg, '✅ Group name updated.');
            return true;
        }

        if (command === 'setdesc') {
            const description = args.join(' ').trim();

            if (!description || description.length > 500) {
                await reply(sock, group, msg, 'Usage: .setdesc New Description');
                return true;
            }

            await sock.groupUpdateDescription(group, description);
            await reply(sock, group, msg, '✅ Group description updated.');
            return true;
        }

        if (command === 'revoke') {
            const result = await sock.groupRevokeInvite(group);

            await reply(sock, group, msg,
                '🔐 Group invite link has been reset.');
            return true;
        }

        if (command === 'grouplink') {
            const code = await sock.groupInviteCode(group);

            await reply(sock, group, msg,
                `🔗 GROUP INVITE LINK\n\nhttps://chat.whatsapp.com/${code}`);
            return true;
        }

        const targets = getTargets(msg);

        if (command === 'add' && targets.length === 0) {
            const number = (args[0] || '').replace(/\D/g, '');

            if (!number || number.length < 10) {
                await reply(sock, group, msg, 'Usage: .add 8801XXXXXXXXX');
                return true;
            }

            targets.push(number + '@s.whatsapp.net');
        }

        if (!targets.length) {
            await reply(sock, group, msg,
                `Please mention or reply to a member.\nUsage: .${command} @user`);
            return true;
        }

        for (const target of targets) {
            const targetInfo = members.find(p => p.id === target);

            if (target === botJid || target === sender) {
                await reply(sock, group, msg,
                    '🚫 You cannot target yourself or the bot.');
                continue;
            }

            if (targetInfo?.admin) {
                await reply(sock, group, msg,
                    '🚫 Protected: This member is already an admin.');
                continue;
            }

            if (command === 'kick' || command === 'promote' ||
                command === 'demote') {

                if (!targetInfo) {
                    await reply(sock, group, msg,
                        '❌ Member not found in this group.');
                    continue;
                }

                if (command === 'promote' && isAdmin(targetInfo)) {
                    await reply(sock, group, msg,
                        'This member is already an admin.');
                    continue;
                }

                const action = command === 'kick'
                    ? 'remove'
                    : command === 'promote'
                        ? 'promote'
                        : 'demote';

                await sock.groupParticipantsUpdate(
                    group, [target], action
                );

                await reply(sock, group, msg,
                    `✅ ${command.toUpperCase()} action completed for @${target.split('@')[0]}.`);
            }

            if (command === 'add') {
                if (targetInfo) {
                    await reply(sock, group, msg,
                        'This member is already in the group.');
                    continue;
                }

                const result = await sock.groupParticipantsUpdate(
                    group, [target], 'add'
                );

                await reply(sock, group, msg,
                    `Add request processed for ${target.split('@')[0]}.`);
            }
        }

        return true;

    } catch (error) {
        console.error('ADMIN SYSTEM ERROR:', error);

        await reply(sock, group, msg,
            '❌ Admin command failed. Check bot permissions and connection.');

        return true;
    }
}

module.exports = {
    handleAdminCommand
};
