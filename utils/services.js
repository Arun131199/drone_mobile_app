import agriSpray from "../assets/serviceImages/agri-spraying-4.png"
import agriSecond from "../assets/serviceImages/agriservice.jpg"
import cropMonitoring from "../assets/serviceImages/crop-monitoring1.jpeg"
import soilData from "../assets/serviceImages/soildata.png"
import seeding from "../assets/serviceImages/seeding.png"
import pollinatioAssistance from "../assets/serviceImages/pollinatioAssistance.png"
import health_and_pest from "../assets/serviceImages/health_and_pest.png"
import harvest_monitoring from "../assets/serviceImages/harvest_monitoring.png"
import agri_and_monitoring from "../assets/serviceImages/agriculture_and_environmental.png"
import eventCoverage from "../assets/serviceImages/eventCoverage.png"
import aerialVideo from "../assets/serviceImages/aerialVideo.png"
import realestate from "../assets/serviceImages/realestate.png"
import sports_advanture from "../assets/serviceImages/sports_adventuras.png"
import drone_ad from "../assets/serviceImages/drone_ad.png"


export const services = [
  {
        id:1,
        service_name:"Precision Spraying",
        catregory:"Agricaltual",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        slug:"precision_spraying",
        description:"Powered by intelligent drone systems, precision spraying enables targeted and even chemical distribution. By reducing application errors and maximizing coverage accuracy, it delivers transparent reporting through geospatial maps, aerial visuals, and operational logs.",
        primaryImageUrl:agriSpray,
        secondaryImageUrl:agriSecond,
        useCases:[
            {
                id:1,
                describe:"Targeted Chemical Application"
            },
            {
                id:2,
                describe:"Time and Labor Saving"
            },
            {
                id:3,
                describe:"Environmental Protection"
            },
            {
                id:4,
                describe:"Safe for operation"
            }
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value: [      
  "Limited by vehicle or manual reach; slower in irregular fields.",
  "Less precise and may result in over- or under-application of chemicals.",
  "Labor-intensive and time-consuming.",
  "Operators may be directly exposed to chemicals during application.",
  "Higher risk of chemical runoff due to reduced control and accuracy.",
  "Limited data collection; relies primarily on manual observation.",
  "Higher operational costs due to workforce requirements and repeated applications."
]
            },
            {
                id:2,
                catregory:"drones",
               value: [
  "Sprays large and hard-to-reach areas efficiently.",
  "GPS-guided application reduces chemical wastage.",
  "More efficient operations with fewer personnel required.",
  "Minimizes human exposure to chemicals.",
  "Reduces runoff and overspray through precise application.",
  "Integrates sensors and AI for crop health monitoring.",
  "Lower long-term operational costs."
]
            },
        ]
  },  
  {
        id:2,
        service_name:"Crop Health Monitoring",
        catregory:"Agricaltual",
        slug:"crop_health_monitoring",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        description:"Gain deeper visibility into your fields with drone-powered Crop Health Monitoring. By combining high-resolution aerial imagery with advanced analytics, it uncovers hidden crop issues, tracks plant health, and provides valuable insights for smarter farm management.",
        primaryImageUrl:cropMonitoring,
        secondaryImageUrl:'',
        useCases:[
            {
                id:1,
                
                describe:"Pest Detection"
            },
            {
                id:2,
                
                describe:"Disease Identification"
            },
            {
                id:3,
                
                describe:"Nutrient Deficiency Mapping"
            },
            {
                id:4,
                
                describe:"Water Stress Analysis"
            }
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value: [
    "Limited by vehicle or manual reach; slower in irregular fields.",
    "Less precise; may over- or under-apply chemicals.",
    "Labor-intensive and time-consuming.",
    "Operators may face direct chemical exposure.",
    "Higher chemical runoff due to less control.",
    "Limited data; relies on manual observation.",
    "Higher operational costs due to labor and repeated applications."
  ]
            },
            {
                id:2,
                catregory:"drones",
               value: [
  "Sprays large and hard-to-reach areas efficiently.",
  "GPS-guided; reduces chemical wastage.",
  "More efficient operation; fewer personnel needed.",
  "Minimizes human exposure to chemicals.",
  "Reduces runoff and overspray.",
  "Integrates sensors and AI to monitor crop health.",
  "Lower long-term operational costs."
]
            },
        ]
  },  
  {
        id:3,
        service_name:"Transforming Soil Data into Better Harvests",
        catregory:"Agricaltual",
        slug:"soil_data",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        description:"Unlock the full potential of your fields with drone-powered Soil Mapping and Nutrient Analysis. By delivering accurate insights into soil composition, moisture status, and nutrient levels, it empowers farmers to make smarter decisions for improved yields and sustainable resource management.",
        primaryImageUrl:soilData,
        secondaryImageUrl:'',
        useCases:[
            {
                id:1,
                describe:"Soil Property Mapping"
            },
            {
                id:2,
                describe:"Precision Agriculture Planning"
            },
            {
                id:3,
                describe:"Erosion and Drainage Assessment"
            },
            {
                id:4,
                describe:"Environmental Monitoring"
            }
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value:["Limited by manual sampling; slower and labor-intensive.",
                    "Relies on physical sampling and lab testing; less spatial resolution.",
                    "Accuracy depends on sample density and human estimation.",
                    "Slow process due to field collection and lab analysis.",
                    "Higher labor, travel, and lab costs.Physical access required; may involve risk in difficult terrain.",
                    "Manual integration; more prone to errors and delays."]
            },
            {
                id:2,
                catregory:"drones",
                value:[
                    "Can survey large and remote areas efficiently using aerial imaging",
                    "Uses multispectral, hyperspectral, and thermal sensors for detailed soil data",
                    "High-resolution, geotagged maps allow precise soil property analysis.",
                    "Efficient data acquisition over large fields; near real-time processing.",
                    "Reduces manpower and repeated sampling; more efficient decision-making.",
                    "Can survey hazardous or hard-to-reach areas safely.",
                    "Supports integration with GIS, crop modeling, and precision agriculture tools."
                ]
            },
        ]
  },  
  {
        id:4,
        service_name:"Seed Spreading",
        slug:"seed_spreading",
        catregory:"Agricaltual",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        description:"Drone-based seed spraying enables accurate and efficient seed distribution across the entire field. It ensures even coverage, reduces workforce requirements, reaches challenging terrains, and provides complete operational transparency through visual records and detailed data reports.",
        primaryImageUrl:seeding,
        secondaryImageUrl:'',
        useCases:[
            {
                id:1,
                describe:"Reforestation and Afforestation"
            },
            {
                id:2,
                describe:"Faster seeding"
            },
            {
                id:3,
                describe:"Cost and Labour Reduction"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value:[
  "Limited by manual sowing or vehicle-based planters, resulting in slower operations and reduced flexibility.",
  "Manual and mechanical methods can lead to uneven seed distribution and increased seed wastage.",
  "Highly labor-intensive, requiring significant manpower and time to complete operations.",
  "Higher operational expenses due to labor costs and slower planting processes.",
  "Workers are exposed to harsh field environments and potentially hazardous seed coatings.",
  "Monitoring and tracking are limited, often relying on manual inspections and estimations.",
  "Heavy machinery and frequent foot traffic may compact soil, affecting crop growth and uniformity."
]
            },
            {
                id:2,
                catregory:"drones",
                value:[
  "Can efficiently cover large areas, including uneven and difficult-to-access terrain.",
  "GPS-guided technology ensures uniform seed distribution and minimizes wastage.",
  "Requires minimal manpower while maintaining high operational efficiency.",
  "Reduces labor, fuel, and equipment expenses, delivering a better return on investment.",
  "Limits worker exposure to challenging terrain and chemicals used in seed coatings.",
  "Supports sensor integration for monitoring seed distribution, soil coverage, and germination conditions.",
  "Minimizes soil compaction and field disturbance while enabling precise seed placement and reduced seed overuse."
]
            },
        ]
  },  
  {
        id:5,
        service_name:"Pollination Assistance",
        catregory:"Agricaltual",
        slug:"pollination_assistance",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        description:"Pollination Assistance uses advanced drones to optimize flower pollination with targeted airflow and mechanical agitation. It helps improve fruit set, ensures more uniform flowering, boosts crop productivity, and provides detailed aerial assessments with data-backed performance reports.",
        primaryImageUrl:pollinatioAssistance,
        secondaryImageUrl:'',
        useCases:[
            {
                id:1,
                describe:"Crop Pollination"
            },
            {
                id:2,
                describe:"Faster operation"
            },
            {
                id:3,
                describe:"No chemicals"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value:[
  "Relies on manual labor or natural pollinators, making large-scale pollination slower and less efficient.",
  "Natural pollinator activity can be unpredictable, while manual pollination requires significant effort.",
  "Requires more workers and extended time to achieve complete field coverage.",
  "Dependent on environmental conditions and pollinator availability, resulting in inconsistent performance.",
  "Workers may be exposed to agricultural chemicals, while pollinator populations can be affected by pesticide use.",
  "Limited visibility into pollination effectiveness, often relying on manual observation and assessment.",
  "Higher labor costs and slower operational coverage compared to technology-assisted methods."
]
            },
            {
                id:2,
                catregory:"drones",
                value:[
  "Can efficiently pollinate large fields and difficult-to-access areas.",
  "Enables targeted flower-to-flower pollination, reducing waste and improving fruit set.",
  "Provides a highly efficient operation while significantly reducing manual labor requirements.",
  "Promotes more uniform pollination, contributing to improved crop yields and productivity.",
  "Minimizes human exposure to pesticides and challenging terrain while remaining non-invasive to natural pollinators.",
  "Supports sensor integration for monitoring flower health, bloom stages, and pollination progress.",
  "Reduces long-term labor costs and offers a scalable solution for large agricultural operations."
]
            },
        ]
  },  
  {
        id:6,
        service_name:"Crop Health and Pest Analysis",
        catregory:"Agricaltual",
        slug:"crop_health_pest_analysis",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        description:"Using high-resolution RGB, multispectral, and thermal imaging, Disease and Pest Detection drones identify early signs of crop stress, disease, and pest infestations. This data-driven approach provides actionable insights that help farmers intervene quickly, reduce crop losses, and support healthier, more productive harvests.",
        primaryImageUrl:health_and_pest,
        secondaryImageUrl:'',
        useCases:[
            {
                id:1,
                describe:"Early Detection of Disease and Pests"
            },
            {
                id:2,
                describe:"Targeted Treatment"
            },
            {
                id:3,
                describe:"Large-Scale Farm Monitoring"
            },
            {
                id:4,
                describe:"Environmental Protection"
            },
            {
                id:5,
                describe:"Data - Driven Management"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value:[
  "Manual scouting and ground-based inspections cover limited areas and require more time.",
  "Depends heavily on visual observation, often resulting in delayed detection of diseases and pest infestations.",
  "Broad-spectrum or manual treatments may lead to overapplication or insufficient coverage of chemicals.",
  "Labor-intensive and time-consuming, particularly for large-scale agricultural operations.",
  "Workers are exposed to pesticides, harsh weather conditions, and challenging terrain.",
  "Data collection is limited, with manual record-keeping increasing the risk of inaccuracies.",
  "Higher operational costs due to labor requirements, chemical usage, and repeated treatment cycles."
]
            },
            {
                id:2,
                catregory:"drones",
                value:[
  "Can efficiently survey large agricultural areas, including uneven terrain and hard-to-reach locations.",
  "Utilizes multispectral, hyperspectral, and thermal sensors to identify early signs of disease, pest infestations, and crop stress.",
  "Enables precise application of pesticides and biocontrol agents only where treatment is required.",
  "Reduces labor requirements while accelerating detection and treatment processes.",
  "Minimizes worker exposure to chemicals during monitoring and treatment operations.",
  "Captures geotagged imagery for real-time field monitoring, predictive analytics, and post-treatment evaluation.",
  "Lowers operational costs by reducing unnecessary chemical applications, labor, and repeated field interventions."
]
            },
        ]
  },  
  {
        id:7,
        service_name:"Harvest Monitoring & Assistance",
        catregory:"Agricaltual",
        slug:"harvest_monitoring",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        description:"Harvesting Assistance utilizes drone-based aerial surveys to track harvested areas, assess field residue, and confirm harvest completion with accurate geo-tagged evidence. It provides greater visibility into harvesting operations, supports yield analysis, and offers comprehensive visual records of post-harvest crop conditions.",
        primaryImageUrl:harvest_monitoring,
        secondaryImageUrl:'',
        useCases:[
            {
                id:1,
                describe:"Crop Readiness Assessment"
            },
            {
                id:2,
                describe:"Yield Estimation"
            },
            {
                id:3,
                describe:"Guidance for Machinery and Workers"
            },
            {
                id:4,
                describe:"Monitoring Hard to Reach Areas"
            },
            {
                id:5,
                describe:"Data collection and analysis"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value:[
  "Relies on manual inspections or vehicle-based surveys, making the process slower and more labor-intensive.",
  "Depends heavily on visual assessments and operator experience, which may reduce accuracy and consistency.",
  "Requires significant manpower and time to monitor large agricultural areas.",
  "Workers are exposed to harsh weather conditions, agricultural chemicals, and challenging terrain.",
  "Data collection is limited, with manual record-keeping increasing the likelihood of errors.",
  "Higher operational expenses result from slower workflows and less efficient resource utilization.",
  "Increases the risk of crop losses while consuming more fuel, labor, and operational resources."
]
            },
            {
                id:2,
                catregory:"drones",
                value:[
  "Can efficiently survey entire fields to evaluate crop maturity and harvest readiness.",
  "Utilizes aerial imaging, multispectral sensors, and AI-driven analytics to identify the optimal harvest window.",
  "Reduces labor requirements by improving the coordination of harvesting equipment and field personnel.",
  "Minimizes worker exposure to challenging terrain and adverse weather conditions.",
  "Generates geotagged maps, yield forecasts, and actionable insights for harvest planning.",
  "Improves harvest timing, reduces resource waste, and enhances machinery utilization.",
  "Helps minimize crop damage and fuel consumption by optimizing harvesting routes and field operations."
]
            },
        ]
  },  
  {
        id:8,
        service_name:"Environmental and Crop Condition Monitoring",
        slug:"environmental_crop_monitoring",
        catregory:"Agricaltual",
        bgColor: "#E8F8EC",
        buttonColor: "#4CAF50",
        description:"Agricultural and Environmental Monitoring employs drones to gather real-time aerial imagery of agricultural fields and environmental zones. This enables rapid, large-scale visual assessments, accurate documentation, and effective on-ground decision-making through clear and accessible data.",
        primaryImageUrl:agri_and_monitoring,
        secondaryImageUrl:'',
        useCases:[
            {
                id:1,
                describe:"Crop Health Monitoring"
            },
            {
                id:2,
                describe:"Soil and Water Analysis"
            },
            {
                id:3,
                describe:"Deforestation Tracking"
            },
            {
                id:4,
                describe:"Wildlife Habitat Observation"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value:[
  "Time-consuming and restricted to ground-level inspections and surveys.",
  "Relies on manual data collection methods, resulting in lower accuracy and slower analysis.",
  "Requires significant manpower and multiple site visits to gather information.",
  "Monitoring activities are often conducted less frequently due to resource and time constraints.",
  "Field personnel may encounter safety risks when operating in remote, hazardous, or difficult-to-access locations.",
  "Provides limited visibility and less comprehensive coverage of large areas.",
  "Manual data entry processes offer reduced integration with digital systems and platforms."
]
            },
            {
                id:2,
                catregory:"drones",
                value:[
  "Efficiently covers large agricultural fields and remote areas using aerial imaging technology.",
  "Provides high-resolution, real-time insights through multispectral and thermal sensor data.",
  "Reduces labor requirements, equipment usage, and long-term field inspection costs.",
  "Supports frequent and scheduled monitoring to track trends, changes, and field conditions over time.",
  "Minimizes human exposure to hazardous environments and difficult-to-access terrain.",
  "Helps identify soil conditions, vegetation health, land cover changes, and environmental indicators.",
  "Integrates seamlessly with GIS and AI-powered platforms for advanced analysis, reporting, and forecasting."
]
            },
        ]
  },  
  {
        id:9,
        service_name:"Aerial Videography",
        catregory:"Videography",
        bgColor: "#e8eaf8",
        buttonColor: "#544caf",
        slug:"aerial-videography",
        description:"Create impactful visual stories with high-quality aerial cinematography and videography. Our drone-based filming captures dynamic angles, smooth cinematic motion, and crystal-clear imagery, producing professional content tailored for events, promotions, documentation, and media projects.",
        primaryImageUrl:aerialVideo,
        secondaryImageUrl:"",
        useCases:[
            {
                id:1,
                describe:"Film & TV Production"
            },
            {
                id:2,
                describe:"Documentaries"
            },
            {
                id:3,
                describe:"Advertising & Marketing"
            },
            {
                id:4,
                describe:"Event Coverage"
            }
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value: [
  "Limited to cranes, helicopters, or handheld rigs; less flexible.",
  "Higher cost for helicopters, cranes, and specialized equipment.",
  "Slower setup with limited mobility of large rigs.",
  "Dependent on operator skill; may require multiple takes for stability.",
  "Crew exposed to risks in aerial or elevated setups.",
  "Limited angles; more expensive and time-consuming to achieve creative shots."
]            
},
            {
                id:2,
                catregory:"drones",
               value: [
  "Can capture high-altitude, dynamic, and hard-to-reach perspectives.",
  "Lower production cost compared to helicopter or crane setups.",
  "Quick deployment and repositioning; can easily track moving subjects.",
  "GPS and gimbal stabilization provide precise framing and smooth cinematic shots.",
  "Improves crew safety by reducing the need to work at heights or in hazardous locations.",
  "Enables unique perspectives such as top-down, tracking, and sweeping panoramic shots."
]
            },
        ]
  },  
  {
        id:10,
        service_name:"Event Coverage",
        slug:"event-coverage",
        catregory:"Videography",
        bgColor: "#e8eaf8",
        buttonColor: "#544caf",
        description:"Showcase your event from breathtaking aerial perspectives with our Event Coverage service. Using high-resolution drone cinematography, we capture the atmosphere, scale, and key moments, creating cinematic footage ideal for marketing, documentation, social media, and highlight reels.",
        primaryImageUrl:eventCoverage,
        secondaryImageUrl:"",
        useCases:[
            {
                id:1,
                describe:"Weddings & Personal Events"
            },
            {
                id:2,
                describe:"Sports Events"
            },
            {
                id:3,
                describe:"Concerts & Festivals"
            },
            {
                id:4,
                describe:"Corporate Events"
            },
            {
                id:5,
                describe:"Promotional Material"
            },
            {
                id:4,
                describe:"Live Streaming"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value: [
  "Limited to handheld cameras, tripods, or stationary rigs with a narrower field of view.",
  "Restricted by operator movement and equipment setup.",
  "Higher costs due to additional equipment, cranes, or aerial platforms.",
  "Time-consuming setup that may interrupt event activities.",
  "Crew may need to work at heights or in crowded areas, increasing safety risks.",
  "Can achieve similar image quality but lacks dynamic perspectives and aerial coverage.",
  "Limited viewing angles, resulting in less engaging visual storytelling."
]
},
            {
                id:2,
                catregory:"drones",
               value: [
  "Can capture high-altitude, dynamic, and hard-to-reach perspectives.",
  "Lower production cost compared to helicopter or crane setups.",
  "Quick deployment and repositioning; can easily track moving subjects.",
  "GPS and gimbal stabilization provide precise framing and smooth cinematic shots.",
  "Improves crew safety by reducing the need to work at heights or in hazardous locations.",
  "Enables unique perspectives such as top-down, tracking, and sweeping panoramic shots."
]
            },
        ]
  },  
  {
        id:11,
        service_name:"Real Estate Videography",
        slug:"event-coverage",
        description:"Real Estate Videography captures properties with high-resolution drone imagery, delivering cinematic aerial views, smooth fly-throughs, and detailed top-down perspectives. It showcases the property's location, layout, surroundings, and overall appeal, making it ideal for sales, promotions, and project documentation.",
        primaryImageUrl:realestate,
        catregory:"Videography",
        bgColor: "#e8eaf8",
        buttonColor: "#544caf",
        secondaryImageUrl:"",
        useCases:[
            {
                id:1,
                describe:"Property Marketing"
            },
            {
                id:2,
                describe:"Surrounding Area Coverage"
            },
            {
                id:3,
                describe:"Virtual Tours & 3D Mapping"
            },
            {
                id:4,
                describe:"Progress Monitoring"
            },
            {
                id:5,
                describe:"Promotional Material"
            },
            {
                id:6,
                describe:"Live Streaming"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value: [
  "Limited to handheld cameras, tripods, or stationary rigs with a narrower field of view.",
  "Restricted by operator movement and equipment setup.",
  "Higher costs due to additional equipment, cranes, or aerial platforms.",
  "Time-consuming setup that may interrupt event activities.",
  "Crew may need to work at heights or in crowded areas, increasing safety risks.",
  "Can achieve similar image quality but lacks dynamic perspectives and aerial coverage.",
  "Limited viewing angles, resulting in less engaging visual storytelling."
]
},
            {
                id:2,
                catregory:"drones",
               value: [
  "Can capture high-altitude, dynamic, and hard-to-reach perspectives.",
  "Lower production cost compared to helicopter or crane setups.",
  "Quick deployment and repositioning; can easily track moving subjects.",
  "GPS and gimbal stabilization provide precise framing and smooth cinematic shots.",
  "Improves crew safety by reducing the need to work at heights or in hazardous locations.",
  "Enables unique perspectives such as top-down, tracking, and sweeping panoramic shots."
]
            },
        ]
  },  
  {
        id:12,
        service_name:"Sports & Adventure Videography",
        slug:"sports_adventure_video",
        description:"Sports & Adventure Videography uses high-speed, high-quality drone imaging to capture fast action, dynamic movements, and thrilling perspectives. It delivers cinematic angles, smooth tracking shots, and immersive visuals ideal for events, adventure activities, promotional content, and athlete highlight reels.",
        primaryImageUrl:sports_advanture,
        catregory:"Videography",
        bgColor: "#e8eaf8",
        buttonColor: "#544caf",
        secondaryImageUrl:"",
        useCases:[
            {
                id:1,
                describe:"Live Sport Coverage"
            },
            {
                id:2,
                describe:"Adventure Tourism"
            },
            {
                id:3,
                describe:"Event Promotion"
            },
            {
                id:4,
                describe:"Training & Analysis"
            },
            {
                id:5,
                describe:"Content Creation"
            },
            {
                id:6,
                describe:"Safety Surveillance"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value: [
  "Limited to fixed or ground-level shots; restricted viewing angles.",
  "Requires multiple cameras and operators to cover moving subjects.",
  "Expensive setups for aerial or wide-angle coverage.",
  "Less dynamic visuals; limited depth and coverage.",
  "Crew may face hazards during on-ground or elevated shoots.",
  "Time-consuming repositioning of cameras and equipment.",
  "Limited reach in wide or challenging terrains."
]
},
            {
                id:2,
                catregory:"drones",
               value: [
  "Captures aerial and dynamic shots of players, landscapes, and action sequences.",
  "High maneuverability allows tracking fast-moving subjects in real-time.",
  "Lower cost than cranes, helicopters, or cable cameras.",
  "Reduces the need for crew in risky environments like mountains or water.",
  "Quick setup and redeployment for various shots and camera angles.",
  "Suitable for extreme sports, races, and adventure tourism videos."
]
            },
        ]
  },  
  {
        id:13,
        service_name:"Drone Advertisement",
        slug:"drone_advertisement",
        description:"Advertising with drones delivers high-impact aerial visuals tailored for brand storytelling, campaigns, and digital promotions. It provides engaging cinematic shots, vertical-friendly content, and a complete media library designed for reels, shorts, ads, and online brand visibility.",
        primaryImageUrl:drone_ad,
        catregory:"Videography",
        bgColor: "#e8eaf8",
        buttonColor: "#544caf",
        secondaryImageUrl:"",
        useCases:[
            {
                id:1,
                describe:"Brand Promotion"
            },
            {
                id:2,
                describe:"Event Highlights"
            },
            {
                id:3,
                describe:"Travel & Lifestyle Content"
            },
            {
                id:4,
                describe:"Real Estate & Hospitality Marketing"
            },
            {
                id:5,
                describe:"Product Advertising"
            },
            {
                id:6,
                describe:"Influencer Content Creation"
            },
        ],
        Comparison:[
            {
                id:1,
                catregory:"traditional",
                value: [
  "Limited to fixed or ground-level shots; restricted viewing angles.",
  "Requires multiple cameras and operators to cover moving subjects.",
  "Expensive setups for aerial or wide-angle coverage.",
  "Less dynamic visuals; limited depth and coverage.",
  "Crew may face hazards during on-ground or elevated shoots.",
  "Time-consuming repositioning of cameras and equipment.",
  "Limited reach in wide or challenging terrains."
]
},
            {
                id:2,
                catregory:"drones",
               value: [
  "Captures aerial and dynamic shots of players, landscapes, and action sequences.",
  "High maneuverability allows tracking fast-moving subjects in real-time.",
  "Lower cost than cranes, helicopters, or cable cameras.",
  "Reduces the need for crew in risky environments like mountains or water.",
  "Quick setup and redeployment for various shots and camera angles.",
  "Suitable for extreme sports, races, and adventure tourism videos."
]
            },
        ]
  },
