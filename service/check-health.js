import { pool } from "./db/config.js"
import 'dotenv/config'
import cron from 'node-cron'

const cooldown = 5 * 60 * 1000
let lastAlert  = 0
let isDown     = false

// Post notif to discord channel
async function postToDiscord(payload){
    const webHookUrl =  process.env.DISCORD_WEBHOOK_URL
    if(!webHookUrl){
        return
    }

    try{
        const res = await fetch(webHookUrl, {
            method  : "POST",
            headers : { "Content-Type": "application/json" },
            body    : JSON.stringify(payload) 
        })

        if(!res.ok){
            console.error("[DISCORD_WEBHOOK_HTTP_ERROR]", res.status)
        }
    }
    catch(err){
        console.error("[DISCORD_WEBHOOK_NETWORK_ERROR]", err.message)
    }
}

// FUnction if db down
async function notifyHealthDown(err){
    const now = Date.now()
    if(now - lastAlert < cooldown){
        return
    }

    lastAlert = now
    const alertMessage = String(err.message || "Connection Error").slice(0, 900)

    await postToDiscord({
        username : "Findit Health Monitor",
        embeds   : [
            {
                title  : "Database Helath Check Failed",
                color  : 0xed4245,
                fields : [
                    {
                        name   : "Service",
                        value  : "api-service",
                        inline : true
                    },
                    {
                        name   : "Error Code",
                        value  : String(err.code || "UNKNOWN"),
                        inline : true
                    },
                    {
                        name  : "Detail",
                        value : `\`\`\`${alertMessage}\`\`\``,
                    }
                ],
                timestamp: new Date().toISOString() 
            }
        ]
    })
}

// Function if db recovered from down
async function notifyHealthRecovered(){
    await postToDiscord({
        username : "Findit Health Monitor",
        embeds   : [
            {
                title  : "Database Helath Check Recovered",
                color  : 0x57f287,
                fields : [
                    {
                        name   : "Service",
                        value  : "api-service",
                        inline : true
                    },
                    {
                        name   : "Status",
                        value  : "UP",
                        inline : true
                    }
                ],
                timestamp: new Date().toISOString() 
            }
        ]
    })
}

// Function to run check health
async function runCheckHealth(){
    try{
        await pool.query("SELECT 1")

        // If DB Down Before this check
        if(isDown){
            isDown    = false
            lastAlert = 0
            await notifyHealthRecovered()
        }

        return { ok : true}
    }
    catch(err){
        isDown = true
        console.error("[HEALTH_CHECK_FAILED]", {
            code: err.code,
            message: err.message
        })

        await notifyHealthDown(err)

        return { ok : false, err}
    }
}

// Cron job event, schedule every 5 minute
export function cronJob(){
    cron.schedule("*/5 * * * *", async () => {
        await runCheckHealth()
    })
}

export const checkHealth = async (req, res) => {
    const result = await runCheckHealth()

    if(result.ok){
        return res.json({
            message: "OK"
        })
    }

    return res.status(503).json({
        message: "Service is unreachable"
    })
}