export const parseItemsTime = (value) => {
    // If no value return null
    if (value === undefined || value === null) {
        return null
    }

    // If empty string return null
    if (typeof value === "string" && value.trim() === "") {
        return null
    }

    // Valiidation time
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
            throw new Error("INVALID_ITEMS_TIME")
        }
        return value.toISOString()
    }

    // Validation if type string
    if (typeof value !== "string") {
        throw new Error("INVALID_ITEMS_TIME")
    }

    // Validation timezone
    const trimmed = value.trim()
    const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(trimmed)
    if (!hasTimezone) {
        throw new Error("INVALID_ITEMS_TIME")
    }

    // Validation after parse
    const parsed = new Date(trimmed)
    if (Number.isNaN(parsed.getTime())) {
        throw new Error("INVALID_ITEMS_TIME")
    }

    return parsed.toISOString()
}

export const parseCoordinates = (latitudeValue, longitudeValue) => {
    const parseCoordinate = (value, minimum, maximum) => {
        if (
            (typeof value !== "string" && typeof value !== "number") ||
            String(value).trim() === ""
        ) {
            throw new Error("INVALID_COORDINATES")
        }

        const coordinate = Number(value)
        if (!Number.isFinite(coordinate) || coordinate < minimum || coordinate > maximum) {
            throw new Error("INVALID_COORDINATES")
        }

        return coordinate
    }

    return {
        latitude: parseCoordinate(latitudeValue, -90, 90),
        longitude: parseCoordinate(longitudeValue, -180, 180)
    }
}