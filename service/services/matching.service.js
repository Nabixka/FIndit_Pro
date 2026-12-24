import { RawImage, pipeline } from '@huggingface/transformers'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { getAdminReportsService } from './admin.service.js'
import 'dotenv/config'

// configuration
const TEXT_MODEL = process.env.TEXT_MODEL
const IMAGE_MODEL = process.env.IMAGE_MODEL
const TEXT_BATCH_SIZE = 16
const IMAGE_BATCH_SIZE = 4
const MAX_CACHE_ENTRIES = 2000
const MIN_MATCH_SCORE = 0.28
const MAX_MATCHES = 100
const MATCHES_PER_LOST_REPORT = 5


const embeddingCache = new Map()
let textExtractorPromise
let imageExtractorPromise
let activeMatchRequest

// get cache embedding
const getCachedEmbedding = (key) => {
    const value = embeddingCache.get(key)
    if(!value){
        return null
    }

    embeddingCache.delete(key)
    embeddingCache.set(key, value)
    return value
}

// delete and set cache 
const cacheEmbedding = (key, value) => {
    embeddingCache.delete(key)
    embeddingCache.set(key, value)
    if(embeddingCache.size > MAX_CACHE_ENTRIES){
        embeddingCache.delete(embeddingCache.keys().next().value)
    }
}

// set text model ai 
const getTextExtractor = () => {
    if(!textExtractorPromise){
        textExtractorPromise = pipeline('feature-extraction', TEXT_MODEL, { dtype: 'q8' })
            .catch((err) => {
                textExtractorPromise = null
                throw err
            })
    }
    return textExtractorPromise
}

// set image model ai
const getImageExtractor = () => {
    if(!imageExtractorPromise){
        imageExtractorPromise = pipeline('image-feature-extraction', IMAGE_MODEL, { dtype: 'q8' })
            .catch((err) => {
                imageExtractorPromise = null
                throw err
            })
    }
    return imageExtractorPromise
}

// Normalize Text with maximum 1500 length
const normalizeText = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, 1500)

// Create embeddings for the report text fields
const addTextEmbeddings = async (reports, vectorsByReport) => {
    const missingTexts = new Map()

    for (const report of reports) {
        const fields = {
            title: normalizeText(report.report_title),
            description: normalizeText(report.report_description),
            location: normalizeText(report.location),
        }
        const reportVectors = {}

        for (const [field, text] of Object.entries(fields)) {
            if(!text){
                reportVectors[field] = null
                continue
            }

            const key = `text:${text}`
            reportVectors[field] = key
            if(!getCachedEmbedding(key)){
                missingTexts.set(key, text)
            }
        }

        vectorsByReport.set(report.uuid, reportVectors)
    }

    if(!missingTexts.size){
        return
    }

    const extractor = await getTextExtractor()
    const entries = [...missingTexts]
    for (let offset = 0; offset < entries.length; offset += TEXT_BATCH_SIZE) {
        const batch = entries.slice(offset, offset + TEXT_BATCH_SIZE)
        const output = await extractor(
            batch.map(([, text]) => text),
            { pooling: 'mean', normalize: true }
        )
        const dimension = output.dims.at(-1)

        batch.forEach(([key], index) => {
            const start = index * dimension
            cacheEmbedding(key, Float32Array.from(output.data.subarray(start, start + dimension)))
        })
    }

    for (const reportVectors of vectorsByReport.values()) {
        for (const [field, key] of Object.entries(reportVectors)) {
            if(key){
                reportVectors[field] = getCachedEmbedding(key)
            }
        }
    }
}

const getLocalImage = async (imagePath) => {
    if(!imagePath){
        return null
    }

    const filename = path.basename(String(imagePath))
    if(!filename || filename === '.' || filename === path.sep){
        return null
    }

    const fullPath = path.join(path.resolve('uploads'), filename)
    try{
        const fileStats = await stat(fullPath)
        if(!fileStats.isFile()){
            return null
        }
        return {
            fullPath,
            key: `image:${fullPath}:${fileStats.size}:${fileStats.mtimeMs}`,
        }
    }
    catch(err){
        if(err.code === 'ENOENT'){
            return null
        }
        throw err
    }
}

const addImageEmbeddings = async (reports, vectorsByReport) => {
    const missingImages = []

    for (const report of reports) {
        const image = await getLocalImage(report.items_image)
        if(!image){
            vectorsByReport.get(report.uuid).image = null
            continue
        }

        const cached = getCachedEmbedding(image.key)
        if(cached){
            vectorsByReport.get(report.uuid).image = cached
        }
        else{
            vectorsByReport.get(report.uuid).image = image.key
            missingImages.push({ report, ...image })
        }
    }

    if(!missingImages.length){
        return
    }

    const extractor = await getImageExtractor()
    for (let offset = 0; offset < missingImages.length; offset += IMAGE_BATCH_SIZE) {
        const batch = missingImages.slice(offset, offset + IMAGE_BATCH_SIZE)
        const validImages = []

        for (const item of batch) {
            try{
                validImages.push({
                    ...item,
                    image: await RawImage.read(item.fullPath),
                })
            }
            catch(err){
                console.warn(`Unable to read report image ${item.report.uuid}: ${err.message}`)
                vectorsByReport.get(item.report.uuid).image = null
            }
        }

        if(!validImages.length){
            continue
        }

        const output = await extractor(validImages.map((item) => item.image))
        const dimension = output.dims.at(-1)
        validImages.forEach((item, index) => {
            const start = index * dimension
            const embedding = Float32Array.from(output.data.subarray(start, start + dimension))
            cacheEmbedding(item.key, embedding)
            vectorsByReport.get(item.report.uuid).image = embedding
        })
    }
}

