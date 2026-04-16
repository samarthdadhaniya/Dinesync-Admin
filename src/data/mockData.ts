// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';
export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning';
export type RequestType = 'waiter' | 'bill' | 'complaint' | 'refill' | 'other';
export type RequestStatus = 'open' | 'inprogress' | 'resolved';
export type MenuAvailability = 'available' | 'unavailable';

export interface Restaurant {
    id: string;
    name: string;
    tagline: string;
    location: string;
    cuisine: string;
    emoji: string;
    rating: number;
    reviewCount: number;
    tableCount: number;
    isOpen: boolean;
}

export interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    emoji: string;
    rating: number;
    prepTime: string;
    calories: number;
    isPopular: boolean;
    availability: MenuAvailability;
    tag?: string;
}

export interface OrderItem {
    menuItemId: string;
    name: string;
    qty: number;
    price: number;
    emoji: string;
}

export interface Order {
    id: string;
    tableNo: number;
    tableId: string;
    items: OrderItem[];
    status: OrderStatus;
    total: number;
    placedAt: string;        // ISO timestamp
    updatedAt: string;
    customerNote?: string;
    serverName?: string;
}

export interface Table {
    id: string;
    tableNo: number;
    capacity: number;
    status: TableStatus;
    currentOrderId?: string;
    reservedFor?: string;     // guest name
    reservedAt?: string;      // ISO timestamp
    occupiedSince?: string;
}

export interface ServiceRequest {
    id: string;
    tableNo: number;
    tableId: string;
    type: RequestType;
    status: RequestStatus;
    message?: string;
    createdAt: string;
    resolvedAt?: string;
    assignedTo?: string;
}

export interface RevenuePoint {
    label: string;
    revenue: number;
    orders: number;
}

// ─── Restaurant ───────────────────────────────────────────────────────────────

export const RESTAURANT: Restaurant = {
    id: 'r1',
    name: 'DineSync HQ',
    tagline: 'Crafted with passion, served with care',
    location: 'Ahmedabad, Gujarat',
    cuisine: 'Multi-Cuisine',
    emoji: '🍽️',
    rating: 4.8,
    reviewCount: 2847,
    tableCount: 12,
    isOpen: true,
};

// ─── Tables ───────────────────────────────────────────────────────────────────

export const TABLES: Table[] = [
    { id: 't1', tableNo: 1, capacity: 2, status: 'available' },
    { id: 't2', tableNo: 2, capacity: 4, status: 'occupied', currentOrderId: 'o1', occupiedSince: '2026-02-23T11:20:00+05:30' },
    { id: 't3', tableNo: 3, capacity: 4, status: 'occupied', currentOrderId: 'o2', occupiedSince: '2026-02-23T11:45:00+05:30' },
    { id: 't4', tableNo: 4, capacity: 6, status: 'reserved', reservedFor: 'Sharma Party', reservedAt: '2026-02-23T13:00:00+05:30' },
    { id: 't5', tableNo: 5, capacity: 2, status: 'available' },
    { id: 't6', tableNo: 6, capacity: 4, status: 'occupied', currentOrderId: 'o3', occupiedSince: '2026-02-23T12:05:00+05:30' },
    { id: 't7', tableNo: 7, capacity: 2, status: 'cleaning' },
    { id: 't8', tableNo: 8, capacity: 6, status: 'occupied', currentOrderId: 'o4', occupiedSince: '2026-02-23T11:55:00+05:30' },
    { id: 't9', tableNo: 9, capacity: 4, status: 'available' },
    { id: 't10', tableNo: 10, capacity: 4, status: 'reserved', reservedFor: 'Mehta Family', reservedAt: '2026-02-23T14:30:00+05:30' },
    { id: 't11', tableNo: 11, capacity: 2, status: 'occupied', currentOrderId: 'o5', occupiedSince: '2026-02-23T12:30:00+05:30' },
    { id: 't12', tableNo: 12, capacity: 8, status: 'available' },
];

// ─── Menu Items ───────────────────────────────────────────────────────────────

