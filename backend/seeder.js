const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Clothing = require('./models/Clothing');

dotenv.config();

connectDB();

const clothingItems = [
    { name: "Polo T-Shirt", category: "tops", image: "/images/polo.webp" },
    { name: "Casual Shirt", category: "tops", image: "/images/shirt.jpg" },
    { name: "Track Pant", category: "bottoms", image: "/images/trackPant.jpg" },
    { name: "Jeans", category: "bottoms", image: "/images/jeans.jpg" },
    { name: "Dress", category: "dresses", image: "/images/dress.jpg" },
    { name: "Dress", category: "dresses", image: "/images/dress1.jpg" },
    { name: "Sweat Shirt", category: "tops", image: "/images/sweatShirt.jpg" },
    { name: "Casual T-Shirt", category: "tops", image: "/images/tshirt.avif" },
    { name: "Kurti", category: "tops", image: "/images/kurti.jpg" },
    { name: "Salwar", category: "dresses", image: "/images/salwar.jpg" }
];

const importData = async () => {
    try {
        await Clothing.deleteMany();

        await Clothing.insertMany(clothingItems);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await Clothing.deleteMany();

        console.log('Data Destroyed!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
}
