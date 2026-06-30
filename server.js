const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Static Files Serve karein
app.use(express.static(path.join(__dirname, 'GoGrubz-Clone-main')));

// --- FRONTEND PAGES LINKS (ROUTES) ---

// 1. Home Page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'index.html'));
});

// 2. Sign In Page kholne ke liye rasta
app.get('/signin', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'signin.html'));
});

// 3. Sign Up Page kholne ke liye rasta
app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'signup.html'));
});


// --- BACKEND LOGIC (APIs) ---

// Fake Database (Abhi ke liye data yahan save hoga RAM mein)
const usersDatabase = [];

// 1. Sign Up API (Naya User Register karne ke liye)
app.post('/api/signup', (req, res) => {
    const { name, email, password } = req.body;

    // Check karo user pehle se toh nahi hai
    const userExists = usersDatabase.find(user => user.email === email);
    if (userExists) {
        return res.json({ status: "Error", message: "Yeh Email pehle se register hai!" });
    }

    // Naya user add karo
    usersDatabase.push({ name, email, password });
    console.log("Naya User Register Hua:", { name, email });
    
    res.json({ status: "Success", message: "Account successfully ban gaya! Ab login kijiye." });
});

// 2. Sign In API (User Check karke login karne ke liye)
app.post('/api/signin', (req, res) => {
    const { email, password } = req.body;

    // User ko dhoondho database mein
    const user = usersDatabase.find(user => user.email === email && user.password === password);

    if (user) {
        res.json({ status: "Success", message: `Welcome back, ${user.name}! Login safal raha.` });
    } else {
        res.json({ status: "Error", message: "Galt Email ya Password! Kripya check karein." });
    }
});
// Contact Page dekhne ke liye rasta
app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'contact.html'));
});
// Contact Form ka data handle karne ke liye API
app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body;

    // Abhi ke liye hum data ko terminal (console) par print kar rahe hain
    console.log("====== Naya Contact Message Aaya ======");
    console.log(`Naam: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${message}`);
    console.log("======================================");

    // Frontend ko success message bhejein
    res.json({
        status: "Success",
        message: "Thank you! Aapka message hum tak pahunch gaya hai."
    });
});

// --- DUMMY FOOD & RESTAURANT DATABASE ---
const localRestaurants = [
    { name: "Grubz Pizza Corner", specialty: "pizza", rating: 4.5 },
    { name: "Burger King Express", specialty: "burger", rating: 4.2 },
    { name: "Italian Pasta House", specialty: "pasta", rating: 4.6 },
    { name: "The Spicy Biryani", specialty: "biryani", rating: 4.8 },
    { name: "Healthy Salad Bar", specialty: "salad", rating: 4.0 }
];

// --- SEARCH FOOD & ORDER API ---
app.post('/api/search-food', (req, res) => {
    const { address, food } = req.body;

    console.log(`\n--- Naya Search/Order Request Aaya ---`);
    console.log(`Delivery Address: ${address}`);
    console.log(`Craving For: ${food}`);

    // User jo food item dhoondh raha hai use lowercase (chote letters) mein badlein
    const searchTarget = food.toLowerCase();

    // Matching restaurants dhoondho database mein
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
// Fake Database: User ke orders yahan save honge
const ordersDatabase = [];

// 1. API: Naya order place karne ke liye (Frontend se data lekar yahan save karega)
app.post('/api/place-order', (req, res) => {
    const { food, restaurant, address } = req.body;

    const newOrder = {
        id: ordersDatabase.length + 1,
        food: food,
        restaurant: restaurant,
        address: address,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString()
    };

    ordersDatabase.push(newOrder); // Database me save ho gaya
    console.log("Naya Order Received:", newOrder);

    res.json({ status: "Success", message: "Your Order Placed Successfully !" });
});

// 2. API: Saare orders frontend ko bhejne ke liye 
app.get('/api/my-orders', (req, res) => {
    res.json({ status: "Success", orders: ordersDatabase });
});

// 3. ROUTE: Orders page kholne ke liye link
app.get('/orders-page', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'orders.html'));
});
// --- DUMMY AVAILABLE CITIES DATABASE ---
const activeCities = ['delhi', 'mumbai', 'lucknow', 'agra', 'kanpur'];

// 1. ROUTE: Location page browser me open karne ke liye rasta
app.get('/location', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'location.html'));
});

// 2. API: City check karne ke liye POST API
app.post('/api/check-location', (req, res) => {
    const { city } = req.body;
    
    console.log(`Location check request came for city: ${city}`);

    if (!city) {
        return res.json({ status: "Error", message: "Kripya koi city select karein!" });
    }

    // Check karo ki city hamari list me hai ya nahi
    if (activeCities.includes(city.toLowerCase())) {
        res.json({ 
            status: "Success", 
            message: `Great news! GoGrubz service ${city} mein chal rahi hai. chaliye food mangwate hain! 🎉` 
        });
    } else {
        res.json({ 
            status: "Not Available", 
            message: `Sorry! Abhi hum ${city} mein deliver nahi karte hain. Hum jald hi aayenge! 😔` 
        });
    }
});
// About Us Page dekhne ke liye route
app.get('/about', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'about.html'));
});

// --- DUMMY ONBOARDED RESTAURANTS STORAGE ---
const pendingRestaurants = [];

// 1. ROUTE: Add Restaurant page browser me open karne ke liye
app.get('/add-restaurant', (req, res) => {
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'add-restaurant.html'));
});

// 2. API: Form submit karne par data receive karne ke liye
app.post('/api/add-restaurant', (req, res) => {
    const { restaurantName, ownerName, phone, email, cuisine, city, address } = req.body;

    console.log(`New Restaurant Application Received: ${restaurantName} by ${ownerName}`);

    if (!restaurantName || !ownerName || !phone || !email) {
        return res.json({ status: "Error", message: "Kripya sabhi details sahi se bharein!" });
    }

    // Data ko array me store kar rahe hain (as a temporary database)
    const newApplication = {
        id: Date.now(),
        restaurantName,
        ownerName,
        phone,
        email,
        cuisine,
        city,
        address,
        status: "Pending Verification"
      };
  
      pendingRestaurants.push(newApplication);

    // Dynamic response output
    res.json({ 
        status: "Success", 
        message: `Thank you, ${ownerName}! ${restaurantName} ki onboarding request received ho chuki hai. Hamari team 24-48 ghante me aapse sampark karegi. 🎉` 
    });
});

// server.js ke andar check karein
app.get('/get-navbar', (req, res) => {
    // Apne folder ka naam sahi se check karein (Capitalization ka dhyan dein)
    res.sendFile(path.join(__dirname, 'GoGrubz-Clone-main', 'navbar.html'));
});
// Server Listen
app.listen(PORT, () => {
    console.log(`Server running smoothly at: http://localhost:${PORT}`);
});