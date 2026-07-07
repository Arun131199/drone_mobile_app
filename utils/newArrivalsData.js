// newArrivalsData.js
import agri from "../assets/products/agri-drone.png";
import nano from "../assets/products/nano.png";
import surveillance from "../assets/products/surveillance.png";
import fire_fighting from "../assets/products/fireFighting.png";
import survey_mapping from "../assets/products/survey.png";
import fpv_drone from "../assets/products/fpv.png";
import cargo from "../assets/products/cargo.png";
import vtol from "../assets/products/vtol.png";
import defence_drone from "../assets/products/ammo_drone.png";

export const newArrivalsData = [
    {
        id: 1,
        productName: "VR-AGRI-610",
        category: "Agriculture Drone",
        price: "₹4,25,000",
        description: "Advanced agricultural drone with precision spraying and 360° obstacle avoidance",
        primaryImage: agri,
        rating: 4.8,
        isNew: true,
        discount: 15,
        features: ["10L Tank", "25 Min Flight", "2 Acres/8 mins"],
        colors: ['#10B981', '#059669']
    },
    {
        id: 2,
        productName: "VR-STRIKE A1",
        category: "Defence",
        price: "₹8,50,000",
        description: "Military-grade autonomous drone with advanced payload capabilities",
        primaryImage: defence_drone,
        rating: 4.9,
        isNew: true,
        discount: 10,
        features: ["5kg Payload", "45 Min Flight", "1KM Range"],
        colors: ['#F59E0B', '#D97706']
    },
    {
        id: 3,
        productName: "VR-S20 CARGO",
        category: "Cargo",
        price: "₹12,00,000",
        description: "Heavy-lift cargo drone designed for logistics and delivery operations",
        primaryImage: cargo,
        rating: 4.7,
        isNew: true,
        discount: 20,
        features: ["20kg Payload", "45 Min Flight", "8KM Range"],
        colors: ['#EC4899', '#DB2777']
    },
    {
        id: 4,
        productName: "VR-MRK 300 VTOL",
        category: "Defence",
        price: "₹15,00,000",
        description: "Vertical takeoff and landing drone with extended flight endurance",
        primaryImage: vtol,
        rating: 4.9,
        isNew: true,
        discount: 12,
        features: ["5kg Payload", "90 Min Flight", "10KM Range"],
        colors: ['#8B5CF6', '#eab308']
    },
    {
        id: 5,
        productName: "VR-M25 SURVEILLANCE",
        category: "SURVEILLANCE",
        price: "₹6,75,000",
        description: "Advanced surveillance drone with 4K camera and thermal imaging",
        primaryImage: surveillance,
        rating: 4.8,
        isNew: true,
        discount: 10,
        features: ["4K Camera", "60 Min Flight", "10KM Range"],
        colors: ['#eab308', '#2563EB']
    },
    {
        id: 6,
        productName: "VR-M05 FPV",
        category: "FPV",
        price: "₹25,000",
        description: "High-performance FPV drone for racing and aerial photography",
        primaryImage: fpv_drone,
        rating: 4.6,
        isNew: true,
        discount: 5,
        features: ["4K Camera", "12 Min Flight", "Water Resistant"],
        colors: ['#EF4444', '#DC2626']
    },
    {
        id: 7,
        productName: "VR-D25 SURVEY MAPPING",
        category: "SURVEILLANCE",
        price: "₹9,50,000",
        description: "Professional survey and mapping drone with multispectral camera",
        primaryImage: survey_mapping,
        rating: 4.9,
        isNew: true,
        discount: 18,
        features: ["Multispectral", "45 Min Flight", "5KM Transmission"],
        colors: ['#10B981', '#059669']
    },
    {
        id: 8,
        productName: "VR-M250 NANO",
        category: "Nano",
        price: "₹10,030",
        description: "Ultra-compact nano drone for indoor and close-range operations",
        primaryImage: nano,
        rating: 4.5,
        isNew: true,
        discount: 8,
        features: ["720P-2K", "8 Min Flight", "50M Range"],
        colors: ['#eab308', '#2563EB']
    },
    {
        id: 9,
        productName: "VR-M10 FIRE FIGHTING",
        category: "SURVEILLANCE",
        price: "₹7,25,000",
        description: "Specialized firefighting drone with thermal camera and payload capacity",
        primaryImage: fire_fighting,
        rating: 4.7,
        isNew: true,
        discount: 15,
        features: ["120kg Load", "45 Min Flight", "Thermal Camera"],
        colors: ['#EF4444', '#DC2626']
    }
];

// For featured/new arrivals - get top 5 for the banner
export const featuredNewArrivals = newArrivalsData.slice(0, 5);

// Get latest arrivals (sort by id or date)
export const getLatestArrivals = (limit = 4) => {
    return newArrivalsData.slice(0, limit);
};

// Get by category
export const getNewArrivalsByCategory = (category) => {
    return newArrivalsData.filter(item => 
        item.category.toLowerCase().includes(category.toLowerCase())
    );
};

// Get discounted new arrivals
export const getDiscountedNewArrivals = () => {
    return newArrivalsData.filter(item => item.discount > 0);
};