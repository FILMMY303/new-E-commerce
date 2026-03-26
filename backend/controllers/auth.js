const prisma = require('../config/prisma')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

const normalizeEmail = (email = '') => email.trim().toLowerCase()

const profileSelect = {
    id: true,
    email: true,
    name: true,
    picture: true,
    role: true,
    address: true,
    enabled: true
}


exports.register = async (req, res) => {
    try {
        //code
        const { email, password, name } = req.body
        const normalizedEmail = normalizeEmail(email)

        // Step 1 Validate body
        if (!normalizedEmail) {
            return res.status(400).json({ message: 'Email is required!!!' })
        }
        if (!password) {
            return res.status(400).json({ message: "Password is required!!!" })
        }
        if (String(password).length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters' })
        }

        // Step 2 Check Email in DB already ?
        const user = await prisma.user.findFirst({
            where: {
                email: normalizedEmail
            }
        })
        if (user) {
            return res.status(400).json({ message: "Email already exits!!" })
        }
        // Step 3 HashPassword
        const hashPassword = await bcrypt.hash(password, 10)

        // Step 4 Register
        await prisma.user.create({
            data: {
                email: normalizedEmail,
                password: hashPassword,
                name: name ? String(name).trim() : null
            }
        })


        res.send('Register Success')
    } catch (err) {
        // err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
}

exports.login = async (req, res) => {
    try {
        //code
        const { email, password } = req.body
        const normalizedEmail = normalizeEmail(email)

        if (!normalizedEmail || !password) {
            return res.status(400).json({ message: 'Email and password are required' })
        }

        // Step 1 Check Email
        const user = await prisma.user.findFirst({
            where: {
                email: normalizedEmail
            }
        })
        if (!user || !user.enabled) {
            return res.status(400).json({ message: 'User Not found or not Enabled' })
        }
        // Step 2 Check password
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(400).json({ message: 'Password Invalid!!!' })
        }
        // Step 3 Create Payload
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role
        }
        // Step 4 Generate Token
        jwt.sign(payload, process.env.SECRET, { expiresIn: '1d' }, (err, token) => {
            if (err) {
                return res.status(500).json({ message: "Server Error" })
            }
            res.json({ payload, token })

        })
    } catch (err) {
        // err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
}
exports.currentUser = async (req, res) => {
    try {
        //code
        const user = await prisma.user.findFirst({
            where: { email: req.user.email },
            select: profileSelect
        })
        res.json({ user })
    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: 'Server Error' })
    }
}

exports.getProfile = async (req, res) => {
    try {
        const user = await prisma.user.findFirst({
            where: { id: req.user.id },
            select: profileSelect
        })

        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }

        res.json({ user })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error' })
    }
}

exports.updateProfile = async (req, res) => {
    try {
        const { name, picture, address } = req.body
        const data = {}

        if (typeof name === 'string') {
            data.name = name.trim() || null
        }
        if (typeof picture === 'string') {
            data.picture = picture.trim() || null
        }
        if (typeof address === 'string') {
            data.address = address.trim() || null
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ message: 'No profile field to update' })
        }

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data,
            select: profileSelect
        })

        res.json({ message: 'Profile updated', user })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error' })
    }
}

exports.forgotPassword = async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email)

        if (!email) {
            return res.status(400).json({ message: 'Email is required' })
        }

        const genericMessage = {
            message: 'If this email exists, a reset token has been created.'
        }

        const user = await prisma.user.findFirst({
            where: { email }
        })

        if (!user) {
            return res.json(genericMessage)
        }

        await prisma.passwordResetToken.updateMany({
            where: {
                userId: user.id,
                usedAt: null
            },
            data: {
                usedAt: new Date()
            }
        })

        const rawToken = crypto.randomBytes(32).toString('hex')
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

        await prisma.passwordResetToken.create({
            data: {
                tokenHash,
                expiresAt,
                userId: user.id
            }
        })

        // Demo mode: return token directly because this project does not send emails.
        res.json({
            ...genericMessage,
            resetToken: rawToken,
            expiresInMinutes: 15
        })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error' })
    }
}

exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body

        if (!token || !newPassword) {
            return res.status(400).json({ message: 'Token and new password are required' })
        }

        if (String(newPassword).length < 8) {
            return res.status(400).json({ message: 'New password must be at least 8 characters' })
        }

        const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
        const resetToken = await prisma.passwordResetToken.findFirst({
            where: { tokenHash }
        })

        if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
            return res.status(400).json({ message: 'Reset token is invalid or expired' })
        }

        const hashPassword = await bcrypt.hash(newPassword, 10)

        await prisma.$transaction([
            prisma.user.update({
                where: { id: resetToken.userId },
                data: { password: hashPassword }
            }),
            prisma.passwordResetToken.update({
                where: { id: resetToken.id },
                data: { usedAt: new Date() }
            }),
            prisma.passwordResetToken.updateMany({
                where: {
                    userId: resetToken.userId,
                    usedAt: null,
                    id: { not: resetToken.id }
                },
                data: { usedAt: new Date() }
            })
        ])

        res.json({ message: 'Password reset success' })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error' })
    }
}
