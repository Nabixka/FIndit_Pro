import cron from "node-cron";

const targetEndpoint = [
    { name: "user-service", url: "http://localhost:3000/health"},
    { name: "barang-service", url: "http://localhost:4000/health"},
]

let isRunning = false

cron.schedule('', async () => {
    if(isRunning){

    }
    isRunning = true
    try{
        for(const endpoint of targetEndpoint ){
            const res = await fetch(endpoint.url)
        }
    }
    catch(err){

    }
    finally{
        isRunning = false
    }
})