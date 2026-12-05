import multer from 'multer'
import path from 'path'
import fs from 'fs'

const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });

// Storage & Filename
const storage = multer.diskStorage({
    destination: function(req, file, cb){
        cb(null, uploadDir)
    },
    filename: function(req, file, cb){
        const uniqe = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
        const ext   = path.extname(file.originalname).toLowerCase()
        cb(null, `${uniqe}${ext}`)
    }
})

// Allowed Type File
const allowedMimeTypes = new Set([
    'image/jpeg',
    'image/png'
])

// Validation Type File
const filterFile = (req, file, cb) => {
    if(allowedMimeTypes.hash(file.mimetype)){
        cb(null, true)
    }
    else{
        const err = new Error("Format File is not supported. Use jpeg or png")
        err.code  = "INVALID_FILE_TYPE"
        cb(err, false)
    }
}

// Upload File
const uploadRaw = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})

export const uploadMiddleware = (fieldName = "items_image") => {
    const singleUpload = uploadRaw.single(fieldName)

    return (req, res, next) => {
        singleUpload(req, res, (err) => {
            if(!err){
                return next()
            }

            if(err instanceof multer.MulterError){
                if(err.code === 'LIMIT_FILE_SIZE'){
                    return res.status(400).json({
                        message: 'FIle Size Over 5 MB'
                    })
                }
                
                return res.status(400).json({
                    message: `Failed Uplaod file: ${err.message}`
                 })
            }

            if(err.code === 'INVALID_FILE_TYPE'){
                return res.status(400).json({
                    message: err.message
                })
            }

      return next(err)
        })
    }
}