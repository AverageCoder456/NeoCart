import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

// Define the root storage file
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Interface structures
export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'customer';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  userId: string;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  imageUrl: string;
  stock: number;
  rating: number;
  reviews: Review[];
  isDealOfTheDay: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  discountAmount: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  createdAt: string;
  updatedAt: string;
}

export interface Wishlist {
  userId: string;
  productIds: string[];
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'order' | 'deal' | 'admin';
  read: boolean;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  products: Product[];
  orders: Order[];
  wishlists: Wishlist[];
  notifications: Notification[];
}

// Ensure the data directory and db.json file exist with seeded data
function initDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const salt = bcrypt.genSaltSync(10);
    const adminPasswordHash = bcrypt.hashSync('adminpassword', salt);
    const userPasswordHash = bcrypt.hashSync('userpassword', salt);

    const initialData: DatabaseSchema = {
      users: [
        {
          id: 'u1',
          username: 'NeoAdmin',
          email: 'admin@neocart.com',
          passwordHash: adminPasswordHash,
          role: 'admin',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'u2',
          username: 'AliceCyber',
          email: 'user@neocart.com',
          passwordHash: userPasswordHash,
          role: 'customer',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      ],
      products: [
        // Electronics
        {
          id: 'p1',
          name: 'AeroBuds Pro',
          description: 'Next-gen wireless earbuds with ultra-frequency audio, hybrid active noise cancellation, and a glowing neon battery gauge charging case.',
          price: 149.99,
          discountPrice: 129.99,
          category: 'Electronics',
          imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80',
          stock: 45,
          rating: 4.8,
          reviews: [
            { userId: 'u2', username: 'AliceCyber', rating: 5, comment: 'Incredible sound! The ambient glow mode is sweet.', createdAt: new Date().toISOString() }
          ],
          isDealOfTheDay: true,
          createdAt: new Date(Date.now() - 10000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p2',
          name: 'Quantum Watch v2',
          description: 'Holographic display smart watch with biomechanical tracking, spatial time dilation interface, and water-resistance up to 50m.',
          price: 299.99,
          category: 'Electronics',
          imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
          stock: 20,
          rating: 4.5,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 20000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p3',
          name: 'HoloLens Lite AR',
          description: 'Lightweight augmented reality spectacles featuring real-time translation overlays, modular spatial computing, and a 6-hour power cell.',
          price: 599.99,
          discountPrice: 549.99,
          category: 'Electronics',
          imageUrl: 'https://images.unsplash.com/photo-1573148195900-7845dcb9b127?w=600&auto=format&fit=crop&q=80',
          stock: 12,
          rating: 4.2,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 30000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        // Gaming
        {
          id: 'p4',
          name: 'Orion RGB Keyboard',
          description: 'Mechanical gaming keyboard with crystalline transparent hot-swappable switches, cyber-pattern laser keycaps, and customizable neon underglow.',
          price: 129.99,
          category: 'Gaming',
          imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
          stock: 35,
          rating: 4.9,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 40000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p5',
          name: 'Apex Pro Wireless Mouse',
          description: 'Ultra-lightweight gaming mouse featuring a zero-lag wireless optical sensor, customizable side panels, and interactive RGB battery ring.',
          price: 89.99,
          category: 'Gaming',
          imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
          stock: 60,
          rating: 4.7,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 50000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p6',
          name: 'Titan Haptic Gaming Chair',
          description: 'Premium gaming throne engineered with deep ergonomic lumbar support, integrated chest vibrators for game-haptic simulation, and side LEDs.',
          price: 399.99,
          category: 'Gaming',
          imageUrl: 'https://images.unsplash.com/photo-1598550476439-6847785fce6e?w=600&auto=format&fit=crop&q=80',
          stock: 5,
          rating: 4.6,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 60000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        // Fashion
        {
          id: 'p7',
          name: 'Cyber-Windbreaker Neon',
          description: 'Futuristic waterproof tactical windbreaker layered with smart fiber optic threads that glow in dark environments, and 8 utility storage pockets.',
          price: 89.99,
          category: 'Fashion',
          imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80',
          stock: 25,
          rating: 4.4,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 70000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p8',
          name: 'AeroStride LED Sneakers',
          description: 'Futuristic self-lacing high-tops equipped with pressure-sensitive color-changing neon LEDs and aerodynamic shock-absorbing foam soles.',
          price: 199.99,
          discountPrice: 179.99,
          category: 'Fashion',
          imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
          stock: 18,
          rating: 4.8,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 80000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p9',
          name: 'Stealth Shield Techwear Pack',
          description: 'Waterproof anti-theft shell backpack incorporating a solar panel charging strip, magnetic strap buckles, and TSA biometric lock.',
          price: 110.00,
          category: 'Fashion',
          imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
          stock: 50,
          rating: 4.3,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 90000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        // Home & Living
        {
          id: 'p10',
          name: 'Orb Levitating LED Lamp',
          description: 'Fascinating magnetic floating globe light that hovers in mid-air, offering dimmable warm/cool futuristic lighting with touch controls.',
          price: 79.99,
          category: 'Home',
          imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
          stock: 15,
          rating: 4.6,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 100000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p11',
          name: 'AromaCloud Smart Mist',
          description: 'Holographic ultrasonic aroma diffuser with sound-wave light patterns, Bluetooth automation, and a 500ml high-capacity fluid tank.',
          price: 45.99,
          category: 'Home',
          imageUrl: 'https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600&auto=format&fit=crop&q=80',
          stock: 30,
          rating: 4.1,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 110000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p12',
          name: 'Nova Hydro-Garden System',
          description: 'Automated indoor kitchen garden using smart UV glow strips, automated water pumps, and liquid soil sensors to harvest fresh basil & lettuce.',
          price: 149.99,
          discountPrice: 119.99,
          category: 'Home',
          imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&auto=format&fit=crop&q=80',
          stock: 8,
          rating: 4.7,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 120000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        // Books
        {
          id: 'p13',
          name: 'Designing the Cybernetic Age',
          description: 'An insightful masterpiece exploring the philosophical impacts of human-cyborg interfaces, AI cognitive evolution, and cyber-cities.',
          price: 24.99,
          category: 'Books',
          imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&auto=format&fit=crop&q=80',
          stock: 40,
          rating: 4.9,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 130000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p14',
          name: 'Algorithms of Tomorrow',
          description: 'A mathematical textbook breaking down quantum algorithms, neural-link interfaces, and deep predictive AI simulations.',
          price: 34.99,
          category: 'Books',
          imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
          stock: 25,
          rating: 4.5,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 140000000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p15',
          name: 'Neo-Seoul Chronicles',
          description: 'An engaging thriller novel that follows a rogue netrunner diving into the deepest networks of the megacorps in high-tech Korea.',
          price: 18.99,
          category: 'Books',
          imageUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80',
          stock: 32,
          rating: 4.4,
          reviews: [],
          isDealOfTheDay: false,
          createdAt: new Date(Date.now() - 150000000).toISOString(),
          updatedAt: new Date().toISOString(),
        }
      ],
      orders: [],
      wishlists: [],
      notifications: []
    };

    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Read database contents
export function readDb(): DatabaseSchema {
  initDb();
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw);
}

// Write database contents
export function writeDb(data: DatabaseSchema) {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// --- USER OPERATIONS ---
export function getUserByEmail(email: string): User | undefined {
  const db = readDb();
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(id: string): User | undefined {
  const db = readDb();
  return db.users.find(u => u.id === id);
}

export function createUser(username: string, email: string, passwordPlain: string, role: 'admin' | 'customer' = 'customer'): User {
  const db = readDb();
  
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('Email already registered');
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(passwordPlain, salt);

  const newUser: User = {
    id: 'u' + (db.users.length + 1) + Math.random().toString(36).substr(2, 4),
    username,
    email,
    passwordHash,
    role,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);
  return newUser;
}

export function getUsers(): User[] {
  const db = readDb();
  return db.users;
}

export function toggleUserStatus(userId: string): User {
  const db = readDb();
  const index = db.users.findIndex(u => u.id === userId);
  if (index === -1) throw new Error('User not found');
  
  db.users[index].isActive = !db.users[index].isActive;
  db.users[index].updatedAt = new Date().toISOString();
  
  writeDb(db);
  return db.users[index];
}

// --- PRODUCT OPERATIONS ---
export function getProducts(options: {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  page?: number;
  limit?: number;
}) {
  const db = readDb();
  let list = [...db.products];

  // Filters
  if (options.search) {
    const q = options.search.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  if (options.category && options.category !== 'All') {
    list = list.filter(p => p.category.toLowerCase() === options.category?.toLowerCase());
  }

  if (options.minPrice !== undefined) {
    list = list.filter(p => (p.discountPrice || p.price) >= (options.minPrice ?? 0));
  }

  if (options.maxPrice !== undefined) {
    list = list.filter(p => (p.discountPrice || p.price) <= (options.maxPrice ?? Infinity));
  }

  // Sorting
  if (options.sortBy) {
    switch (options.sortBy) {
      case 'newest':
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'price-asc':
        list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case 'price-desc':
        list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        // default sorting (by creation date)
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }
  }

  // Pagination
  const page = options.page || 1;
  const limit = options.limit || 8;
  const startIndex = (page - 1) * limit;
  const paginated = list.slice(startIndex, startIndex + limit);

  return {
    products: paginated,
    total: list.length,
    pages: Math.ceil(list.length / limit),
    page,
    limit
  };
}

export function getProductById(id: string): Product | undefined {
  const db = readDb();
  return db.products.find(p => p.id === id);
}

export function createProduct(data: Omit<Product, 'id' | 'reviews' | 'createdAt' | 'updatedAt' | 'rating'>): Product {
  const db = readDb();
  const newProduct: Product = {
    ...data,
    id: 'p' + (db.products.length + 1) + Math.random().toString(36).substr(2, 4),
    rating: 5.0,
    reviews: [],
    isDealOfTheDay: data.isDealOfTheDay || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.products.push(newProduct);
  writeDb(db);
  return newProduct;
}

export function updateProduct(id: string, data: Partial<Omit<Product, 'id' | 'reviews' | 'createdAt' | 'updatedAt'>>): Product {
  const db = readDb();
  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) throw new Error('Product not found');

  db.products[index] = {
    ...db.products[index],
    ...data,
    updatedAt: new Date().toISOString()
  } as Product;

  writeDb(db);
  return db.products[index];
}

export function deleteProduct(id: string): boolean {
  const db = readDb();
  const initialLen = db.products.length;
  db.products = db.products.filter(p => p.id !== id);
  writeDb(db);
  return db.products.length < initialLen;
}

export function addReview(productId: string, userId: string, username: string, rating: number, comment: string): Product {
  const db = readDb();
  const index = db.products.findIndex(p => p.id === productId);
  if (index === -1) throw new Error('Product not found');

  const newReview: Review = {
    userId,
    username,
    rating,
    comment,
    createdAt: new Date().toISOString(),
  };

  db.products[index].reviews.push(newReview);
  
  // Recalculate average rating
  const totalRating = db.products[index].reviews.reduce((sum, r) => sum + r.rating, 0);
  db.products[index].rating = parseFloat((totalRating / db.products[index].reviews.length).toFixed(1));
  db.products[index].updatedAt = new Date().toISOString();

  writeDb(db);
  return db.products[index];
}

// --- ORDER OPERATIONS ---
export function getOrders(): Order[] {
  const db = readDb();
  return db.orders;
}

export function getOrdersByUser(userId: string): Order[] {
  const db = readDb();
  return db.orders.filter(o => o.userId === userId);
}

export function createOrder(
  userId: string,
  items: { id: string; quantity: number }[],
  shippingAddress: Order['shippingAddress'],
  paymentMethod: string,
  couponCode?: string
): Order {
  const db = readDb();
  
  // Verify inventory and assemble full order details
  const orderItems: OrderItem[] = [];
  let totalAmount = 0;

  for (const item of items) {
    const prodIndex = db.products.findIndex(p => p.id === item.id);
    if (prodIndex === -1) throw new Error(`Product ${item.id} not found`);
    
    const prod = db.products[prodIndex];
    if (prod.stock < item.quantity) {
      throw new Error(`Insufficient stock for ${prod.name}. Available: ${prod.stock}`);
    }

    // Deduct inventory stock
    db.products[prodIndex].stock -= item.quantity;
    db.products[prodIndex].updatedAt = new Date().toISOString();

    const price = prod.discountPrice || prod.price;
    orderItems.push({
      id: prod.id,
      name: prod.name,
      price,
      quantity: item.quantity,
      imageUrl: prod.imageUrl
    });

    totalAmount += price * item.quantity;
  }

  // Calculate simulated coupon discounts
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

  const newOrder: Order = {
    id: 'ord_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    userId,
    items: orderItems,
    totalAmount: finalAmount,
    discountAmount,
    status: 'Pending',
    shippingAddress,
    paymentMethod,
    paymentStatus: 'Paid', // Simulation automatically completes payment
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.orders.push(newOrder);

  // Trigger UI order notification
  const notification: Notification = {
    id: 'n_' + Math.random().toString(36).substr(2, 9),
    userId,
    message: `Order ${newOrder.id} has been placed successfully! Status: Pending.`,
    type: 'order',
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(notification);

  writeDb(db);
  return newOrder;
}

export function updateOrderStatus(orderId: string, status: Order['status']): Order {
  const db = readDb();
  const index = db.orders.findIndex(o => o.id === orderId);
  if (index === -1) throw new Error('Order not found');

  db.orders[index].status = status;
  db.orders[index].updatedAt = new Date().toISOString();

  // Notify user
  const notification: Notification = {
    id: 'n_' + Math.random().toString(36).substr(2, 9),
    userId: db.orders[index].userId,
    message: `Your order ${orderId} status has been updated to ${status}.`,
    type: 'order',
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(notification);

  writeDb(db);
  return db.orders[index];
}

// --- WISHLIST OPERATIONS ---
export function getWishlist(userId: string): string[] {
  const db = readDb();
  const record = db.wishlists.find(w => w.userId === userId);
  return record ? record.productIds : [];
}

export function toggleWishlist(userId: string, productId: string): string[] {
  const db = readDb();
  let index = db.wishlists.findIndex(w => w.userId === userId);
  
  if (index === -1) {
    db.wishlists.push({ userId, productIds: [productId] });
    writeDb(db);
    return [productId];
  }

  const pIndex = db.wishlists[index].productIds.indexOf(productId);
  if (pIndex === -1) {
    db.wishlists[index].productIds.push(productId);
  } else {
    db.wishlists[index].productIds.splice(pIndex, 1);
  }

  writeDb(db);
  return db.wishlists[index].productIds;
}

// --- NOTIFICATION OPERATIONS ---
export function getNotifications(userId: string): Notification[] {
  const db = readDb();
  return db.notifications
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function markNotificationRead(id: string): boolean {
  const db = readDb();
  const index = db.notifications.findIndex(n => n.id === id);
  if (index === -1) return false;
  
  db.notifications[index].read = true;
  writeDb(db);
  return true;
}

// --- ANALYTICS DASHBOARD ---
export function getAnalytics() {
  const db = readDb();
  
  const totalSales = db.orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalUsers = db.users.length;
  const totalProductsCount = db.products.length;
  const totalOrdersCount = db.orders.length;

  // Calculate items sold
  const soldMap: { [prodId: string]: { name: string; qty: number; sales: number } } = {};
  db.orders.forEach(o => {
    o.items.forEach(i => {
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

  // Category sales breakdown
  const categorySalesMap: { [cat: string]: number } = {};
  db.products.forEach(p => {
    categorySalesMap[p.category] = 0;
  });
  
  db.orders.forEach(o => {
    o.items.forEach(i => {
      const prod = db.products.find(p => p.id === i.id);
      const cat = prod ? prod.category : 'Other';
      categorySalesMap[cat] = (categorySalesMap[cat] || 0) + (i.price * i.quantity);
    });
  });

  const categorySales = Object.keys(categorySalesMap).map(name => ({
    name,
    value: parseFloat(categorySalesMap[name].toFixed(2))
  }));

  // Find low stock products
  const lowStockProducts = db.products.filter(p => p.stock < 10);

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

// --- SMART RECOMMENDATION SYSTEM ---
export function getRecommendations(userId: string, recentlyViewedIds: string[] = []): Product[] {
  const db = readDb();
  
  // 1. Compile User Preferences
  const userOrders = db.orders.filter(o => o.userId === userId);
  const userWishlist = getWishlist(userId);

  const categoryScores: { [cat: string]: number } = {};

  // Score based on previous purchases (high weight)
  userOrders.forEach(o => {
    o.items.forEach(i => {
      const prod = db.products.find(p => p.id === i.id);
      if (prod) {
        categoryScores[prod.category] = (categoryScores[prod.category] || 0) + (i.quantity * 3);
      }
    });
  });

  // Score based on wishlist additions (medium weight)
  userWishlist.forEach(pid => {
    const prod = db.products.find(p => p.id === pid);
    if (prod) {
      categoryScores[prod.category] = (categoryScores[prod.category] || 0) + 2;
    }
  });

  // Score based on recently viewed products (medium weight)
  recentlyViewedIds.forEach(pid => {
    const prod = db.products.find(p => p.id === pid);
    if (prod) {
      categoryScores[prod.category] = (categoryScores[prod.category] || 0) + 1.5;
    }
  });

  // Sort preferred categories
  const sortedCategories = Object.keys(categoryScores).sort((a, b) => categoryScores[b] - categoryScores[a]);

  // Exclude products user has already purchased to present fresh recommendations
  const purchasedProductIds = new Set<string>();
  userOrders.forEach(o => o.items.forEach(i => purchasedProductIds.add(i.id)));

  let recommendations: Product[] = [];

  // Filter candidates
  const candidates = db.products.filter(p => p.stock > 0 && !purchasedProductIds.has(p.id));

  if (sortedCategories.length > 0) {
    // Recommendation Strategy A: Recommended from favorite categories
    const primaryCategory = sortedCategories[0];
    const categoryMatches = candidates.filter(p => p.category === primaryCategory);
    recommendations.push(...categoryMatches);
  }

  // Recommendation Strategy B: High Rating products
  const highlyRated = candidates
    .filter(p => p.rating >= 4.5 && !recommendations.some(r => r.id === p.id))
    .sort((a, b) => b.rating - a.rating);
  
  recommendations.push(...highlyRated);

  // Recommendation Strategy C: Fallback to other items (or latest products)
  const defaultItems = candidates
    .filter(p => !recommendations.some(r => r.id === p.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
  recommendations.push(...defaultItems);

  // Return top 4 recommendation results
  return recommendations.slice(0, 4);
}

// --- DEAL OF THE DAY DYNAMIC ENGINE ---
export function getDealOfTheDay(): Product | undefined {
  const db = readDb();
  
  // Find current deal
  let deal = db.products.find(p => p.isDealOfTheDay);

  if (!deal && db.products.length > 0) {
    // If no deal is set, pick a random product, set discount and mark it
    const index = Math.floor(Math.random() * db.products.length);
    const selected = db.products[index];
    
    // Apply a standard 20% discount if not already discounted
    const price = selected.price;
    const discountPrice = parseFloat((price * 0.8).toFixed(2));
    
    selected.isDealOfTheDay = true;
    selected.discountPrice = discountPrice;
    selected.updatedAt = new Date().toISOString();
    
    writeDb(db);
    deal = selected;
  }

  return deal;
}