export const MENU_ITEMS: MenuItem[] = [
    {
        id: 'm1', name: 'Signature Smash Burger',
        description: 'Double smash patty, caramelized onions, special sauce, cheddar, pickles',
        price: 349, category: 'Burgers', emoji: '🍔', rating: 4.9, prepTime: '15 min',
        calories: 680, isPopular: true, availability: 'available', tag: 'Best Seller',
    },
    {
        id: 'm2', name: 'Truffle Margherita Pizza',
        description: 'San Marzano tomatoes, fresh mozzarella, truffle oil, fresh basil',
        price: 449, category: 'Pizza', emoji: '🍕', rating: 4.8, prepTime: '20 min',
        calories: 520, isPopular: true, availability: 'available', tag: "Chef's Pick",
    },
    {
        id: 'm3', name: 'Creamy Carbonara',
        description: 'Spaghetti, guanciale, egg yolk, Pecorino Romano, black pepper',
        price: 299, category: 'Pasta', emoji: '🍝', rating: 4.7, prepTime: '18 min',
        calories: 620, isPopular: false, availability: 'available', tag: 'New',
    },
    {
        id: 'm4', name: 'Molten Lava Cake',
        description: 'Warm chocolate cake, liquid center, vanilla ice cream, berry coulis',
        price: 249, category: 'Desserts', emoji: '🍫', rating: 4.9, prepTime: '15 min',
        calories: 460, isPopular: true, availability: 'available', tag: '🔥 Hot',
    },
    {
        id: 'm5', name: 'Mango Passion Smoothie',
        description: 'Fresh mango, passion fruit, coconut milk, chia seeds',
        price: 169, category: 'Drinks', emoji: '🥭', rating: 4.8, prepTime: '5 min',
        calories: 240, isPopular: false, availability: 'available',
    },
    {
        id: 'm6', name: 'Garden Fresh Salad',
        description: 'Mixed greens, cherry tomatoes, cucumber, feta, lemon-herb dressing',
        price: 219, category: 'Salads', emoji: '🥗', rating: 4.6, prepTime: '10 min',
        calories: 180, isPopular: false, availability: 'unavailable',
    },
    {
        id: 'm7', name: 'Butter Chicken Masala',
        description: 'Tender chicken in rich tomato-cashew gravy, served with naan',
        price: 329, category: 'Curries', emoji: '🍛', rating: 4.8, prepTime: '25 min',
        calories: 580, isPopular: true, availability: 'available', tag: 'Best Seller',
    },
    {
        id: 'm8', name: 'Hyderabadi Dum Biryani',
        description: 'Slow-cooked basmati, aromatic spices, caramelized onions, raita',
        price: 399, category: 'Rice', emoji: '🍚', rating: 4.9, prepTime: '35 min',
        calories: 680, isPopular: true, availability: 'available', tag: 'Signature',
    },
    {
        id: 'm9', name: 'Lab Special Smash',
        description: 'Triple smash, secret sauce, gruyère, confit shallots, brioche',
        price: 429, category: 'Burgers', emoji: '🍔', rating: 4.9, prepTime: '15 min',
        calories: 780, isPopular: true, availability: 'available', tag: '#1 Pick',
    },
    {
        id: 'm10', name: 'Loaded Cheese Fries',
        description: 'Thick-cut fries, cheese sauce, jalapeños, crispy onions',
        price: 219, category: 'Sides', emoji: '🍟', rating: 4.7, prepTime: '10 min',
        calories: 540, isPopular: true, availability: 'available', tag: 'Popular',
    },
    {
        id: 'm11', name: 'Classic Milkshake',
        description: 'Thick vanilla / chocolate / strawberry shake, whipped cream',
        price: 199, category: 'Drinks', emoji: '🥤', rating: 4.8, prepTime: '5 min',
        calories: 420, isPopular: false, availability: 'available',
    },
    {
        id: 'm12', name: 'Paneer Tikka',
        description: 'Marinated paneer, bell peppers on skewers, mint chutney',
        price: 259, category: 'Starters', emoji: '🧀', rating: 4.7, prepTime: '20 min',
        calories: 310, isPopular: false, availability: 'available',
    },
];

// ─── Orders ───────────────────────────────────────────────────────────────────

