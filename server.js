const express = require('express');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose'); // Mongoose ko require kiya

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Static Files Serve karein
app.use(express.static(path.join(__dirname, 'GoGrubz-Clone-main')));


// ==========================================
// 2. MONGODB DATABASE CONNECTION
// ==========================================
mongoose.connect('mongodb://127.0.0.1:27017/gogrubz')
.then(() => console.log("🔥 Hurray! MongoDB Connected Successfully..."))
.catch((err) => console.error("❌ MongoDB Connection Error:", err));


// ==========================================
// 3. MONGODB SCHEMAS & MODELS DEFINITION
// ==========================================

// Order Schema
const orderSchema = new mongoose.Schema({
    food: String,
    restaurant: String,
    address: String,
    date: { type: String, default: () => new Date().toLocaleDateString() },
    time: { type: String, default: () => new Date().toLocaleTimeString() }
});
const Order = mongoose.model('Order', orderSchema);

// Partner Restaurant Schema
const partnerRestaurantSchema = new mongoose.Schema({
    restaurantName: String,
    ownerName: String,
    phone: String,
    email: String,
    cuisine: String,
    city: String,
    address: String,
    status: { type: String, default: "Pending Verification" },
    appliedAt: { type: Date, default: Date.now }
});
const PartnerRestaurant = mongoose.model('PartnerRestaurant', partnerRestaurantSchema);

// NEW: Contact Form Schema (Jo aapko chahiye tha)
const contactSchema = new mongoose.Schema({
    name: String,
    email: String,
    subject: String,
    message: String,
    receivedAt: { type: Date, default: Date.now }
});
const Contact = mongoose.model('Contact', contactSchema);


// ==========================================
// --- FRONTEND PAGES LINKS (ROUTES) ---
// ==========================================

// 1. Home Page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'index.html'));
});

// 2. Sign In Page
app.get('/signin', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'signin.html'));
});

// 3. Sign Up Page
app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'signup.html'));
});

// 4. Contact Page
app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'contact.html'));
});

// 5. Orders Page Route
app.get('/orders-page', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'orders.html'));
});

// 6. Location Page Route
app.get('/location', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'location.html'));
});

// 7. About Us Page Route
app.get('/about', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'about.html'));
});

// 8. Add Restaurant Page Route
app.get('/add-restaurant', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'add-restaurant.html'));
});

// 9. Component Route: Shared Navbar Component Loader
app.get('/get-navbar', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'navbar.html'));
});


// ==========================================
// --- BACKEND LOGIC (APIs) ---
// ==========================================

// Fake Database for Users (RAM Storage)
const usersDatabase = [];

// 1. Sign Up API
app.post('/api/signup', (req, res) => {
    const { name, email, password } = req.body;

    const userExists = usersDatabase.find(user => user.email === email);
    if (userExists) {
        return res.json({ status: "Error", message: "This email registered already!!" });
    }

    usersDatabase.push({ name, email, password });
    console.log("New User Registered:", { name, email });
    
    res.json({ status: "Success", message: "Account successfully created!" });
});

// 2. Sign In API
app.post('/api/signin', (req, res) => {
    const { email, password } = req.body;
    const user = usersDatabase.find(user => user.email === email && user.password === password);

    if (user) {
        res.json({ status: "Success", message: `Welcome back, ${user.name}! Login successfully!.` });
    } else {
        res.json({ status: "Error", message: "Incorrect email or password! Please check and try again" });
    }
});

// 3. UPDATED: Contact Form API (Saves to MongoDB Now)
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        const newContactMessage = new Contact({
            name,
            email,
            subject,
            message
        });

        await newContactMessage.save(); // Database me save ho gaya

        console.log("====== New contact message saved in MongoDB ======");
        console.log(`Naam: ${name} | Email: ${email}`);
        console.log("====================================================");

        res.json({
            status: "Success",
            message: "Thank you! your messsage is saved permanently!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "Error", message: "found problem to save message" });
    }
});


