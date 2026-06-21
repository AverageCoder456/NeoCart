import mongoose from 'mongoose';
import * as mockDb from './dbMock';

const MONGODB_URI = process.env.MONGODB_URI;
let isConnected = false;
let useMongo = false;

// Initialize connection to MongoDB if URI is configured
async function connectToMongo() {
  if (isConnected) return true;
  if (!MONGODB_URI) {
    useMongo = false;
    return false;
  }

  try {
    // Set connection timeout to 3 seconds so fallback is quick
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    isConnected = true;
    useMongo = true;
    console.log('Successfully connected to MongoDB.');
    return true;
  } catch (err) {
    console.warn('MongoDB connection failed. Falling back to local file storage mock database.', err);
    useMongo = false;
    return false;
  }
}

// Mongoose Schemas (Only loaded if MongoDB is active)
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'customer'], default: 'customer' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const ReviewSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  username: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  category: { type: String, required: true },
  imageUrl: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
  rating: { type: Number, default: 5 },
  reviews: [ReviewSchema],
  isDealOfTheDay: { type: Boolean, default: false }
}, { timestamps: true });

const OrderItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  imageUrl: { type: String, required: true }
});

const OrderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: [OrderItemSchema],
  totalAmount: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['Pending', 'Processing', 'Shipped', 'Delivered'], default: 'Pending' },
  shippingAddress: {
    fullName: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
  },
  paymentMethod: { type: String, required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' }
}, { timestamps: true });

const WishlistSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  productIds: [{ type: String }]
}, { timestamps: true });

const NotificationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['order', 'deal', 'admin'], default: 'order' },
  read: { type: Boolean, default: false }
}, { timestamps: true });

// Models
const MongoUser = mongoose.models.User || mongoose.model('User', UserSchema);
const MongoProduct = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const MongoOrder = mongoose.models.Order || mongoose.model('Order', OrderSchema);
const MongoWishlist = mongoose.models.Wishlist || mongoose.model('Wishlist', WishlistSchema);
const MongoNotification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);

// --- UNIFIED API ROUTING LAYER ---

export async function getUserByEmail(email: string): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const user = await MongoUser.findOne({ email: new RegExp(`^${email}$`, 'i') });
    if (!user) return undefined;
    return {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
  return mockDb.getUserByEmail(email);
}

export async function getUserById(id: string): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    try {
      const user = await MongoUser.findById(id);
      if (!user) return undefined;
      return {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        passwordHash: user.passwordHash,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      };
    } catch {
      return undefined;
    }
  }
  return mockDb.getUserById(id);
}

export async function createUser(username: string, email: string, passwordPlain: string, role: 'admin' | 'customer' = 'customer'): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const existing = await MongoUser.findOne({ email: new RegExp(`^${email}$`, 'i') });
    if (existing) throw new Error('Email already registered');

    const bcrypt = require('bcryptjs');
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(passwordPlain, salt);

    const user = await MongoUser.create({
      username,
      email,
      passwordHash,
      role,
      isActive: true,
    });

    return {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
  return mockDb.createUser(username, email, passwordPlain, role);
}

export async function getUsers(): Promise<any[]> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const users = await MongoUser.find();
    return users.map(u => ({
      id: u._id.toString(),
      username: u.username,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    }));
  }
  return mockDb.getUsers();
}

export async function toggleUserStatus(userId: string): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const user = await MongoUser.findById(userId);
    if (!user) throw new Error('User not found');
    user.isActive = !user.isActive;
    await user.save();
    return {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
  return mockDb.toggleUserStatus(userId);
}

export async function getProducts(options: {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  page?: number;
  limit?: number;
}): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const query: any = {};
    
    if (options.search) {
      query.$or = [
        { name: { $regex: options.search, $options: 'i' } },
        { description: { $regex: options.search, $options: 'i' } }
      ];
    }
    
    if (options.category && options.category !== 'All') {
      query.category = { $regex: `^${options.category}$`, $options: 'i' };
    }

    if (options.minPrice !== undefined || options.maxPrice !== undefined) {
      query.price = {};
      if (options.minPrice !== undefined) query.price.$gte = options.minPrice;
      if (options.maxPrice !== undefined) query.price.$lte = options.maxPrice;
    }

    let sortQuery: any = { createdAt: -1 };
    if (options.sortBy) {
      switch (options.sortBy) {
        case 'newest':
          sortQuery = { createdAt: -1 };
          break;
        case 'price-asc':
          sortQuery = { price: 1 };
          break;
        case 'price-desc':
          sortQuery = { price: -1 };
          break;
        case 'rating':
          sortQuery = { rating: -1 };
          break;
      }
    }

    const page = options.page || 1;
    const limit = options.limit || 8;
    const skip = (page - 1) * limit;

    const products = await MongoProduct.find(query)
      .sort(sortQuery)
      .skip(skip)
      .limit(limit);

    const total = await MongoProduct.countDocuments(query);

    return {
      products: products.map(p => ({
        id: p._id.toString(),
        name: p.name,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        category: p.category,
        imageUrl: p.imageUrl,
        stock: p.stock,
        rating: p.rating,
        reviews: p.reviews,
        isDealOfTheDay: p.isDealOfTheDay,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      })),
      total,
      pages: Math.ceil(total / limit),
      page,
      limit
    };
  }
  return mockDb.getProducts(options);
}

