require('dotenv').config()

const prisma = require('../config/prisma')

const emailArg = process.argv[2]
const normalizedEmail = String(emailArg || '').trim().toLowerCase()

if (!normalizedEmail) {
    console.error('Usage: npm run make-admin -- <email>')
    process.exit(1)
}

const run = async () => {
    const user = await prisma.user.findFirst({
        where: { email: normalizedEmail },
        select: { id: true, email: true, role: true }
    })

    if (!user) {
        console.error(`User not found: ${normalizedEmail}`)
        process.exitCode = 1
        return
    }

    if (user.role === 'admin') {
        console.log(`User is already admin: ${user.email}`)
        return
    }

    const updated = await prisma.user.update({
        where: { id: user.id },
        data: { role: 'admin' },
        select: { id: true, email: true, role: true }
    })

    console.log('Updated user role successfully')
    console.log(updated)
}

run()
    .catch((err) => {
        console.error('Failed to promote user to admin')
        console.error(err)
        process.exitCode = 1
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