// ==========================================
// --- RESTAURANT SEARCH & CONTROL ENGINE ---
// ==========================================
const localRestaurants = [
    { name: "Grubz Pizza Corner", specialty: "pizza", rating: 4.5 },
    { name: "Burger King Express", specialty: "burger", rating: 4.2 },
    { name: "Italian Pasta House", specialty: "pasta", rating: 4.6 },
    { name: "The Spicy Biryani", specialty: "biryani", rating: 4.8 },
    { name: "Healthy Salad Bar", specialty: "salad", rating: 4.0 }
];

app.post('/api/search-food', (req, res) => {
    const { address, food } = req.body;

    const searchTarget = food.toLowerCase();
    const matchingRestaurants = localRestaurants.filter(rest => 
        rest.specialty.includes(searchTarget) || searchTarget.includes(rest.specialty)
    );

    if (matchingRestaurants.length > 0) {
        res.json({
            status: "Success",
            message: `Hooray! We found ${matchingRestaurants.length} restaurants!`,
            restaurants: matchingRestaurants
        });
    } else {
        res.json({
            status: "Not Found",
            message: "Sorry, Currently this item is not available!.",
            restaurants: []
        });
    }
});


// ==========================================
// --- MONGO INTEGRATED LIVE ORDER APIS ---
// ==========================================

// Live Place Order POST (Saves permanently to MongoDB)
app.post('/api/place-order', async (req, res) => {
    try {
        const { food, restaurant, address } = req.body;

        const newOrder = new Order({
            food: food,
            restaurant: restaurant,
            address: address
        });

        await newOrder.save();
        console.log("Order saved in MongoDB:", newOrder);

        res.json({ status: "Success", message: "Your Order Placed Successfully !" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "Error", message: "Internal DB Server Error" });
    }
});

// Fetch Live Orders GET (Reads directly from MongoDB)
app.get('/api/my-orders', async (req, res) => {
    try {
        const liveOrders = await Order.find();
        res.json({ status: "Success", orders: liveOrders });
    } catch (error) {
        res.status(500).json({ status: "Error", message: "Failed to read database orders." });
    }
});


// ==========================================
// --- LOCATION ENGINE & MANAGEMENT ---
// ==========================================
const activeCities = ['delhi', 'mumbai', 'lucknow', 'agra', 'kanpur','jaipur'];

app.post('/api/check-location', (req, res) => {
    const { city } = req.body;

    if (!city) {
        return res.json({ status: "Error", message: "Please select a city" });
    }

    if (activeCities.includes(city.toLowerCase())) {
        res.json({ 
            status: "Success", 
            message: `Great news! GoGrubz service ${city} is going on! 🎉` 
        });
    } else {
        res.json({ 
            status: "Not Available", 
            message: `Sorry! Currently in ${city} we are not available  😔` 
        });
    }
});


// ==========================================
// --- LIVE RESTAURANT ONBOARDING ENGINE ---
// ==========================================
app.post('/api/add-restaurant', async (req, res) => {
    try {
        const { restaurantName, ownerName, phone, email, cuisine, city, address } = req.body;

        if (!restaurantName || !ownerName || !phone || !email) {
            return res.json({ status: "Error", message: "Please fill in all the details correctly!" });
        }

        const newMerchant = new PartnerRestaurant({
            restaurantName,
            ownerName,
            phone,
            email,
            cuisine,
            city,
            address
        });

        await newMerchant.save();
        console.log(`Merchant Registered safely in MongoDB: ${restaurantName}`);

        res.json({ 
            status: "Success", 
            message: `Thank you, ${ownerName}! ${restaurantName} ki onboarding request received. 🎉` 
        });
    } catch (err) {
        res.status(500).json({ status: "Error", message: "Merchant storage failure in database." });
    }
});


// ==========================================
// START EXECUTING APPLICATION SERVER
// ==========================================
app.listen(PORT, () => {
    console.log(`Server running smoothly at: http://localhost:${PORT}`);
});