export async function getProductById(id: string): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    try {
      const p = await MongoProduct.findById(id);
      if (!p) return undefined;
      return {
        id: p._id.toString(),
        name: p.name,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        category: p.category,
        imageUrl: p.imageUrl,
        stock: p.stock,
        rating: p.rating,
        reviews: p.reviews,
        isDealOfTheDay: p.isDealOfTheDay,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      };
    } catch {
      return undefined;
    }
  }
  return mockDb.getProductById(id);
}

export async function createProduct(data: any): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const p = await MongoProduct.create({
      ...data,
      rating: 5.0,
      reviews: [],
    });
    return {
      id: p._id.toString(),
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice,
      category: p.category,
      imageUrl: p.imageUrl,
      stock: p.stock,
      rating: p.rating,
      reviews: p.reviews,
      isDealOfTheDay: p.isDealOfTheDay,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }
  return mockDb.createProduct(data);
}

export async function updateProduct(id: string, data: any): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const p = await MongoProduct.findByIdAndUpdate(id, data, { new: true });
    if (!p) throw new Error('Product not found');
    return {
      id: p._id.toString(),
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice,
      category: p.category,
      imageUrl: p.imageUrl,
      stock: p.stock,
      rating: p.rating,
      reviews: p.reviews,
      isDealOfTheDay: p.isDealOfTheDay,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }
  return mockDb.updateProduct(id, data);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const res = await MongoProduct.deleteOne({ _id: id });
    return res.deletedCount > 0;
  }
  return mockDb.deleteProduct(id);
}

export async function addReview(productId: string, userId: string, username: string, rating: number, comment: string): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const p = await MongoProduct.findById(productId);
    if (!p) throw new Error('Product not found');
    
    p.reviews.push({ userId, username, rating, comment, createdAt: new Date() });
    
    // Average rating recalculation
    const total = p.reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
    p.rating = parseFloat((total / p.reviews.length).toFixed(1));
    await p.save();
    
    return {
      id: p._id.toString(),
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice,
      category: p.category,
      imageUrl: p.imageUrl,
      stock: p.stock,
      rating: p.rating,
      reviews: p.reviews,
      isDealOfTheDay: p.isDealOfTheDay,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }
  return mockDb.addReview(productId, userId, username, rating, comment);
}

export async function getOrders(): Promise<any[]> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const orders = await MongoOrder.find().sort({ createdAt: -1 });
    return orders.map(o => ({
      id: o._id.toString(),
      userId: o.userId,
      items: o.items,
      totalAmount: o.totalAmount,
      discountAmount: o.discountAmount,
      status: o.status,
      shippingAddress: o.shippingAddress,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    }));
  }
  return mockDb.getOrders();
}

export async function getOrdersByUser(userId: string): Promise<any[]> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const orders = await MongoOrder.find({ userId }).sort({ createdAt: -1 });
    return orders.map(o => ({
      id: o._id.toString(),
      userId: o.userId,
      items: o.items,
      totalAmount: o.totalAmount,
      discountAmount: o.discountAmount,
      status: o.status,
      shippingAddress: o.shippingAddress,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    }));
  }
  return mockDb.getOrdersByUser(userId);
}

