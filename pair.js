

const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason
} = require('@whiskeysockets/baileys');

const pino = require('pino');

async function startPairing() {
    const { state, saveCreds } = await useMultiFileAuthState('./session');

    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ['CX VAIYAA MD BOT', 'Chrome', '1.0.0']
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'open') {
            console.log('CX VAIYAA MD BOT Connected!');
        }

        if (connection === 'close') {
            const reason = lastDisconnect?.error?.output?.statusCode;

            if (reason !== DisconnectReason.loggedOut) {
                startPairing();
            } else {
                console.log('Please pair again.');
            }
        }
    });

    if (!sock.authState.creds.registered) {
        const phone = '8801836053445';
        const code = await sock.requestPairingCode(phone);
        console.log('Your Pairing Code:', code);
    }

    return sock;
}

startPairing().catch(console.error);
