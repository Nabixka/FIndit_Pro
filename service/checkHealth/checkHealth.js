import cron from "node-cron";

const targetEndpoint = [
    { name: "user-service", url: "http://localhost:3000/health" },
    { name: "barang-service", url: "http://localhost:4000/health" },
]

let isRunning = false

cron.schedule("*/1 * * * *", async () => {
    if(isRunning){
        console.log("[CRON] Skip: pengecekan sebelumnya masih berjalan.")
        return
    }

    isRunning = true
    const timestamp = new Date().toISOString()
    console.log(`[CRON] Mulai health check pada ${timestamp}`)

    try{
        for(const endpoint of targetEndpoint){
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 5000) 

            try{
                const res = await fetch(endpoint.url, { signal: controller.signal })
                let body = null

                try{
                    body = await res.json()
                } 
                catch{
                    body = await res.text()
                }

                if(res.ok){
                    console.log(`[HEALTHY] ${endpoint.name} (${endpoint.url}) -> HTTP ${res.status}`, body)
                } 
                else{
                    console.warn(`[UNHEALTHY] ${endpoint.name} (${endpoint.url}) -> HTTP ${res.status}`, body)
                }
            } 
            catch(fetchErr){
                const reason = fetchErr.name === "AbortError" ? "Timeout (>5000ms)" : fetchErr.message
                console.error(`[DOWN] ${endpoint.name} (${endpoint.url}) -> ${reason}`)
            } 
            finally{
                clearTimeout(timeoutId)
            }
        }
    } 
    catch(err){
        console.error("[CRON ERROR] Terjadi kesalahan tak terduga:", err)
    } 
    finally{
        isRunning = false
    }
})