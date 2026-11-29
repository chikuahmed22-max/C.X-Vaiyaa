
const config = {
    botName: 'CX VAIYAA MD BOT',
    owner: 'CX VAIYAA',
    version: '1.0.0',
    prefix: '.',
    channel: 'https://whatsapp.com/channel/0029VbC0cUX2phHNm35Mlq0v'
};

function getMenu(pushName = 'User') {
return `
╭━━━〔 👑 CX VAIYAA MD BOT 〕━━━╮
┃
┃ 👋 Hello: ${pushName}
┃ 🤖 Bot: ${config.botName}
┃ 👑 Owner: ${config.owner}
┃ 📦 Version: ${config.version}
┃ ⚡ Prefix: ${config.prefix}
┃
┣━━〔 👤 ACCOUNT MENU 〕
┃ .profile
┃ .owner
┃ .about
┃ .botinfo
┃ .ping
┃
┣━━〔 🛡️ SECURITY MENU 〕
┃ .antilink on/off
┃ .antibot on/off
┃ .antispam on/off
┃ .antiflood on/off
┃ .antibadword on/off
┃ .warnlimit
┃ .warnings
┃ .resetwarn
┃
┣━━〔 👥 GROUP MENU 〕
┃ .kick
┃ .add
┃ .promote
┃ .demote
┃ .tagall
┃ .hidetag
┃ .groupinfo
┃ .grouplink
┃ .setname
┃ .setdesc
┃ .revoke
┃
┣━━〔 👋 WELCOME MENU 〕
┃ .welcome on/off
┃ .goodbye on/off
┃ .setwelcome
┃ .setgoodbye
┃
┣━━〔 📥 DOWNLOAD MENU 〕
┃ .play
┃ .song
┃ .video
┃ .image
┃ .facebook
┃ .instagram
┃ .tiktok
┃
┣━━〔 🤖 AI MENU 〕
┃ .ai
┃ .ask
┃ .translate
┃ .imagine
┃ .chatgpt
┃
┣━━〔 🛠️ TOOLS MENU 〕
┃ .sticker
┃ .toimg
┃ .qr
┃ .calc
┃ .shorturl
┃ .weather
┃
┣━━〔 📢 CHANNEL MENU 〕
┃ .channel
┃ .follow
┃ .updates
┃ .support
┃
┣━━〔 👑 OWNER MENU 〕
┃ .broadcast
┃ .restart
┃ .shutdown
┃ .settings
┃ .setprefix
┃ .block
┃ .unblock
┃
┣━━〔 🔔 UPDATE MENU 〕
┃ .update
┃ .version
┃ .checkupdate
┃ .system
┃
┣━━━━━━━━━━━━━━━━
┃ 📢 OFFICIAL WHATSAPP CHANNEL
┃ ${config.channel}
┃
┃ ❤️ THANK YOU FOR USING
┃ CX VAIYAA MD BOT
╰━━━━━━━━━━━━━━━━━━━━━━╯
`;
}

module.exports = { getMenu, config };
