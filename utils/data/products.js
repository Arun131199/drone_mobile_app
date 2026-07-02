export const products = [
  {
    id: 1,
    categoryId: 1,
    category: "Drones",

    brand: "DJI",

    name: "DJI Mini 4 Pro",

    shortDescription:
      "Lightweight 4K camera drone with omnidirectional obstacle sensing and intelligent flight modes.",

    description:
      "The DJI Mini 4 Pro is a compact and lightweight drone designed for aerial photography and videography. It features a powerful 4K HDR camera, intelligent obstacle sensing, long battery life, and advanced GPS navigation, making it ideal for beginners and professionals.",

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
  }
];