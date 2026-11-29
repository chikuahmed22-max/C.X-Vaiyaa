
async function handleAI(sock, msg, command, args = []) {
    const chat = msg.key.remoteJid;
    const question = args.join(' ').trim();

    try {
        if (command === 'ai' || command === 'ask') {
            if (!question) {
                return sock.sendMessage(chat, {
                    text: '🤖 AI-কে কিছু জিজ্ঞাসা করো।\n\nউদাহরণ: .ai Hello'
                }, { quoted: msg });
            }

            const apiKey = process.env.OPENAI_API_KEY;

            if (!apiKey) {
                return sock.sendMessage(chat, {
                    text: '❌ AI API Key সেট করা নেই।'
                }, { quoted: msg });
            }

            const response = await fetch(
                'https://api.openai.com/v1/responses',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: 'gpt-4.1-mini',
                        input: question
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error?.message || 'AI API Error');
            }

            const answer = (data.output || [])
                .flatMap(item => item.content || [])
                .filter(item => item.type === 'output_text')
                .map(item => item.text)
                .join('\n');

            return sock.sendMessage(chat, {
                text: answer || 'দুঃখিত, AI উত্তর দিতে পারেনি।'
            }, { quoted: msg });
        }

        if (command === 'translate') {
            return sock.sendMessage(chat, {
                text: '🌐 Translate ফিচার পরবর্তী আপডেটে যুক্ত হবে।'
            }, { quoted: msg });
        }

    } catch (error) {
        console.error('AI Error:', error);

        return sock.sendMessage(chat, {
            text: '❌ AI চালাতে সমস্যা হয়েছে। API Key ও ইন্টারনেট পরীক্ষা করো।'
        }, { quoted: msg });
    }
}

module.exports = { handleAI };