export const ORDERS: Order[] = [
    {
        id: 'o1', tableNo: 2, tableId: 't2',
        items: [
            { menuItemId: 'm1', name: 'Signature Smash Burger', qty: 2, price: 349, emoji: '🍔' },
            { menuItemId: 'm5', name: 'Mango Passion Smoothie', qty: 2, price: 169, emoji: '🥭' },
        ],
        status: 'preparing', total: 1036,
        placedAt: '2026-02-23T11:22:00+05:30',
        updatedAt: '2026-02-23T11:28:00+05:30',
        serverName: 'Raj',
        customerNote: 'No onions please',
    },
    {
        id: 'o2', tableNo: 3, tableId: 't3',
        items: [
            { menuItemId: 'm8', name: 'Hyderabadi Dum Biryani', qty: 1, price: 399, emoji: '🍚' },
            { menuItemId: 'm7', name: 'Butter Chicken Masala', qty: 1, price: 329, emoji: '🍛' },
            { menuItemId: 'm11', name: 'Classic Milkshake', qty: 2, price: 199, emoji: '🥤' },
        ],
        status: 'served', total: 1126,
        placedAt: '2026-02-23T11:47:00+05:30',
        updatedAt: '2026-02-23T12:15:00+05:30',
        serverName: 'Priya',
    },
    {
        id: 'o3', tableNo: 6, tableId: 't6',
        items: [
            { menuItemId: 'm2', name: 'Truffle Margherita Pizza', qty: 1, price: 449, emoji: '🍕' },
            { menuItemId: 'm3', name: 'Creamy Carbonara', qty: 1, price: 299, emoji: '🍝' },
            { menuItemId: 'm4', name: 'Molten Lava Cake', qty: 2, price: 249, emoji: '🍫' },
        ],
        status: 'ready', total: 1246,
        placedAt: '2026-02-23T12:07:00+05:30',
        updatedAt: '2026-02-23T12:27:00+05:30',
        serverName: 'Raj',
        customerNote: 'Extra sauce on the side please',
    },
    {
        id: 'o4', tableNo: 8, tableId: 't8',
        items: [
            { menuItemId: 'm9', name: 'Lab Special Smash', qty: 3, price: 429, emoji: '🍔' },
            { menuItemId: 'm10', name: 'Loaded Cheese Fries', qty: 2, price: 219, emoji: '🍟' },
            { menuItemId: 'm11', name: 'Classic Milkshake', qty: 3, price: 199, emoji: '🥤' },
        ],
        status: 'pending', total: 2122,
        placedAt: '2026-02-23T11:58:00+05:30',
        updatedAt: '2026-02-23T11:58:00+05:30',
        serverName: 'Aarav',
    },
    {
        id: 'o5', tableNo: 11, tableId: 't11',
        items: [
            { menuItemId: 'm12', name: 'Paneer Tikka', qty: 1, price: 259, emoji: '🧀' },
            { menuItemId: 'm7', name: 'Butter Chicken Masala', qty: 1, price: 329, emoji: '🍛' },
        ],
        status: 'preparing', total: 588,
        placedAt: '2026-02-23T12:33:00+05:30',
        updatedAt: '2026-02-23T12:38:00+05:30',
        serverName: 'Priya',
    },
    {
        id: 'o6', tableNo: 2, tableId: 't2',
        items: [
            { menuItemId: 'm4', name: 'Molten Lava Cake', qty: 2, price: 249, emoji: '🍫' },
            { menuItemId: 'm5', name: 'Mango Passion Smoothie', qty: 2, price: 169, emoji: '🥭' },
        ],
        status: 'cancelled', total: 836,
        placedAt: '2026-02-23T10:10:00+05:30',
        updatedAt: '2026-02-23T10:15:00+05:30',
        serverName: 'Raj',
        customerNote: 'Changed mind',
    },
    {
        id: 'o7', tableNo: 5, tableId: 't5',
        items: [
            { menuItemId: 'm1', name: 'Signature Smash Burger', qty: 1, price: 349, emoji: '🍔' },
            { menuItemId: 'm10', name: 'Loaded Cheese Fries', qty: 1, price: 219, emoji: '🍟' },
        ],
        status: 'served', total: 568,
        placedAt: '2026-02-23T09:30:00+05:30',
        updatedAt: '2026-02-23T10:00:00+05:30',
        serverName: 'Aarav',
    },
];

