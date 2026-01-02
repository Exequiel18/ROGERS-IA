import { readFileSync } from 'fs'
import { resolve } from 'path'

// Load Environment
try {
    const envContent = readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8')
    envContent.split('\n').forEach((line) => {
        const trimmed = line.trim()
        if (trimmed && !trimmed.startsWith('#')) {
            const [key, ...valueParts] = trimmed.split('=')
            if (key && valueParts.length > 0) {
                const value = valueParts.join('=').replace(/^["']|["']$/g, '')
                if (!process.env[key]) {
                    process.env[key] = value
                }
            }
        }
    })
} catch (error) { }

import { createHmac } from 'crypto'

const appId = process.env.META_APP_ID
const accessToken = process.env.WHATSAPP_ACCESS_TOKEN
const appSecret = process.env.META_APP_SECRET

async function checkSubscriptions() {
    console.log('🔍 Auditing Meta Webhook Subscriptions (Authenticated)...\n')

    if (appId) console.log(`   App ID: ${appId}`)
    if (accessToken) console.log(`   Token Prefix: ${accessToken.substring(0, 10)}...`)
    if (appSecret) console.log(`   Secret Prefix: ${appSecret.substring(0, 5)}...`)

    if (!appId || !accessToken || !appSecret) {
        console.error('❌ Error: Missing credentials (ID, Token, or Secret)')
        return
    }

    try {
        // STRATEGY CHANGE: Use App Access Token (AppID|AppSecret)
        // This avoids appsecret_proof mismatch with User Token.
        const appAccessToken = `${appId}|${appSecret}`

        const url = `https://graph.facebook.com/v18.0/${appId}/subscriptions?access_token=${appAccessToken}`
        const response = await fetch(url)
        const data = await response.json()

        if (data.error) {
            console.error('❌ Meta API Error:', JSON.stringify(data.error, null, 2))
            return
        }

        console.log('📋 Current Subscriptions:')
        console.log(JSON.stringify(data, null, 2))

        const whatsappSub = data.data?.find((sub: any) => sub.object === 'whatsapp_business_account')

        if (whatsappSub) {
            console.log('\n✅ WhatsApp Webhook Configured:')
            console.log(`   Callback URL: ${whatsappSub.callback_url}`)
            console.log(`   Fields: ${whatsappSub.fields.join(', ')}`)

            if (whatsappSub.fields.includes('messages')) {
                console.log('\n✅ "messages" field is SUBSCRIBED. System *should* be receiving events.')
            } else {
                console.log('\n⚠️ "messages" field is NOT subscribed. This is why "Hola" is ignored.')
            }
        } else {
            console.log('\n⚠️ No WhatsApp Webhook configuration found.')
        }

    } catch (error: any) {
        console.error('❌ Network Error:', error.message)
    }
}

checkSubscriptions()
