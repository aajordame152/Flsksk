const jsonHeaders = {
    'Content-Type': 'application/json',
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: jsonHeaders,
    })
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const message =
            typeof body?.message === 'string' ? body.message.trim() : ''

        if (!message) {
            return jsonResponse({ error: 'Message is required' }, 400)
        }

        if (message.length > 4096) {
            return jsonResponse({ error: 'Message is too long' }, 400)
        }

        const telegramToken = process.env.TELEGRAM_BOT_TOKEN
        const telegramChatId = process.env.TELEGRAM_CHAT_ID

        if (!telegramToken || !telegramChatId) {
            console.error('Telegram environment variables are not configured')
            return jsonResponse(
                { error: 'Message service is not configured' },
                500,
            )
        }

        const telegramResponse = await fetch(
            `https://api.telegram.org/bot${telegramToken}/sendMessage`,
            {
                method: 'POST',
                headers: jsonHeaders,
                body: JSON.stringify({
                    chat_id: telegramChatId,
                    text: message,
                }),
            },
        )

        if (!telegramResponse.ok) {
            console.error('Telegram API request failed', {
                status: telegramResponse.status,
            })

            return jsonResponse(
                { error: 'Unable to send message' },
                502,
            )
        }

        return jsonResponse({ success: true }, 200)
    } catch (error) {
        console.error('Unable to process request', error)

        return jsonResponse({ error: 'Invalid request' }, 400)
    }
}