// ─── Service Requests ─────────────────────────────────────────────────────────

export const SERVICE_REQUESTS: ServiceRequest[] = [
    {
        id: 'sr1', tableNo: 2, tableId: 't2', type: 'waiter', status: 'open',
        message: 'Need more napkins',
        createdAt: '2026-02-23T12:40:00+05:30',
        assignedTo: undefined,
    },
    {
        id: 'sr2', tableNo: 6, tableId: 't6', type: 'bill', status: 'inprogress',
        message: 'Ready to pay, prefer card',
        createdAt: '2026-02-23T12:30:00+05:30',
        assignedTo: 'Raj',
    },
    {
        id: 'sr3', tableNo: 8, tableId: 't8', type: 'refill', status: 'open',
        message: 'Water refill needed for 4 glasses',
        createdAt: '2026-02-23T12:45:00+05:30',
        assignedTo: undefined,
    },
    {
        id: 'sr4', tableNo: 3, tableId: 't3', type: 'complaint', status: 'resolved',
        message: 'Food took too long to arrive',
        createdAt: '2026-02-23T12:10:00+05:30',
        resolvedAt: '2026-02-23T12:25:00+05:30',
        assignedTo: 'Priya',
    },
    {
        id: 'sr5', tableNo: 11, tableId: 't11', type: 'waiter', status: 'open',
        message: 'Special diet request for gluten-free options',
        createdAt: '2026-02-23T12:50:00+05:30',
        assignedTo: undefined,
    },
    {
        id: 'sr6', tableNo: 8, tableId: 't8', type: 'other', status: 'inprogress',
        message: 'Extra cutlery for side dishes',
        createdAt: '2026-02-23T12:00:00+05:30',
        assignedTo: 'Aarav',
    },
];

// ─── Revenue Data ─────────────────────────────────────────────────────────────

export const REVENUE_WEEKLY: RevenuePoint[] = [
    { label: 'Mon', revenue: 18400, orders: 44 },
    { label: 'Tue', revenue: 21200, orders: 51 },
    { label: 'Wed', revenue: 19800, orders: 48 },
    { label: 'Thu', revenue: 25600, orders: 62 },
    { label: 'Fri', revenue: 34200, orders: 84 },
    { label: 'Sat', revenue: 41800, orders: 103 },
    { label: 'Sun', revenue: 38500, orders: 96 },
];

export const REVENUE_MONTHLY: RevenuePoint[] = [
    { label: 'Jan', revenue: 432000, orders: 1082 },
    { label: 'Feb', revenue: 398000, orders: 989 },
    { label: 'Mar', revenue: 461000, orders: 1143 },
    { label: 'Apr', revenue: 512000, orders: 1280 },
    { label: 'May', revenue: 488000, orders: 1219 },
    { label: 'Jun', revenue: 543000, orders: 1357 },
    { label: 'Jul', revenue: 601000, orders: 1502 },
    { label: 'Aug', revenue: 578000, orders: 1445 },
    { label: 'Sep', revenue: 524000, orders: 1309 },
    { label: 'Oct', revenue: 556000, orders: 1390 },
    { label: 'Nov', revenue: 612000, orders: 1530 },
    { label: 'Dec', revenue: 698000, orders: 1745 },
];

export const TOP_ITEMS = [
    { name: 'Signature Smash Burger', orders: 284, revenue: 99116, emoji: '🍔' },
    { name: 'Lab Special Smash', orders: 241, revenue: 103189, emoji: '🍔' },
    { name: 'Hyderabadi Biryani', orders: 198, revenue: 79002, emoji: '🍚' },
    { name: 'Truffle Margherita', orders: 176, revenue: 79024, emoji: '🍕' },
    { name: 'Butter Chicken', orders: 165, revenue: 54285, emoji: '🍛' },
];