export async function createOrder(
  userId: string,
  items: { id: string; quantity: number }[],
  shippingAddress: any,
  paymentMethod: string,
  couponCode?: string
): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const orderItems: any[] = [];
    let totalAmount = 0;

    for (const item of items) {
      const prod = await MongoProduct.findById(item.id);
      if (!prod) throw new Error(`Product ${item.id} not found`);
      if (prod.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${prod.name}. Available: ${prod.stock}`);
      }

      // Deduct inventory stock
      prod.stock -= item.quantity;
      await prod.save();

      const price = prod.discountPrice || prod.price;
      orderItems.push({
        id: prod._id.toString(),
        name: prod.name,
        price,
        quantity: item.quantity,
        imageUrl: prod.imageUrl
      });

      totalAmount += price * item.quantity;
    }

    let discountAmount = 0;
    if (couponCode) {
      const cleanCoupon = couponCode.trim().toUpperCase();
      if (cleanCoupon === 'NEOCART20') {
        discountAmount = parseFloat((totalAmount * 0.20).toFixed(2));
      } else if (cleanCoupon === 'WELCOME10') {
        discountAmount = parseFloat((totalAmount * 0.10).toFixed(2));
      }
    }

    const finalAmount = parseFloat((totalAmount - discountAmount).toFixed(2));

    const order = await MongoOrder.create({
      userId,
      items: orderItems,
      totalAmount: finalAmount,
      discountAmount,
      status: 'Pending',
      shippingAddress,
      paymentMethod,
      paymentStatus: 'Paid',
    });

    await MongoNotification.create({
      userId,
      message: `Order ${order._id.toString()} has been placed successfully! Status: Pending.`,
      type: 'order',
      read: false
    });

    return {
      id: order._id.toString(),
      userId: order.userId,
      items: order.items,
      totalAmount: order.totalAmount,
      discountAmount: order.discountAmount,
      status: order.status,
      shippingAddress: order.shippingAddress,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    };
  }
  return mockDb.createOrder(userId, items, shippingAddress, paymentMethod, couponCode);
}

export async function updateOrderStatus(orderId: string, status: string): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const o = await MongoOrder.findByIdAndUpdate(orderId, { status }, { new: true });
    if (!o) throw new Error('Order not found');

    await MongoNotification.create({
      userId: o.userId,
      message: `Your order ${orderId} status has been updated to ${status}.`,
      type: 'order',
      read: false
    });

    return {
      id: o._id.toString(),
      userId: o.userId,
      items: o.items,
      totalAmount: o.totalAmount,
      discountAmount: o.discountAmount,
      status: o.status,
      shippingAddress: o.shippingAddress,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
    };
  }
  return mockDb.updateOrderStatus(orderId, status as any);
}

export async function getWishlist(userId: string): Promise<string[]> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const w = await MongoWishlist.findOne({ userId });
    return w ? w.productIds : [];
  }
  return mockDb.getWishlist(userId);
}

export async function toggleWishlist(userId: string, productId: string): Promise<string[]> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    let w = await MongoWishlist.findOne({ userId });
    if (!w) {
      w = await MongoWishlist.create({ userId, productIds: [productId] });
      return w.productIds;
    }

    const idx = w.productIds.indexOf(productId);
    if (idx === -1) {
      w.productIds.push(productId);
    } else {
      w.productIds.splice(idx, 1);
    }
    await w.save();
    return w.productIds;
  }
  return mockDb.toggleWishlist(userId, productId);
}

export async function getNotifications(userId: string): Promise<any[]> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const notifications = await MongoNotification.find({ userId }).sort({ createdAt: -1 });
    return notifications.map(n => ({
      id: n._id.toString(),
      userId: n.userId,
      message: n.message,
      type: n.type,
      read: n.read,
      createdAt: n.createdAt.toISOString(),
    }));
  }
  return mockDb.getNotifications(userId);
}

export async function markNotificationRead(id: string): Promise<boolean> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const res = await MongoNotification.updateOne({ _id: id }, { read: true });
    return res.modifiedCount > 0;
  }
  return mockDb.markNotificationRead(id);
}

export async function getAnalytics(): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const orders = await MongoOrder.find();
    const users = await MongoUser.find();
    const products = await MongoProduct.find();

    const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalUsers = users.length;
    const totalProductsCount = products.length;
    const totalOrdersCount = orders.length;

    const soldMap: { [prodId: string]: { name: string; qty: number; sales: number } } = {};
    orders.forEach(o => {
      o.items.forEach((i: any) => {
        if (!soldMap[i.id]) {
          soldMap[i.id] = { name: i.name, qty: 0, sales: 0 };
        }
        soldMap[i.id].qty += i.quantity;
        soldMap[i.id].sales += i.price * i.quantity;
      });
    });

    const mostSoldProducts = Object.keys(soldMap)
      .map(id => ({ id, ...soldMap[id] }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    const categorySalesMap: { [cat: string]: number } = {};
    products.forEach((p: any) => {
      categorySalesMap[p.category] = 0;
    });

    orders.forEach(o => {
      o.items.forEach((i: any) => {
        const prod = products.find((p: any) => p._id.toString() === i.id);
        const cat = prod ? prod.category : 'Other';
        categorySalesMap[cat] = (categorySalesMap[cat] || 0) + (i.price * i.quantity);
      });
    });

    const categorySales = Object.keys(categorySalesMap).map(name => ({
      name,
      value: parseFloat(categorySalesMap[name].toFixed(2))
    }));

    const lowStockProducts = products.filter(p => p.stock < 10).map(p => ({
      id: p._id.toString(),
      name: p.name,
      stock: p.stock
    }));

    return {
      totalSales: parseFloat(totalSales.toFixed(2)),
      totalUsers,
      totalProductsCount,
      totalOrdersCount,
      mostSoldProducts,
      categorySales,
      lowStockProducts
    };
  }
  return mockDb.getAnalytics();
}

export async function getRecommendations(userId: string, recentlyViewedIds: string[] = []): Promise<any[]> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    const products = await MongoProduct.find({ stock: { $gt: 0 } });
    const orders = await MongoOrder.find({ userId });
    const wishlist = await getWishlist(userId);

    const categoryScores: { [cat: string]: number } = {};

    orders.forEach(o => {
      o.items.forEach((i: any) => {
        const prod = products.find((p: any) => p._id.toString() === i.id);
        if (prod) {
          categoryScores[prod.category] = (categoryScores[prod.category] || 0) + (i.quantity * 3);
        }
      });
    });

    wishlist.forEach(pid => {
      const prod = products.find((p: any) => p._id.toString() === pid);
      if (prod) {
        categoryScores[prod.category] = (categoryScores[prod.category] || 0) + 2;
      }
    });

    recentlyViewedIds.forEach(pid => {
      const prod = products.find((p: any) => p._id.toString() === pid);
      if (prod) {
        categoryScores[prod.category] = (categoryScores[prod.category] || 0) + 1.5;
      }
    });

    const sortedCategories = Object.keys(categoryScores).sort((a, b) => categoryScores[b] - categoryScores[a]);

    const purchasedProductIds = new Set<string>();
    orders.forEach((o: any) => o.items.forEach((i: any) => purchasedProductIds.add(i.id)));

    const recommendations: any[] = [];
    const candidates = products.filter((p: any) => !purchasedProductIds.has(p._id.toString()));

    if (sortedCategories.length > 0) {
      const primaryCategory = sortedCategories[0];
      const categoryMatches = candidates.filter((p: any) => p.category === primaryCategory);
      recommendations.push(...categoryMatches);
    }

    const highlyRated = candidates
      .filter((p: any) => p.rating >= 4.5 && !recommendations.some((r: any) => r._id.toString() === p._id.toString()))
      .sort((a, b) => b.rating - a.rating);
    recommendations.push(...highlyRated);

    const defaultItems = candidates
      .filter((p: any) => !recommendations.some((r: any) => r._id.toString() === p._id.toString()))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    recommendations.push(...defaultItems);

    return recommendations.slice(0, 4).map((p: any) => ({
      id: p._id.toString(),
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice,
      category: p.category,
      imageUrl: p.imageUrl,
      stock: p.stock,
      rating: p.rating,
      reviews: p.reviews,
      isDealOfTheDay: p.isDealOfTheDay,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));
  }
  return mockDb.getRecommendations(userId, recentlyViewedIds);
}

export async function getDealOfTheDay(): Promise<any> {
  const isMongo = await connectToMongo();
  if (isMongo && useMongo) {
    let deal = await MongoProduct.findOne({ isDealOfTheDay: true });
    if (!deal) {
      const count = await MongoProduct.countDocuments();
      if (count > 0) {
        const random = Math.floor(Math.random() * count);
        deal = await MongoProduct.findOne().skip(random);
        if (deal) {
          deal.isDealOfTheDay = true;
          deal.discountPrice = parseFloat((deal.price * 0.8).toFixed(2));
          await deal.save();
        }
      }
    }
    if (!deal) return undefined;
    return {
      id: deal._id.toString(),
      name: deal.name,
      description: deal.description,
      price: deal.price,
      discountPrice: deal.discountPrice,
      category: deal.category,
      imageUrl: deal.imageUrl,
      stock: deal.stock,
      rating: deal.rating,
      reviews: deal.reviews,
      isDealOfTheDay: deal.isDealOfTheDay,
      createdAt: deal.createdAt.toISOString(),
      updatedAt: deal.updatedAt.toISOString(),
    };
  }
  return mockDb.getDealOfTheDay();
}
