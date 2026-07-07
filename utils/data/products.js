
export const products = [
  {
    id: 1,
    categoryId: 1,
    category: "Drones",

    brand: "DJI",

    name: "VR-M250 Nano",

    shortDescription:
      "Lightweight 4K camera drone with omnidirectional obstacle sensing and intelligent flight modes.",

    description:
      "The VR-M250 Nano is a compact and lightweight drone designed for aerial photography and videography. It features a powerful 4K HDR camera, intelligent obstacle sensing, long battery life, and advanced GPS navigation, making it ideal for beginners and professionals.",

    price: 89999,

    originalPrice: 99999,

    discount: 10,

    rating: 4.8,

    totalReviews: 1245,

    sold: 3200,

    stock: 20,

    inStock: true,

    warranty: "1 Year DJI Warranty",

    returnPolicy: "7 Days Replacement",

    delivery: "Free Delivery",

    brandLogo:
      "https://upload.wikimedia.org/wikipedia/commons/2/24/DJI_logo.svg",

    images: [
      "https://picsum.photos/600?random=1",
      "https://picsum.photos/600?random=11",
      "https://picsum.photos/600?random=21",
      "https://picsum.photos/600?random=31",
    ],

    specifications: {
      weight: "249 g",
      camera: "48 MP",
      video: "4K HDR 60fps",
      flightTime: "34 Minutes",
      maxRange: "20 KM",
      battery: "Li-ion Intelligent Battery",
      gps: "GPS + GLONASS + Galileo",
      obstacleSensing: "Omnidirectional",
      transmission: "DJI O4",
      storage: "2 GB Internal",
    },

    features: [
      {
        id: 1,
        title: "4K HDR Camera",
        description:
          "Capture stunning 4K HDR videos and 48MP ultra-clear aerial photos.",
        image:
          "https://picsum.photos/400?random=101",
      },
      {
        id: 2,
        title: "Omnidirectional Obstacle Sensing",
        description:
          "Advanced sensors help avoid obstacles in every direction for safer flights.",
        image:
          "https://picsum.photos/400?random=102",
      },
      {
        id: 3,
        title: "34 Minutes Flight Time",
        description:
          "Fly longer with an intelligent battery providing up to 34 minutes of flight.",
        image:
          "https://picsum.photos/400?random=103",
      },
      {
        id: 4,
        title: "20 KM Video Transmission",
        description:
          "Stable HD live transmission with DJI O4 technology.",
        image:
          "https://picsum.photos/400?random=104",
      },
      {
        id: 5,
        title: "ActiveTrack 360°",
        description:
          "Automatically tracks people, vehicles, and moving objects.",
        image:
          "https://picsum.photos/400?random=105",
      }
    ]
  },
  {
  id: 2,
  categoryId: 2,
  category: "Batteries",

  brand: "Turnigy",

  name: "Turnigy 5000mAh 3S LiPo Battery",

  shortDescription:
    "High-capacity 5000mAh 3S LiPo battery for extended flight time.",

  description:
    "The Turnigy 5000mAh 3S LiPo battery offers high capacity and reliable performance for extended flight times. Ideal for photography drones and aerial mapping.",

  price: 3499,

  originalPrice: 4299,

  discount: 18,

  rating: 4.6,

  totalReviews: 620,

  sold: 2100,

  stock: 65,

  inStock: true,

  warranty: "1 Year Warranty",

  returnPolicy: "7 Days Replacement",

  delivery: "Free Delivery",

  brandLogo:
    "https://upload.wikimedia.org/wikipedia/commons/6/6d/Hobbywing_logo.png",

  images: [
    "https://picsum.photos/600?random=201",
    "https://picsum.photos/600?random=202",
    "https://picsum.photos/600?random=203",
    "https://picsum.photos/600?random=204",
  ],

  specifications: {
    current: "45A",
    voltage: "3S-6S LiPo",
    firmware: "BLHeli_32",
    weight: "12 g",
    bec: "No",
    waterproof: "No",
  },

  features: [
    {
      id: 1,
      title: "45A Continuous Output",
      description: "Provides stable power for high-performance motors.",
      image: "https://picsum.photos/400?random=205",
    },
    {
      id: 2,
      title: "BLHeli_32 Firmware",
      description: "Fast response and advanced ESC tuning support.",
      image: "https://picsum.photos/400?random=206",
    }
  ]
},
{
  id: 3,
  categoryId: 3,
  category: "Propellers",

  brand: "Gemfan",

  name: "Gemfan 1045 Carbon Propeller Set",

  shortDescription:
    "Lightweight carbon fiber propellers for stable and efficient flight.",

  description:
    "Gemfan 1045 propellers are engineered for smooth performance, low vibration, and increased efficiency. Suitable for agricultural and photography drones.",

  price: 699,

  originalPrice: 899,

  discount: 22,

  rating: 4.6,

  totalReviews: 210,

  sold: 1400,

  stock: 120,

  inStock: true,

  warranty: "No Warranty",

  returnPolicy: "7 Days Replacement",

  delivery: "Free Delivery",

  brandLogo: "",

  images: [
    "https://picsum.photos/600?random=301",
    "https://picsum.photos/600?random=302",
    "https://picsum.photos/600?random=303",
    "https://picsum.photos/600?random=304",
  ],

  specifications: {
    material: "Carbon Fiber",
    size: "10x4.5 Inch",
    color: "Black",
    weight: "18 g",
    compatibility: "Brushless Motors",
  },

  features: [
    {
      id: 1,
      title: "Carbon Fiber",
      description: "Strong, lightweight and durable.",
      image: "https://picsum.photos/400?random=305",
    },
    {
      id: 2,
      title: "Low Noise",
      description: "Reduces vibration and flight noise.",
      image: "https://picsum.photos/400?random=306",
    }
  ]
},

// ================= MOTOR =================
{
  id: 4,
  categoryId: 4,
  category: "Motors",

  brand: "T-Motor",

  name: "T-Motor MN3510 Brushless Motor",

  shortDescription:
    "High-efficiency brushless motor for professional drones.",

  description:
    "The T-Motor MN3510 delivers excellent thrust, low power consumption, and reliable performance for mapping, agriculture, and photography drones.",

  price: 5999,

  originalPrice: 6499,

  discount: 8,

  rating: 4.9,

  totalReviews: 540,

  sold: 1800,

  stock: 28,

  inStock: true,

  warranty: "1 Year Warranty",

  returnPolicy: "7 Days Replacement",

  delivery: "Free Delivery",

  brandLogo: "",

  images: [
    "https://picsum.photos/600?random=401",
    "https://picsum.photos/600?random=402",
    "https://picsum.photos/600?random=403",
    "https://picsum.photos/600?random=404",
  ],

  specifications: {
    kv: "700KV",
    voltage: "6S LiPo",
    shaft: "5 mm",
    weight: "82 g",
    maxThrust: "2.5 kg",
  },

  features: [
    {
      id: 1,
      title: "High Efficiency",
      description: "Optimized for longer flight time.",
      image: "https://picsum.photos/400?random=405",
    },
    {
      id: 2,
      title: "Premium Bearings",
      description: "Smooth and reliable motor operation.",
      image: "https://picsum.photos/400?random=406",
    }
  ]
},

// ================= GPS =================
{
  id: 5,
  categoryId: 5,
  category: "ESC",

  brand: "Hobbywing",

  name: "Hobbywing XRotor 45A ESC",

  shortDescription:
    "High-performance 45A brushless ESC for multirotor drones.",

  description:
    "The Hobbywing XRotor 45A ESC provides smooth throttle response, reliable power delivery, and excellent heat dissipation. Ideal for FPV racing and industrial drones.",

  price: 2499,

  originalPrice: 2899,

  discount: 14,

  rating: 4.7,

  totalReviews: 385,

  sold: 980,

  stock: 45,

  inStock: true,

  warranty: "6 Months Warranty",

  returnPolicy: "7 Days Replacement",

  delivery: "Free Delivery",

  brandLogo: "",

  images: [
    "https://picsum.photos/600?random=201",
    "https://picsum.photos/600?random=202",
    "https://picsum.photos/600?random=203",
    "https://picsum.photos/600?random=204",
  ],

  specifications: {
    current: "45A",
    voltage: "3S-6S LiPo",
    firmware: "BLHeli_32",
    weight: "12 g",
    bec: "No",
    waterproof: "No",
  },

  features: [
    {
      id: 1,
      title: "45A Continuous Output",
      description: "Provides stable power for high-performance motors.",
      image: "https://picsum.photos/400?random=205",
    },
    {
      id: 2,
      title: "BLHeli_32 Firmware",
      description: "Fast response and advanced ESC tuning support.",
      image: "https://picsum.photos/400?random=206",
    }
  ]
}
];