//   {
//         id:14,
//         service_name:"Drone Advertisement",
//         slug:"drone_advertisement",
//         description:"Advertising with drones delivers high-impact aerial visuals tailored for brand storytelling, campaigns, and digital promotions. It provides engaging cinematic shots, vertical-friendly content, and a complete media library designed for reels, shorts, ads, and online brand visibility.",
//         primaryImageUrl:drone_ad,
//         catregory:"Videography",
//         bgColor: "#e8eaf8",
//         buttonColor: "#544caf",
//         secondaryImageUrl:"",
//         useCases:[
//             {
//                 id:1,
//                 describe:"Brand Promotion"
//             },
//             {
//                 id:2,
//                 describe:"Event Highlights"
//             },
//             {
//                 id:3,
//                 describe:"Travel & Lifestyle Content"
//             },
//             {
//                 id:4,
//                 describe:"Real Estate & Hospitality Marketing"
//             },
//             {
//                 id:5,
//                 describe:"Product Advertising"
//             },
//             {
//                 id:6,
//                 describe:"Influencer Content Creation"
//             },
//         ],
//         Comparison:[
//             {
//                 id:1,
//                 catregory:"traditional",
//                 value: [
//   "Limited to fixed or ground-level shots; restricted viewing angles.",
//   "Requires multiple cameras and operators to cover moving subjects.",
//   "Expensive setups for aerial or wide-angle coverage.",
//   "Less dynamic visuals; limited depth and coverage.",
//   "Crew may face hazards during on-ground or elevated shoots.",
//   "Time-consuming repositioning of cameras and equipment.",
//   "Limited reach in wide or challenging terrains."
// ]
// },
//             {
//                 id:2,
//                 catregory:"drones",
//                value: [
//   "Captures aerial and dynamic shots of players, landscapes, and action sequences.",
//   "High maneuverability allows tracking fast-moving subjects in real-time.",
//   "Lower cost than cranes, helicopters, or cable cameras.",
//   "Reduces the need for crew in risky environments like mountains or water.",
//   "Quick setup and redeployment for various shots and camera angles.",
//   "Suitable for extreme sports, races, and adventure tourism videos."
// ]
//             },
//         ]
//   },  
];