export const CATEGORY_REVENUE = [
    { name: 'Burgers', value: 38, color: '#4D7F6A' },
    { name: 'Pizza', value: 22, color: '#5B7FA6' },
    { name: 'Curries', value: 18, color: '#B87333' },
    { name: 'Desserts', value: 12, color: '#9B6FA6' },
    { name: 'Others', value: 10, color: '#8AAAA5' },
];

// ─── Inventory ────────────────────────────────────────────────────────────────

export type InventoryCategory = 'Proteins' | 'Vegetables' | 'Dairy' | 'Spices' | 'Grains' | 'Beverages';
export type InventoryStatus = 'ok' | 'low' | 'out';

export interface InventoryItem {
    id: string;
    name: string;
    category: InventoryCategory;
    quantity: number;
    unit: string;
    minThreshold: number;
    lastRestocked: string;
}

export const INVENTORY_ITEMS: InventoryItem[] = [
    { id: 'inv1', name: 'Chicken Breast', category: 'Proteins', quantity: 12, unit: 'kg', minThreshold: 5, lastRestocked: '2026-02-23' },
    { id: 'inv2', name: 'Ground Beef', category: 'Proteins', quantity: 8, unit: 'kg', minThreshold: 4, lastRestocked: '2026-02-22' },
    { id: 'inv3', name: 'Paneer', category: 'Dairy', quantity: 3, unit: 'kg', minThreshold: 4, lastRestocked: '2026-02-21' },
    { id: 'inv4', name: 'Mozzarella', category: 'Dairy', quantity: 6, unit: 'kg', minThreshold: 3, lastRestocked: '2026-02-23' },
    { id: 'inv5', name: 'Tomatoes', category: 'Vegetables', quantity: 15, unit: 'kg', minThreshold: 5, lastRestocked: '2026-02-24' },
    { id: 'inv6', name: 'Onions', category: 'Vegetables', quantity: 2, unit: 'kg', minThreshold: 5, lastRestocked: '2026-02-20' },
    { id: 'inv7', name: 'Basmati Rice', category: 'Grains', quantity: 25, unit: 'kg', minThreshold: 10, lastRestocked: '2026-02-22' },
    { id: 'inv8', name: 'Pasta (Spaghetti)', category: 'Grains', quantity: 8, unit: 'kg', minThreshold: 3, lastRestocked: '2026-02-21' },
    { id: 'inv9', name: 'Garam Masala', category: 'Spices', quantity: 1.5, unit: 'kg', minThreshold: 1, lastRestocked: '2026-02-18' },
    { id: 'inv10', name: 'Cumin Powder', category: 'Spices', quantity: 0, unit: 'kg', minThreshold: 0.5, lastRestocked: '2026-02-15' },
    { id: 'inv11', name: 'Coca-Cola', category: 'Beverages', quantity: 48, unit: 'cans', minThreshold: 20, lastRestocked: '2026-02-23' },
    { id: 'inv12', name: 'Fresh Orange Juice', category: 'Beverages', quantity: 5, unit: 'L', minThreshold: 8, lastRestocked: '2026-02-22' },
    { id: 'inv13', name: 'Bell Peppers', category: 'Vegetables', quantity: 4, unit: 'kg', minThreshold: 3, lastRestocked: '2026-02-23' },
    { id: 'inv14', name: 'Heavy Cream', category: 'Dairy', quantity: 0, unit: 'L', minThreshold: 2, lastRestocked: '2026-02-19' },
    { id: 'inv15', name: 'Fish Fillet', category: 'Proteins', quantity: 6, unit: 'kg', minThreshold: 3, lastRestocked: '2026-02-24' },
];

export function getInventoryStatus(item: InventoryItem): InventoryStatus {
    if (item.quantity <= 0) return 'out';
    if (item.quantity <= item.minThreshold) return 'low';
    return 'ok';
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getOrdersByStatus(status: OrderStatus): Order[] {
    return ORDERS.filter(o => o.status === status);
}

export function getTableById(id: string): Table | undefined {
    return TABLES.find(t => t.id === id);
}

export function getOpenRequests(): ServiceRequest[] {
    return SERVICE_REQUESTS.filter(r => r.status !== 'resolved');
}
