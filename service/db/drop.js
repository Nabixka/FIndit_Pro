import { pg } from "./config.js";


async function dropDatabase(){
    try{
        await pg.query(`DROP DATABASE findit`)
        console.log("Success drop")
    }
    catch(err){
        console.log("Error,", err.message)
    }
    finally{
        process.exit(0)
    }
}

dropDatabase()