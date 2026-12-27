"use strict";
/**
 * Demo Data Seeding Script
 *
 * Usage: npx ts-node src/scripts/seedDemoData.ts <email>
 *
 * This script:
 * 1. Connects to MongoDB using the app's MONGODB_URI
 * 2. Finds the user and their tenant by email
 * 3. Seeds realistic demo data: locations, animals, production, events, transactions
 * 4. Skips data that already exists for the tenant
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
// Load env from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
// Models (inline to avoid import issues with tsyringe)
const Schema = mongoose_1.default.Schema;
// ----- Schemas -----
const locationSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: ['barn', 'pen', 'field', 'coop', 'stable'] },
    capacity: { type: Number, required: true, min: 1 },
    description: { type: String, trim: true },
}, { timestamps: true });
const animalSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    tagNumber: { type: String, required: true, trim: true },
    breed: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    birthDate: { type: Date, required: true },
    gender: { type: String, enum: ['male', 'female'], required: true },
    location: { type: String, trim: true },
    healthStatus: { type: String, enum: ['healthy', 'sick', 'injured', 'deceased'], default: 'healthy' },
    weight: { type: Number },
    weightHistory: [{ weight: Number, date: Date, measuredBy: { type: Schema.Types.ObjectId, ref: 'User' } }],
    notes: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
const productionSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    date: { type: Date, required: true },
    totalEggs: { type: Number, required: true, min: 0 },
    gradeBreakdown: {
        gradeA: { type: Number, default: 0 },
        gradeB: { type: Number, default: 0 },
        gradeC: { type: Number, default: 0 },
        broken: { type: Number, default: 0 },
    },
    notes: { type: String, trim: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
const eventSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    eventType: { type: String, enum: ['birth', 'death', 'vet_visit', 'vaccination', 'other'], required: true },
    date: { type: Date, required: true },
    animalId: { type: Schema.Types.ObjectId, ref: 'Animal' },
    count: { type: Number, min: 1 },
    description: { type: String, trim: true },
    cost: { type: Number, min: 0 },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
const transactionSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    transactionType: { type: String, enum: ['income', 'expense'], required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    category: { type: String, required: true, trim: true },
    productType: { type: String, trim: true },
    purpose: { type: String, enum: ['token_purchase', 'subscription', 'general'], default: 'general' },
    tokenAmount: { type: Number, min: 0 },
    description: { type: String, trim: true },
    animalId: { type: Schema.Types.ObjectId, ref: 'Animal' },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    paymentMethod: { type: String, enum: ['cash', 'bank_transfer', 'mobile_money', 'credit_card', 'check', 'flutterwave'] },
    paymentStatus: { type: String, enum: ['pending', 'completed', 'failed', 'cancelled'], default: 'completed' },
}, { timestamps: true });
// ----- Models -----
const Location = mongoose_1.default.model('Location', locationSchema);
const Animal = mongoose_1.default.model('Animal', animalSchema);
const Production = mongoose_1.default.model('Production', productionSchema);
const Event = mongoose_1.default.model('Event', eventSchema);
const Transaction = mongoose_1.default.model('Transaction', transactionSchema);
// We need to access User and Tenant models - import them dynamically
const userSchema = new Schema({
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    name: String,
    email: String,
    password: String,
    role: String,
    isActive: { type: Boolean, default: true },
}, { timestamps: true });
const tenantSchema = new Schema({
    name: String,
    ownerName: String,
    email: String,
    currency: { type: String, default: 'USD' },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });
const User = mongoose_1.default.model('User', userSchema);
const Tenant = mongoose_1.default.model('Tenant', tenantSchema);
// ----- Helpers -----
function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
}
function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
// ----- Demo Data Generators -----
const demoLocations = [
    { name: 'Main Coop', type: 'coop', capacity: 200, description: 'Primary chicken coop with automatic watering' },
    { name: 'Brooder House', type: 'barn', capacity: 500, description: 'Heat-controlled brooding area for chicks' },
    { name: 'Free Range Field A', type: 'field', capacity: 150, description: 'Open grazing field with shade trees' },
    { name: 'Goat Pen', type: 'pen', capacity: 30, description: 'Covered pen for goats with feed trough' },
    { name: 'Cattle Field', type: 'field', capacity: 20, description: 'Large grazing area for cattle' },
    { name: 'Sheep Pen', type: 'pen', capacity: 40, description: 'Secure pen for sheep' },
    { name: 'Pigsty', type: 'pen', capacity: 15, description: 'Concrete-floored pig pen with drainage' },
    { name: 'Storage Barn', type: 'barn', capacity: 100, description: 'Feed and equipment storage' },
];
const chickenBreeds = ['Rhode Island Red (Noiler)', 'Leghorn (Layers)', 'Plymouth Rock (Broilers)', 'Cornish (Broilers)', 'Australorp (Layers)', 'Sussex'];
const goatBreeds = ['Boer', 'Nubian (Sahel)', 'Saanen', 'Nigerian Dwarf (West African Dwarf)'];
const cattleBreeds = ['Angus', 'Hereford', 'Holstein (Friesian)', 'Brahman (Zebu)', 'Simmental (Sokoto Gudali)'];
const sheepBreeds = ['Merino', 'Suffolk (Uda)', 'Dorper (Yankasa)', 'Corriedale (Bali)'];
const pigBreeds = ['Yorkshire (Large White)', 'Duroc', 'Landrace', 'Berkshire'];
const notes = [
    'Vaccination up to date',
    'Good weight gain this week',
    'Needs more feed supplements',
    'Recently dewormed',
    'Excellent breed quality',
    'Monitor closely',
    'Ready for market',
    'Breeding stock',
    '',
    '',
];
function generateAnimals(tenantId, userId, locationNames) {
    const animals = [];
    // Chickens (layers) - 80
    for (let i = 0; i < 80; i++) {
        const breed = pick(chickenBreeds.filter(b => b.includes('Layer') || b.includes('Noiler')));
        animals.push({
            tenantId,
            tagNumber: `CH-${String(i + 1).padStart(3, '0')}`,
            breed,
            type: 'chicken',
            birthDate: daysAgo(randomBetween(30, 365)),
            gender: Math.random() > 0.2 ? 'female' : 'male',
            location: pick(locationNames.filter(l => l.includes('Coop') || l.includes('Field') || l.includes('Brooder'))),
            healthStatus: Math.random() > 0.1 ? 'healthy' : pick(['sick', 'recovering']),
            weight: +(Math.random() * 2 + 1.5).toFixed(1),
            weightHistory: [],
            notes: pick(notes),
            isActive: true,
            createdBy: userId,
        });
    }
    // Chickens (broilers) - 40
    for (let i = 0; i < 40; i++) {
        const breed = pick(chickenBreeds.filter(b => b.includes('Broiler')));
        animals.push({
            tenantId,
            tagNumber: `BR-${String(i + 1).padStart(3, '0')}`,
            breed,
            type: 'chicken',
            birthDate: daysAgo(randomBetween(14, 90)),
            gender: Math.random() > 0.5 ? 'female' : 'male',
            location: pick(locationNames.filter(l => l.includes('Brooder') || l.includes('Field'))),
            healthStatus: 'healthy',
            weight: +(Math.random() * 3 + 1).toFixed(1),
            weightHistory: [],
            notes: '',
            isActive: true,
            createdBy: userId,
        });
    }
    // Goats - 12
    for (let i = 0; i < 12; i++) {
        animals.push({
            tenantId,
            tagNumber: `GT-${String(i + 1).padStart(3, '0')}`,
            breed: pick(goatBreeds),
            type: 'goat',
            birthDate: daysAgo(randomBetween(180, 900)),
            gender: Math.random() > 0.4 ? 'female' : 'male',
            location: pick(locationNames.filter(l => l.includes('Goat'))),
            healthStatus: Math.random() > 0.05 ? 'healthy' : 'sick',
            weight: +(Math.random() * 30 + 15).toFixed(1),
            weightHistory: [],
            notes: pick(notes),
            isActive: true,
            createdBy: userId,
        });
    }
    // Cattle - 6
    for (let i = 0; i < 6; i++) {
        animals.push({
            tenantId,
            tagNumber: `CT-${String(i + 1).padStart(3, '0')}`,
            breed: pick(cattleBreeds),
            type: 'cattle',
            birthDate: daysAgo(randomBetween(365, 1800)),
            gender: Math.random() > 0.5 ? 'female' : 'male',
            location: pick(locationNames.filter(l => l.includes('Cattle') || l.includes('Field'))),
            healthStatus: 'healthy',
            weight: +(Math.random() * 300 + 200).toFixed(1),
            weightHistory: [],
            notes: pick(notes),
            isActive: true,
            createdBy: userId,
        });
    }
    // Sheep - 10
    for (let i = 0; i < 10; i++) {
        animals.push({
            tenantId,
            tagNumber: `SH-${String(i + 1).padStart(3, '0')}`,
            breed: pick(sheepBreeds),
            type: 'sheep',
            birthDate: daysAgo(randomBetween(180, 720)),
            gender: Math.random() > 0.4 ? 'female' : 'male',
            location: pick(locationNames.filter(l => l.includes('Sheep') || l.includes('Field'))),
            healthStatus: Math.random() > 0.05 ? 'healthy' : 'recovering',
            weight: +(Math.random() * 40 + 30).toFixed(1),
            weightHistory: [],
            notes: '',
            isActive: true,
            createdBy: userId,
        });
    }
    // Pigs - 8
    for (let i = 0; i < 8; i++) {
        animals.push({
            tenantId,
            tagNumber: `PG-${String(i + 1).padStart(3, '0')}`,
            breed: pick(pigBreeds),
            type: 'pig',
            birthDate: daysAgo(randomBetween(90, 540)),
            gender: Math.random() > 0.4 ? 'female' : 'male',
            location: pick(locationNames.filter(l => l.includes('Pig'))),
            healthStatus: 'healthy',
            weight: +(Math.random() * 80 + 20).toFixed(1),
            weightHistory: [],
            notes: pick(notes),
            isActive: true,
            createdBy: userId,
        });
    }
    return animals;
}
function generateProduction(tenantId, userId) {
    const records = [];
    // Last 30 days of production
    for (let i = 0; i < 30; i++) {
        const totalEggs = randomBetween(60, 95);
        const gradeA = Math.floor(totalEggs * (Math.random() * 0.3 + 0.5));
        const gradeB = Math.floor((totalEggs - gradeA) * (Math.random() * 0.5 + 0.3));
        const gradeC = totalEggs - gradeA - gradeB;
        records.push({
            tenantId,
            date: daysAgo(i),
            totalEggs,
            gradeBreakdown: { gradeA, gradeB, gradeC, broken: randomBetween(0, 3) },
            notes: i % 7 === 0 ? 'Weekly summary looks good' : undefined,
            recordedBy: userId,
        });
    }
    return records;
}
function generateEvents(tenantId, userId, animalIds) {
    const events = [];
    const eventTypes = ['vaccination', 'vet_visit', 'birth', 'death', 'other'];
    const descriptions = [
        'Routine vaccination for Newcastle disease',
        'Deworming treatment for all goats',
        'New chicks hatched in brooder',
        'Vet checkup for cattle herd',
        'Hoof trimming for sheep',
        'Fowl pox vaccination for chickens',
        'Foot and mouth disease prevention',
        'Routine health inspection',
        'Feed supplement added to cattle diet',
        'New batch of chicks received from hatchery',
    ];
    for (let i = 0; i < 15; i++) {
        events.push({
            tenantId,
            eventType: pick(eventTypes),
            date: daysAgo(randomBetween(0, 60)),
            animalId: animalIds.length > 0 ? pick(animalIds) : undefined,
            count: Math.random() > 0.5 ? randomBetween(1, 10) : undefined,
            description: pick(descriptions),
            cost: Math.random() > 0.4 ? +(Math.random() * 5000 + 500).toFixed(2) : undefined,
            recordedBy: userId,
        });
    }
    return events;
}
function generateTransactions(tenantId, userId) {
    const transactions = [];
    const incomeCategories = ['Egg Sales', 'Meat Sales', 'Live Animal Sales', 'Manure Sales', 'Consulting'];
    const expenseCategories = ['Feed', 'Veterinary', 'Labor', 'Equipment', 'Transport', 'Utilities', 'Medicine'];
    const descriptions = {
        'Egg Sales': 'Weekly egg supply to local market',
        'Meat Sales': 'Processed chicken meat bulk order',
        'Live Animal Sales': 'Sold 20 broilers to restaurant',
        'Manure Sales': 'Organic manure to neighboring farm',
        'Consulting': 'Farm management consultation fee',
        'Feed': 'Poultry feed purchase - 50 bags',
        'Veterinary': 'Monthly vet visit and vaccinations',
        'Labor': 'Farm worker wages - weekly',
        'Equipment': 'New feeders and waterers',
        'Transport': 'Transport costs for animal delivery',
        'Utilities': 'Electricity and water bill',
        'Medicine': 'Antibiotics and supplements',
    };
    // Income transactions (last 30 days)
    for (let i = 0; i < 12; i++) {
        const cat = pick(incomeCategories);
        transactions.push({
            tenantId,
            transactionType: 'income',
            amount: +(Math.random() * 50000 + 5000).toFixed(2),
            date: daysAgo(randomBetween(0, 30)),
            category: cat,
            productType: cat,
            description: descriptions[cat],
            recordedBy: userId,
            paymentMethod: pick(['cash', 'bank_transfer', 'mobile_money']),
            paymentStatus: 'completed',
        });
    }
    // Expense transactions (last 30 days)
    for (let i = 0; i < 15; i++) {
        const cat = pick(expenseCategories);
        transactions.push({
            tenantId,
            transactionType: 'expense',
            amount: +(Math.random() * 20000 + 1000).toFixed(2),
            date: daysAgo(randomBetween(0, 30)),
            category: cat,
            description: descriptions[cat],
            recordedBy: userId,
            paymentMethod: pick(['cash', 'bank_transfer', 'mobile_money']),
            paymentStatus: 'completed',
        });
    }
    return transactions;
}
// ----- Main -----
async function main() {
    const email = process.argv[2];
    if (!email) {
        console.error('Usage: npx ts-node src/scripts/seedDemoData.ts <user-email>');
        console.error('Example: npx ts-node src/scripts/seedDemoData.ts demo@farmflow.com');
        process.exit(1);
    }
    const MONGODB_URI = process.env.MONGODB_URI;
    if (!MONGODB_URI) {
        console.error('❌ MONGODB_URI not found in environment variables');
        process.exit(1);
    }
    console.log('🔗 Connecting to MongoDB...');
    await mongoose_1.default.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');
    try {
        // Find user
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            console.error(`❌ User with email "${email}" not found`);
            process.exit(1);
        }
        console.log(`👤 Found user: ${user.name} (${user.email})`);
        console.log(`   Tenant ID: ${user.tenantId}`);
        console.log(`   Role: ${user.role}\n`);
        // Find tenant
        const tenant = await Tenant.findById(user.tenantId);
        if (!tenant) {
            console.error('❌ Tenant not found for this user');
            process.exit(1);
        }
        console.log(`🏫 Farm: ${tenant.name}`);
        console.log(`   Currency: ${tenant.currency}\n`);
        const tenantId = tenant._id;
        const userId = user._id;
        // Check for existing data
        const existingAnimals = await Animal.countDocuments({ tenantId });
        if (existingAnimals > 0) {
            console.log(`⚠️  Tenant already has ${existingAnimals} animals.`);
            console.log('   Skipping animal creation to avoid duplicates.\n');
        }
        // 1. Seed Locations (skip if exists)
        const existingLocations = await Location.countDocuments({ tenantId });
        let locationNames = [];
        if (existingLocations === 0) {
            console.log('📍 Seeding locations...');
            const locationDocs = demoLocations.map(loc => ({ ...loc, tenantId }));
            const createdLocations = await Location.insertMany(locationDocs);
            locationNames = createdLocations.map((l) => l.name);
            console.log(`   ✅ Created ${createdLocations.length} locations\n`);
        }
        else {
            const existingLocs = await Location.find({ tenantId }).select('name');
            locationNames = existingLocs.map((l) => l.name);
            console.log(`📍 Using ${existingLocations} existing locations\n`);
        }
        // 2. Seed Animals (skip if exists)
        let animalIds = [];
        if (existingAnimals === 0) {
            console.log('🐄 Seeding animals...');
            const animalsData = generateAnimals(tenantId.toString(), userId.toString(), locationNames);
            const createdAnimals = await Animal.insertMany(animalsData);
            animalIds = createdAnimals.map((a) => a._id.toString());
            console.log(`   ✅ Created ${createdAnimals.length} animals`);
            console.log(`      🐔 Chickens: ${createdAnimals.filter((a) => a.type === 'chicken').length}`);
            console.log(`      🐐 Goats: ${createdAnimals.filter((a) => a.type === 'goat').length}`);
            console.log(`      🐄 Cattle: ${createdAnimals.filter((a) => a.type === 'cattle').length}`);
            console.log(`      🐑 Sheep: ${createdAnimals.filter((a) => a.type === 'sheep').length}`);
            console.log(`      🐷 Pigs: ${createdAnimals.filter((a) => a.type === 'pig').length}\n`);
        }
        else {
            const existingAnimalIds = await Animal.find({ tenantId }).select('_id');
            animalIds = existingAnimalIds.map((a) => a._id.toString());
        }
        // 3. Seed Production (always add new records)
        const existingProduction = await Production.countDocuments({ tenantId });
        if (existingProduction === 0) {
            console.log('🥚 Seeding egg production records...');
            const productionData = generateProduction(tenantId.toString(), userId.toString());
            const createdProduction = await Production.insertMany(productionData);
            console.log(`   ✅ Created ${createdProduction.length} production records (last 30 days)\n`);
        }
        else {
            console.log(`🥚 Using ${existingProduction} existing production records\n`);
        }
        // 4. Seed Events (always add new records)
        const existingEvents = await Event.countDocuments({ tenantId });
        if (existingEvents === 0) {
            console.log('📅 Seeding farm events...');
            const eventsData = generateEvents(tenantId.toString(), userId.toString(), animalIds);
            const createdEvents = await Event.insertMany(eventsData);
            console.log(`   ✅ Created ${createdEvents.length} events\n`);
        }
        else {
            console.log(`📅 Using ${existingEvents} existing events\n`);
        }
        // 5. Seed Transactions (always add new records)
        const existingTransactions = await Transaction.countDocuments({ tenantId });
        if (existingTransactions === 0) {
            console.log('💰 Seeding financial transactions...');
            const transactionsData = generateTransactions(tenantId.toString(), userId.toString());
            const createdTransactions = await Transaction.insertMany(transactionsData);
            const income = createdTransactions.filter((t) => t.transactionType === 'income');
            const expenses = createdTransactions.filter((t) => t.transactionType === 'expense');
            console.log(`   ✅ Created ${createdTransactions.length} transactions`);
            console.log(`      📈 Income: ${income.length} (${currency}${income.reduce((sum, t) => sum + t.amount, 0).toLocaleString()})`);
            console.log(`      📉 Expenses: ${expenses.length} (${currency}${expenses.reduce((sum, t) => sum + t.amount, 0).toLocaleString()})\n`);
        }
        else {
            console.log(`💰 Using ${existingTransactions} existing transactions\n`);
        }
        console.log('🎉 Demo data seeding complete!');
        console.log('\nYou can now log in and explore the app with realistic data.');
    }
    catch (error) {
        console.error('❌ Error seeding data:', error);
    }
    finally {
        await mongoose_1.default.disconnect();
        console.log('\n🔌 Disconnected from MongoDB');
    }
}
const currency = process.env.CURRENCY || '$';
main();
//# sourceMappingURL=seedDemoData.js.map