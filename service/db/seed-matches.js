import 'dotenv/config'
import bcrypt from 'bcrypt'
import { randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { v5 as uuidv5 } from 'uuid'
import { pool } from './config.js'

const SEED_NAMESPACE = '3b241101-e2bb-4255-8caf-4136c566a962'

const seedImages = {
    backpack: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="24" fill="#e0f2fe"/>
      <path d="M53 54V43a27 27 0 0 1 54 0v11" fill="none" stroke="#1e3a8a" stroke-width="10"/>
      <rect x="36" y="48" width="88" height="94" rx="24" fill="#2563eb"/>
      <rect x="50" y="86" width="60" height="42" rx="12" fill="#60a5fa"/>
      <path d="M63 86v-8a17 17 0 0 1 34 0v8" fill="none" stroke="#bfdbfe" stroke-width="7"/>
      <circle cx="80" cy="107" r="4" fill="#1e3a8a"/>
    </svg>`,
    cat: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="24" fill="#fff7ed"/>
      <path d="m43 63-4-31 31 18m47 13 4-31-31 18" fill="#f97316" stroke="#c2410c" stroke-width="7" stroke-linejoin="round"/>
      <circle cx="80" cy="87" r="48" fill="#fb923c" stroke="#c2410c" stroke-width="6"/>
      <ellipse cx="63" cy="83" rx="5" ry="8" fill="#431407"/>
      <ellipse cx="97" cy="83" rx="5" ry="8" fill="#431407"/>
      <path d="m74 98 6 5 6-5m-6 5v8m0 0-10 5m10-5 10 5" fill="none" stroke="#7c2d12" stroke-width="4" stroke-linecap="round"/>
      <path d="M38 99 68 103m-30 8 29-3m55-9-30 4m30 8-29-3" stroke="#7c2d12" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    person: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="24" fill="#eff6ff"/>
      <path d="M39 151c3-34 18-51 41-51s38 17 41 51" fill="#2563eb"/>
      <path d="M57 62c0-22 10-35 23-35 17 0 25 14 25 36 0 24-11 38-25 38S57 86 57 62Z" fill="#d6a77a"/>
      <path d="M55 61c-3-31 12-45 30-45 20 0 29 18 23 43-7-3-14-11-18-20-8 12-20 19-35 22Z" fill="#334155"/>
      <circle cx="70" cy="66" r="3" fill="#1f2937"/>
      <circle cx="91" cy="66" r="3" fill="#1f2937"/>
      <path d="M73 82c5 4 10 4 15 0" fill="none" stroke="#7c2d12" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    phone: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="24" fill="#f0fdf4"/>
      <rect x="49" y="18" width="62" height="124" rx="13" fill="#1f2937"/>
      <rect x="55" y="31" width="50" height="96" rx="5" fill="#38bdf8"/>
      <path d="M60 101c12-23 23-24 39-2v23H60Z" fill="#0f766e" opacity=".8"/>
      <circle cx="80" cy="135" r="3" fill="#cbd5e1"/>
      <rect x="73" y="24" width="14" height="2.5" rx="1.25" fill="#cbd5e1"/>
    </svg>`,
}

const reports = [
    {
        key: 'lost-backpack',
        title: 'Ransel biru berisi laptop',
        description: 'Tas ransel biru tua berisi laptop dan buku catatan, ada gantungan kunci kuning.',
        location: 'Taman Balai Kota Bandung',
        latitude: -6.9218,
        longitude: 107.6071,
        status: 'lost',
        category: 'items',
        image: 'backpack',
        time: '2026-12-14T08:30:00+07:00',
    },
    {
        key: 'found-backpack',
        title: 'Menemukan tas ransel biru',
        description: 'Ditemukan ransel biru tua dengan laptop dan buku catatan di dekat bangku taman.',
        location: 'Jalan Merdeka, Bandung',
        latitude: -6.9175,
        longitude: 107.6098,
        status: 'found',
        category: 'items',
        image: 'backpack',
        time: '2026-12-14T10:15:00+07:00',
    },
    {
        key: 'lost-phone',
        title: 'Ponsel hitam dengan casing hijau',
        description: 'Ponsel layar sentuh warna hitam memakai casing hijau, tertinggal saat berkunjung.',
        location: 'Alun-alun Bandung',
        latitude: -6.9219,
        longitude: 107.6075,
        status: 'lost',
        category: 'items',
        image: 'phone',
        time: '2026-12-13T15:00:00+07:00',
    },
    {
        key: 'found-phone',
        title: 'Ponsel ditemukan di sekitar alun-alun',
        description: 'Sebuah ponsel hitam dengan pelindung hijau ditemukan dekat area tempat duduk.',
        location: 'Jalan Asia Afrika, Bandung',
        latitude: -6.9212,
        longitude: 107.6086,
        status: 'found',
        category: 'items',
        image: 'phone',
        time: '2026-12-13T16:20:00+07:00',
    },
    {
        key: 'lost-cat',
        title: 'Kucing oren bernama Oyen',
        description: 'Kucing oren belang dengan kalung merah, terakhir terlihat dekat taman.',
        location: 'Taman Lansia, Bandung',
        latitude: -6.9007,
        longitude: 107.6191,
        status: 'lost',
        category: 'animal',
        image: 'cat',
        time: '2026-12-12T07:45:00+07:00',
    },
    {
        key: 'found-cat',
        title: 'Menemukan kucing oren berkalung merah',
        description: 'Kucing oren belang memakai kalung merah ditemukan di dekat taman kota.',
        location: 'Jalan Cilaki, Bandung',
        latitude: -6.8994,
        longitude: 107.618,
        status: 'found',
        category: 'animal',
        image: 'cat',
        time: '2026-12-12T09:10:00+07:00',
    },
    {
        key: 'lost-person',
        title: 'Anggota keluarga belum kembali',
        description: 'Pria dewasa berambut pendek memakai kemeja biru dan celana gelap, terakhir terlihat dekat stasiun.',
        location: 'Stasiun Bandung',
        latitude: -6.9147,
        longitude: 107.602,
        status: 'lost',
        category: 'person',
        image: 'person',
        time: '2026-12-11T18:00:00+07:00',
    },
    {
        key: 'found-person',
        title: 'Pria dewasa mencari keluarga',
        description: 'Pria berambut pendek dengan kemeja biru dan celana gelap terlihat di dekat stasiun.',
        location: 'Jalan Kebon Kawung, Bandung',
        latitude: -6.9128,
        longitude: 107.6008,
        status: 'found',
        category: 'person',
        image: 'person',
        time: '2026-12-11T18:30:00+07:00',
    },
]

const seedMatches = async () => {
    const client = await pool.connect()
    let transactionStarted = false

    // Validate demo accounts and write sample reports
    try{
        const adminResult = await client.query(`
            SELECT uuid
            FROM users
            WHERE role = 'admin' AND is_active = TRUE
            ORDER BY created_at
            LIMIT 1
        `)
        const admin = adminResult.rows[0]
        if(!admin){
            throw new Error('Buat admin aktif terlebih dahulu dengan menjalankan node db/seed-admin.js')
        }

        const demoUsers = {
            lost: {
                uuid: uuidv5('findit-matching-demo-user:lost', SEED_NAMESPACE),
                username: 'matching_lost',
                email: 'matching.lost@example.test',
            },
            found: {
                uuid: uuidv5('findit-matching-demo-user:found', SEED_NAMESPACE),
                username: 'matching_found',
                email: 'matching.found@example.test',
            },
        }
        const demoUserUuids = Object.values(demoUsers).map((user) => user.uuid)
        const existingDemoAccounts = await client.query(`
            SELECT uuid, email, username
            FROM users
            WHERE email IN ($1, $2) OR username IN ($3, $4)
        `, [
            demoUsers.lost.email,
            demoUsers.found.email,
            demoUsers.lost.username,
            demoUsers.found.username,
        ])
        if(existingDemoAccounts.rows.some((user) => !demoUserUuids.includes(user.uuid))){
            throw new Error('Email atau username akun demo matching sudah digunakan akun lain')
        }
        if(existingDemoAccounts.rows.length === 1){
            throw new Error('Hanya satu akun demo matching ditemukan; periksa data demo sebelum menjalankan ulang seeder')
        }

        const generatedPassword = existingDemoAccounts.rows.length === 0
            ? randomBytes(18).toString('base64url')
            : null
        const demoPasswordHash = generatedPassword
            ? await bcrypt.hash(generatedPassword, 10)
            : null

        const uploadDir = path.resolve('uploads')
        await mkdir(uploadDir, { recursive: true })
        await Promise.all(
            Object.entries(seedImages).map(([name, svg]) =>
                writeFile(path.join(uploadDir, `matching-seed-${name}.svg`), svg)
            )
        )

        await client.query('BEGIN')
        transactionStarted = true
        for (const user of Object.values(demoUsers)) {
            const existingUser = existingDemoAccounts.rows.find((row) => row.uuid === user.uuid)
            if(existingUser){
                await client.query(`
                    UPDATE users
                    SET username = $1, email = $2, role = 'member', is_active = TRUE
                    WHERE uuid = $3
                `, [user.username, user.email, user.uuid])
            }
            else{
                await client.query(`
                    INSERT INTO users (uuid, username, email, password, role, is_active)
                    VALUES ($1, $2, $3, $4, 'member', TRUE)
                `, [user.uuid, user.username, user.email, demoPasswordHash])
            }
        }

        for (const report of reports) {
            await client.query(`
                INSERT INTO report_items (
                    uuid, report_title, report_description, items_image, location,
                    latitude, longitude, status, user_report, category, reward, items_time
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NULL, $11)
                ON CONFLICT (uuid) DO UPDATE SET
                    report_title = EXCLUDED.report_title,
                    report_description = EXCLUDED.report_description,
                    items_image = EXCLUDED.items_image,
                    location = EXCLUDED.location,
                    latitude = EXCLUDED.latitude,
                    longitude = EXCLUDED.longitude,
                    status = EXCLUDED.status,
                    user_report = EXCLUDED.user_report,
                    category = EXCLUDED.category,
                    reward = EXCLUDED.reward,
                    items_time = EXCLUDED.items_time
            `, [
                uuidv5(`findit-matching-demo:${report.key}`, SEED_NAMESPACE),
                report.title,
                report.description,
                `/uploads/matching-seed-${report.image}.svg`,
                report.location,
                report.latitude,
                report.longitude,
                report.status,
                demoUsers[report.status].uuid,
                report.category,
                report.time,
            ])
        }
        await client.query('COMMIT')
        transactionStarted = false

        console.log(`Seeded ${reports.length} matching reports.`)
        console.log(`Demo member accounts: ${demoUsers.lost.email}, ${demoUsers.found.email}`)
        if(generatedPassword){
            console.log(`Demo member password (save it now): ${generatedPassword}`)
        }
        else{
            console.log('Existing demo member passwords were left unchanged.')
        }
    }
    catch(err){
        if(transactionStarted){
            await client.query('ROLLBACK')
        }
        throw err
    }
    finally{
        client.release()
    }
}

seedMatches()
    .catch((err) => {
        console.error('Failed to seed matching reports:', err.message)
        process.exitCode = 1
    })
    .finally(() => pool.end())
