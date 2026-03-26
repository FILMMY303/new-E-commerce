const prisma = require("../config/prisma")

exports.changeOrderStatus = async (req, res) => {
    try {
        const { orderId, orderStatus } = req.body
        const normalizedOrderId = String(orderId || '').trim()
        if (!normalizedOrderId) {
            return res.status(400).json({ message: "Invalid orderId" })
        }
        // console.log(orderId, orderStatus)
        const orderUpdate = await prisma.order.update({
            where: { id: normalizedOrderId },
            data: { orderStatus: orderStatus }
        })

        res.json(orderUpdate)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}

exports.changePaymentStatus = async (req, res) => {
    try {
        const { orderId, paymentStatus } = req.body

        if (!orderId || !paymentStatus) {
            return res.status(400).json({ message: "orderId and paymentStatus are required" })
        }

        const parsedOrderId = String(orderId || '').trim()
        if (!parsedOrderId) {
            return res.status(400).json({ message: "Invalid orderId" })
        }

        const normalizedPaymentStatus = String(paymentStatus).trim().toLowerCase()
        const canonicalPaymentStatus = normalizedPaymentStatus === "fail" ? "failed" : normalizedPaymentStatus

        const allowedPaymentStatuses = ["pending_review", "succeeded", "failed"]
        if (!allowedPaymentStatuses.includes(canonicalPaymentStatus)) {
            return res.status(400).json({ message: "Invalid payment status" })
        }

        const orderUpdate = await prisma.order.update({
            where: { id: parsedOrderId },
            data: { status: canonicalPaymentStatus }
        })

        res.json(orderUpdate)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}

exports.getOrderAdmin = async (req, res) => {
    try {
        const orders = await prisma.order.findMany({
            include: {
                products: {
                    include: {
                        product: true
                    }
                },
                orderedBy: {
                    select: {
                        id: true,
                        email: true,
                        address: true,
                    }
                }
            }
        })

        const parseProof = (proofFile) => {
            if (!proofFile) return null
            try {
                return JSON.parse(proofFile)
            } catch (err) {
                return null
            }
        }

        const normalizedOrders = orders.map((order) => ({
            ...order,
            proofFile: parseProof(order.proofFile)
        }))

        res.json(normalizedOrders)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}