// cos
const cosineSimilarity = (left, right) => {
    if(!left || !right || left.length !== right.length){
        return null
    }

    let dot = 0
    let leftMagnitude = 0
    let rightMagnitude = 0
    for (let index = 0; index < left.length; index += 1) {
        dot += left[index] * right[index]
        leftMagnitude += left[index] ** 2
        rightMagnitude += right[index] ** 2
    }

    if(!leftMagnitude || !rightMagnitude){
        return null
    }
    return Math.max(0, Math.min(1, dot / Math.sqrt(leftMagnitude * rightMagnitude)))
}

const getDistanceKm = (first, second) => {
    const rawCoordinates = [first.latitude, first.longitude, second.latitude, second.longitude]
    if(
        rawCoordinates.some(
            (coordinate) => coordinate === null || coordinate === undefined || coordinate === ''
        )
    ){
        return null
    }

    const coordinates = rawCoordinates.map(Number)
    if(!coordinates.every(Number.isFinite)){
        return null
    }

    const [firstLatitude, firstLongitude, secondLatitude, secondLongitude] = coordinates
    if(
        Math.abs(firstLatitude) > 90 ||
        Math.abs(secondLatitude) > 90 ||
        Math.abs(firstLongitude) > 180 ||
        Math.abs(secondLongitude) > 180
    ){
        return null
    }

    const toRadians = (degrees) => degrees * Math.PI / 180
    const latitudeDelta = toRadians(secondLatitude - firstLatitude)
    const longitudeDelta = toRadians(secondLongitude - firstLongitude)
    const haversine = Math.min(
        1,
        Math.sin(latitudeDelta / 2) ** 2 +
            Math.cos(toRadians(firstLatitude)) *
            Math.cos(toRadians(secondLatitude)) *
            Math.sin(longitudeDelta / 2) ** 2
    )

    return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
}

const roundSignal = (value) => value === null ? null : Number(value.toFixed(3))

const scorePair = (lost, found, vectorsByReport) => {
    const lostVectors = vectorsByReport.get(lost.uuid)
    const foundVectors = vectorsByReport.get(found.uuid)
    const distanceKm = getDistanceKm(lost, found)
    const locationScore = distanceKm === null
        ? cosineSimilarity(lostVectors.location, foundVectors.location)
        : Math.exp(-distanceKm / 12)

    const signals = {
        image: cosineSimilarity(lostVectors.image, foundVectors.image),
        title: cosineSimilarity(lostVectors.title, foundVectors.title),
        description: cosineSimilarity(lostVectors.description, foundVectors.description),
        location: locationScore,
    }
    const weights = { image: 0.4, title: 0.25, description: 0.25, location: 0.1 }
    const availableSignals = Object.entries(signals).filter(([, value]) => value !== null)
    const weightTotal = availableSignals.reduce((total, [key]) => total + weights[key], 0)
    if(!weightTotal){
        return null
    }

    const score = availableSignals.reduce(
        (total, [key, value]) => total + value * weights[key],
        0
    ) / weightTotal

    return {
        score,
        signals: {
            image: roundSignal(signals.image),
            title: roundSignal(signals.title),
            description: roundSignal(signals.description),
            location: roundSignal(signals.location),
            distance_km: distanceKm === null ? null : Number(distanceKm.toFixed(1)),
        },
    }
}

const toReportSummary = (report) => ({
    uuid: report.uuid,
    report_title: report.report_title,
    report_description: report.report_description,
    items_image: report.items_image,
    location: report.location,
    latitude: report.latitude,
    longitude: report.longitude,
    category: report.category,
    status: report.status,
    items_time: report.items_time,
    reporter_name: report.reporter_name,
})

// Rank LOST and FOUND reports with the same category
const calculateMatches = async () => {
    const reports = await getAdminReportsService()
    const lostReports = reports.filter((report) => report.status === 'lost')
    const foundReports = reports.filter((report) => report.status === 'found')
    const categoriesWithPairs = new Set(
        lostReports
            .filter((lost) => foundReports.some((found) => found.category === lost.category))
            .map((report) => report.category)
    )
    if(!categoriesWithPairs.size){
        return []
    }

    const candidateReports = reports.filter((report) => categoriesWithPairs.has(report.category))
    const vectorsByReport = new Map()
    await addTextEmbeddings(candidateReports, vectorsByReport)
    await addImageEmbeddings(candidateReports, vectorsByReport)

    const matchesByLostReport = []
    for (const lost of lostReports) {
        let reportMatches = foundReports
            .filter((found) => found.category === lost.category)
            .map((found) => {
                const match = scorePair(lost, found, vectorsByReport)
                return match ? { lost, found, ...match } : null
            })
            .filter((match) => match && match.score >= MIN_MATCH_SCORE)
            .sort((left, right) => right.score - left.score)
            .slice(0, MATCHES_PER_LOST_REPORT)

        matchesByLostReport.push(...reportMatches)
    }

    return matchesByLostReport
        .sort((left, right) => right.score - left.score)
        .slice(0, MAX_MATCHES)
        .map((match) => ({
            score: roundSignal(match.score),
            signals: match.signals,
            lost: toReportSummary(match.lost),
            found: toReportSummary(match.found),
        }))
}

// getAdminMatchesService (call active match)
const getAdminMatchesService = () => {
    if(!activeMatchRequest){
        activeMatchRequest = calculateMatches().finally(() => {
            activeMatchRequest = null
        })
    }
    return activeMatchRequest
}

export { 
    getAdminMatchesService 
}
