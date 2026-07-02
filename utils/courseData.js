import agri from "../assets/products/agri-drone.png"
import nano from "../assets/products/nano.png"
import surveillance from "../assets/products/surveillance.png"
import fire_fighting from "../assets/products/fireFighting.png"
import survey_mapping from "../assets/products/survey.png"
import fpv_drone from "../assets/products/fpv.png"
import cargo from "../assets/products/cargo.png"
import vtol from "../assets/products/vtol.png";
import defence_drone from "../assets/products/ammo_drone.png"
export const productData = [
  {
    id: 1,
    slug:"vr-agri-610",
    productName: "VR-AGRI-610",
    category: "Agriculture Drone",
    price: "₹4,25,000",
    description:
      "Advanced agricultural drone designed for precision spraying, ",
    keyFeature: [
      {
        id: 1,
        title: "Tank Capacity",
        value: "10 Liters",
      },
      {
        id: 2,
        title: "Flight Time",
        value: "25 Minutes",
      },
      {
        id: 3,
        title: "Coverage",
        value: "2 Acres/8 mins",
      },
      {
        id: 4,
        title: "Obstacle Avoidance",
        value: "360° Radar",
      },
    ],
    rating: 4.8,
    primaryImage:agri,
    secondaryImage:
      "https://images.unsplash.com/photo-1508614589041-895b88991e3e",
  },
  {
    id:2,
    slug:"vr-m250-nano",
    productName:"VR-M250 Nano",
    category:"Nano",
    price:"₹10,030",
    description:"VR-M250 Nano",
    keyFeature:[
      {
        id:1,
        title:"Resolution",
        value:"720P - 2K",
        
      },
      {
        id:2,
        title:"Endurance",
        value:"5 - 8 Min",
      },
      {
        id:3,
        title:"Operating Range",
        value:"10 - 50 Meter",
        
      },
    ],
    rating:4.8,
    primaryImage:nano,
    secondaryImage:""
  },
  {
    id:3,
    slug:"vr-m25-surveillance",
    productName:"VR-M25 SURVEILLANCE",
    category:"SURVEILLANCE",
    description:"VR-M25 SURVEILLANCE",
    keyFeature:[
      {
        id:1,
        title:"Resolution",
        value:"4K Resolution",
        
      },
      {
        id:2,
        title:"Max Flight",
        value:"45 - 60 Mins",
        
      },
      {
        id:3,
        title:"Operating Range",
        value:"5 - 10 KM",
        
      },
    ],
    rating:4.8,
    primaryImage:surveillance,
    secondaryImage:""
  },
  {
    id:4,
    slug:"vr-m25-fire-fighting",
    productName:"VR-M10 FIRE FIGHTING",
    category:"SURVEILLANCE",
    description:"VR-M25 SURVEILLANCE",
    keyFeature:[
      {
        id:1,
        title:"Load",
        value:"50 - 120kg Max",
       
      },
      {
        id:2,
        title:"Endurance",
        value:"30 - 45 Min",
        
      },
      {
        id:3,
        title:"Camera",
        value:"Thermal Camera",
        
      },
    ],
    rating:4.5,
    primaryImage:fire_fighting,
    secondaryImage:""
  },
  {
    id:5,
    slug:"vr-D25-survey-mapping",
    productName:"VR-D25 SURVEY & MAPPING",
    category:"SURVEILLANCE",
    description:"VR-M25 SURVEILLANCE",
    keyFeature:[
      {
        id:1,
        title:"Camera",
        value:"RGB / Multispectral & Thermal",
       
      },
      {
        id:2,
        title:"Max Flight",
        value:"30 - 45 Min",
    
      },
      {
        id:3,
        title:"Transmission",
        value:"3 - 5KM HD Video",
       
      },
    ],
    rating:4.9,
    primaryImage:survey_mapping,
    secondaryImage:""
  },
  {
    id:6,
    slug:"vr-m05-fpv",
    productName:"VR-M05 FPV",
    category:"FPV",
    description:"VR-M25 SURVEILLANCE",
    keyFeature:[
      {
        id:1,
        title:"Camera",
        value:"2k -4k Quality",
      },
      {
        id:2,
        title:"Max Flight",
        value:"5 - 12 Min",
      },
      {
        id:3,
        title:"Resistance",
        value:"Water Resistant",
      },
    ],
    rating:4.9,
    primaryImage:fpv_drone,
    secondaryImage:""
  },
  {
    id:7,
    slug:"vr-strike-a1-ammo",
    productName:"VR-STRIKE A1 AMMUNITION",
    category:"Defence",
    description:"VR-STRIKE A1 AMMUNITION",
    keyFeature:[
      {
        id:1,
        title:"Payload",
        value:"2 - 5 kg Max",
      },
      {
        id:2,
        title:"Max Flight",
        value:"30 - 45 Min ",
      },
      {
        id:3,
        title:"Operating Range",
        value:"1 KM",
      },
    ],
    rating:4.9,
    primaryImage:defence_drone,
    secondaryImage:""
  },
  {
    id:8,
    slug:"vr-s20-cargo",
    productName:"VR-S20 CARGO",
    category:"Cargo",
    description:"VR-S20 CARGO",
    keyFeature:[
      {
        id:1,
        title:"Payload",
        value:"5 - 20 Kg Max",
      },
      {
        id:2,
        title:"Max Flight",
        value:"30 - 45 Min",
      },
      {
        id:3,
        title:"Operating Range",
        value:"5 - 8 KM",
      },
    ],
    rating:4.9,
    primaryImage:cargo,
    secondaryImage:""
  },
  {
    id:9,
    slug:"vr-mrk-300-vtol",
    productName:"VR-MRK 300 VTOL",
    category:"Defence",
    description:"VR-MRK 300 VTOL",
    keyFeature:[
      {
        id:1,
        title:"Payload",
        value:"5 Kg Max",
      },
      {
        id:2,
        title:"Max Flight",
        value:"60 - 90 Min",
      },
      {
        id:3,
        title:"Operating Range",
        value:"8 - 10 KM",
      },
    ],
    rating:4.9,
    primaryImage:vtol,
    secondaryImage:""
  },
];