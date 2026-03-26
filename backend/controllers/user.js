const prisma = require("../config/prisma");
const { getCouponUsageForUser, normalizeCouponCode } = require('../utils/coupon');

exports.listUsers = async (req, res) => {
  try {
    //code
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        enabled: true,
        address: true,
      },
    });
    res.json(users);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.changeStatus = async (req, res) => {
  try {
    //code
    const { id, enabled } = req.body;
    console.log(id, enabled);
    const user = await prisma.user.update({
      where: { id: String(id) },
      data: { enabled: enabled },
    });

    res.send("Update Status Success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.changeRole = async (req, res) => {
  try {
    //code
    const { id, role } = req.body;

    const user = await prisma.user.update({
      where: { id: String(id) },
      data: { role: role },
    });

    res.send("Update Role Success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.userCart = async (req, res) => {
  try {
    //code
    const { cart } = req.body;
    console.log(cart);
    console.log(req.user.id);

    const user = await prisma.user.findFirst({
      where: { id: String(req.user.id) },
    });
    // console.log(user)

    // Check quantity
    for (const item of cart) {
      // console.log(item)
      const product = await prisma.product.findUnique({
        where: { id: String(item.id) },
        select: { quantity: true, title: true },
      });
      // console.log(item)
      // console.log(product)
      if (!product || item.count > product.quantity) {
        return res.status(400).json({
          ok: false,
          message: `ขออภัย. สินค้า ${product?.title || "product"} หมด`,
        });
      }
    }

    // Deleted old Cart item
    await prisma.productOnCart.deleteMany({
      where: {
        cart: {
          orderedById: user.id,
        },
      },
    });
    // Deeted old Cart
    await prisma.cart.deleteMany({
      where: { orderedById: user.id },
    });

    // เตรียมสินค้า
    let products = cart.map((item) => ({
      productId: String(item.id),
      count: item.count,
      price: item.price,
    }));

    // หาผลรวม
    let cartTotal = products.reduce(
      (sum, item) => sum + item.price * item.count,
      0
    );

    // New cart
    const newCart = await prisma.cart.create({
      data: {
        products: {
          create: products,
        },
        cartTotal: cartTotal,
        orderedById: user.id,
      },
    });
    console.log(newCart);
    res.send("Add Cart Ok");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.getUserCart = async (req, res) => {
  try {
    //code
    // req.user.id
    const cart = await prisma.cart.findFirst({
      where: {
        orderedById: String(req.user.id),
      },
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart) {
      return res.json({
        products: [],
        cartTotal: 0,
      });
    }

    console.log(cart);
    res.json({
      products: cart.products,
      cartTotal: cart.cartTotal,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.emptyCart = async (req, res) => {
  try {
    //code
    const cart = await prisma.cart.findFirst({
      where: { orderedById: String(req.user.id) },
    });
    if (!cart) {
      return res.status(400).json({ message: "No cart" });
    }
    await prisma.productOnCart.deleteMany({
      where: { cartId: cart.id },
    });
    const result = await prisma.cart.deleteMany({
      where: { orderedById: String(req.user.id) },
    });

    console.log(result);
    res.json({
      message: "Cart Empty Success",
      deletedCount: result.count,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.saveAddress = async (req, res) => {
  try {
    //code
    const { address } = req.body;
    console.log(address);
    const addresssUser = await prisma.user.update({
      where: {
        id: String(req.user.id),
      },
      data: {
        address: address,
      },
    });

    res.json({ ok: true, message: "Address update success" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.saveOrder = async (req, res) => {
  try {
    //code
    // Step 0 Check Stripe
    // console.log(req.body)
    // return res.send('hello Jukkru!!!')
    // stripePaymentId String
    // amount          Int
    // status          String
    // currentcy       String

    let paymentIntent;
    let proofFile = null;
    const couponCodeInput = req.body.couponCode;

    if (req.body.paymentIntent) {
      // Normal Stripe payment
      const { id, amount, status, currency } = req.body.paymentIntent;
      paymentIntent = { id, amount, status, currency };
      proofFile = req.body.proofFile;
    } else {
      // Simulation mode
      paymentIntent = {
        id: req.body.id || `sim_${Date.now()}`,
        amount: req.body.amount || 0,
        status: req.body.status || "succeeded",
        currency: req.body.currency || "thb"
      };
      proofFile = req.body.proofFile;
    }

    const { id, amount, status, currency } = paymentIntent;

    // Step 1 Get User Cart
    const userCart = await prisma.cart.findFirst({
      where: {
        orderedById: String(req.user.id),
      },
      include: { products: true },
    });

    // Check Cart empty
    if (!userCart || userCart.products.length === 0) {
      return res.status(400).json({ ok: false, message: "Cart is Empty" });
    }

    let couponUsage = null;
    let couponDiscount = 0;
    let finalTotal = Number(userCart.cartTotal);

    if (couponCodeInput) {
      couponUsage = await getCouponUsageForUser({
        userId: String(req.user.id),
        code: normalizeCouponCode(couponCodeInput),
        cartTotal: userCart.cartTotal,
      });

      couponDiscount = couponUsage.discount;
      finalTotal = couponUsage.finalTotal;
    }

    const amountTHB = id.startsWith('sim_')
      ? Math.round(finalTotal)
      : Number(amount) / 100;

    // Create a new Order
    const order = await prisma.order.create({
      data: {
        products: {
          create: userCart.products.map((item) => ({
            productId: item.productId,
            count: item.count,
            price: item.price,
          })),
        },
        orderedBy: {
          connect: { id: String(req.user.id) },
        },
        cartTotal: userCart.cartTotal,
        stripePaymentId: id,
        amount: Math.round(amountTHB),
        status: status,
        currentcy: currency,
        proofFile: proofFile ? JSON.stringify(proofFile) : null,
        couponCode: couponUsage ? couponUsage.normalizedCode : null,
        couponDiscount: couponDiscount,
        finalTotal: finalTotal,
      },
    });

    if (couponUsage) {
      await prisma.$transaction([
        prisma.userCoupon.update({
          where: { id: couponUsage.userCoupon.id },
          data: {
            usedAt: new Date(),
            orderId: order.id,
          },
        }),
        prisma.coupon.update({
          where: { id: couponUsage.coupon.id },
          data: {
            usedCount: { increment: 1 },
          },
        }),
      ]);
    }
    // stripePaymentId String
    // amount          Int
    // status          String
    // currentcy       String

    // Update Product
    const update = userCart.products.map((item) => ({
      where: { id: item.productId },
      data: {
        quantity: { decrement: item.count },
        sold: { increment: item.count },
      },
    }));
    console.log(update);

    await Promise.all(update.map((updated) => prisma.product.update(updated)));

    await prisma.cart.deleteMany({
      where: { orderedById: String(req.user.id) },
    });
    res.json({
      ok: true,
      order,
      couponDiscount,
      finalTotal,
    });
  } catch (err) {
    console.log(err);
    res.status(err.statusCode || 500).json({ message: err.message || "Server Error" });
  }
};
exports.getOrder = async (req, res) => {
  try {
    //code
    const orders = await prisma.order.findMany({
      where: { orderedById: String(req.user.id) },
      orderBy: { createdAt: "desc" },
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
    });

    const parseProof = (proofFile) => {
      if (!proofFile) return null;
      try {
        return JSON.parse(proofFile);
      } catch (err) {
        return null;
      }
    };

    const normalizedOrders = orders.map((order) => ({
      ...order,
      proofFile: parseProof(order.proofFile),
    }));

    res.json({ ok: true, orders: normalizedOrders, message: normalizedOrders.length ? undefined : "No orders" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
