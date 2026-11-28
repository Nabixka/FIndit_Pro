import { pg } from "./config.js";

async function dropDB(){
    try{
        await pg.query(`DROP DATABASE findit_user`)
    }
    catch(err){
        console.log("Gagal Drop Database")
        console.log("Error: ", err.message)
    }
    finally{
        process.exit(0)
    }
}

dropDB()