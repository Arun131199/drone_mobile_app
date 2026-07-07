import aerialImgOne from "../../assets/courseImages/aerial_photo_img_1-opt.jpg";
import aerialImgTwo from "../../assets/courseImages/aerial_cini_primary-opt.jpg";
import cardImage from "../../assets/courseImages/Aerial_Photography_img-opt.jpg";
import aerialCardImg from "../../assets/courseImages/aerial_cini_primary-opt.jpg";
import basicCard from "../../assets/courseImages/basic_uav-opt.jpg";
import basic_uav_primary from "../../assets/courseImages/basics_uav_one-opt.jpg";
import sprayingCard from "../../assets/courseImages/agricultural_spary_card-opt.jpg";
import spraying_primary from "../../assets/courseImages/spray-secondary-opt.jpg";
import mappingCard from "../../assets/courseImages/mapping_primry-opt.jpg"
import mapping_primary from "../../assets/courseImages/mapping_primry-opt.jpg";
import aerialCini_primary from "../../assets/courseImages/aerial_cini_primary-opt.jpg";
import aerialCini_secondary from "../../assets/courseImages/aerial_cini_primary-opt.jpg";
import surveillence_card from "../../assets/courseImages/surveillance_cardjpg-opt.jpg";
import surveillence_primary from "../../assets/courseImages/surveillance_primary-opt.jpg";


export const courseData = [
    {
        id:"CRSOO1",
        slug:"aerial-photography",
        courseName: "AERIAL PHOTOGRAPHY ",
        primaryTitile: "Technique of photographing the Earth's surface",
        description:
            "An aerial photography course teaches the techniques and skills needed to capture stunning images from above using drones, planes, or helicopters. It covers topics like equipment selection, flight safety, camera settings, composition, and post-processing. Students learn about the unique challenges of aerial shooting, such as lighting, altitude, and motion, and how to use these elements to create impactful photos. The course is ideal for photographers looking to expand their skills, as well as professionals in fields like real estate, surveying, and media production.",

        primaryImage:aerialImgTwo,
        cardImg:cardImage,

        secondaryImage:aerialImgOne ,

        courseSchedule: {
            duration: 5,
            schedule: [
               {
                 scheduleTopic: "Instroduction to Aerial Photography",
                days: "Day 1",
                topics: [
                    "Overview of aerial photography",
                    "History and applications (real estate, film, mapping, etc.)",
                    "Types of aerial photography (drone, helicopter, airplane)",
                    "Safety and legal considerations (FAA rules, permits, no-fly zones)",
                    "Basic camera gear and drones used in aerial photography",
                ],
               },
               {
                 scheduleTopic: "Drone Technology and Camera Sysytems",
                days: "Day 2",
                topics: [
                    "Introduction to drone technology",
                    "Understanding drone controls and navigation",
                    "Pre-flight checks and maintenance",
                    "Basic flight maneuvers and controlling camera movement",
                    "Using drone apps and software for planning flights",
"Exposure triangle: ISO, shutter speed, aperture for aerial conditions",
"White balance, focus, and resolution for aerial shots",
 "Choosing the right lens and focal length for different subjects"
                ],
               },
               {
                 scheduleTopic: "Composition and Framing Techniques",
                days: "Day 3",
                topics: [
                    "Rule of thirds, leading lines, symmetry from an aerial perspective",
                    "Creating depth and dimension in aerial shots",
                    "Framing large landscapes and architecture from the air",
                    "Subject positioning and how altitude affects composition",
                    "Use of patterns and textures visible from above",
                ],
               },
               {
                 scheduleTopic: "Advanced Aerial Photography Techniques",
                days: "Day 4",
                topics: [
                    "Panoramic and wide-angle aerial shots",
                    "Shooting in different weather conditions (e.g., wind, clouds, golden hour)",
                    "HDR (High Dynamic Range) for aerial shots",
                    "Long exposure techniques from the air (e.g., light trails, flowing water)",
                    "Using filters (ND, polarizers) in aerial photography",
                ],
               },
               {
                 scheduleTopic: "Post-Processing and Editing",
                days: "Day 5",
                topics: [
                    "Overview of aerial photography",
                    "History and applications (real estate, film, mapping, etc.)",
                    "Types of aerial photography (drone, helicopter, airplane)",
                    "Safety and legal considerations (FAA rules, permits, no-fly zones)",
                    "Basic camera gear and drones used in aerial photography",
                ],
               },
               {
                 scheduleTopic: "Planing and Execution",
                days: "Day 6",
                topics: [
                    "Importing and organizing your photos",
                    "Basic edits (crop, exposure, contrast, color correction)",
                    "Advanced techniques (stitching panoramas, removing distortion)",
                    "Software tools (Adobe Lightroom, Photoshop, Drone-specific software)",
                    "Exporting images for print, web, and social media",
                ],
               },
               {
                 scheduleTopic: "Aerial Photography Projects and Final Review",
                days: "Day 7",
                topics: [
                    "Students’ hands-on aerial photography project (fieldwork)",
                    "Analyzing and critiquing their work",
                    "Tips for building a portfolio",
                    "Discussion on aerial videography (if relevant)",
                    "Industry trends and future of aerial photography",
                ],
               },
            ],
        },

        help: [
            {
                id:1,
            typeHelp: "Call Support",
            contact: "+91 81229 51507",
        },
        {
            id:2,
            typeHelp:"Email Support",
            contact:"info@vayuratha.com",
        }
        ],

        ratings: 4.8,
    },
    {
        id:"CRSOO2",
        slug:"aerial-cinematography",
        courseName: "AERIAL CINEMATOGRAPHY",
        primaryTitile: "Revolutionized the art of filmmaking innovation",
        description:
            "A course in aerial cinematography provides students with the skills and knowledge needed to capture stunning footage from above using drones or other aerial platforms. It covers the technical aspects of operating drones, understanding camera settings, and mastering flight techniques, as well as the creative elements of composition, framing, and storytelling from an aerial perspective. Students also learn about legal regulations, safety protocols, and post-production workflows to enhance and edit aerial footage, making the course ideal for aspiring filmmakers, photographers, and media professionals interested in expanding their visual storytelling toolkit.",
            cardImg:aerialCardImg,
        primaryImage:aerialCini_primary,

        secondaryImage:aerialCini_secondary,

         courseSchedule: {
            duration: 5,
            schedule: [
               {
                 scheduleTopic: "Introduction to Aerial Cinematography",
                days: "Day 1",
                topics: [
                    "Overview of Aerial Cinematography: History, evolution, and modern trends",
                    "Types of Aerial Platforms: Drones, helicopters, cranes, and other aerial vehicles",
                    "Safety and Regulations: Flight rules, drone registration, and legal considerations",
                    "Safety and legal considerations (FAA rules, permits, no-fly zones)",
                    "Basic Drone Operation: Getting familiar with controls, take-off, and landing"
                ],
               },
               {
                 scheduleTopic: "Understanding Drone Technology",
                days: "Day 2",
                topics: [
                    "Drone Components and Terminology: Gimbals, propellers, controllers, cameras, and GPS systems",
                    "Flight Dynamics and Stability: How drones stay airborne and navigate",
                    "Battery Management: Flight time optimization, charging, and safety practices",
                    "Camera Settings: Understanding frame rates, resolution, exposure, and filters",
                ],
               },
               {
                 scheduleTopic: "Pre-Production Planning",
                days: "Day 3",
                topics: [
                    "Storyboarding and Shot Composition: Planning aerial shots within a narrative",
                    "Location Scouting: Factors to consider for aerial shooting (light, wind, obstacles)",
                    "Weather Considerations: Understanding weather patterns and their effects on aerial footage",
                    "Flight Path Planning: Using mapping tools and apps to pre-plan drone routes",
                ],
               },
               {
                 scheduleTopic: "Aerial Cinematography Techniques",
                days: "Day 4",
                topics: [
                    "Types of Shots: Panning, tracking, orbiting, reveals, and dynamic camera movements",
                    "Advanced Drone Maneuvers: Combining multiple movements for complex shots",
                    "Depth and Scale: Capturing wide landscapes, urban areas, or tight spaces with a drone",
                    "Using Gimbal for Stability: Techniques for smooth footage in motion",
                ],
               },
               {
                 scheduleTopic: "Practical Aerial Filming",
                days: "Day 5",
                topics: [
                    "On-Field Flight Practice: Piloting drones with safety, mastering maneuvers, and filming",
                    "Capturing Different Environments: Shooting nature, architecture, urban, and action scenes",
                    "Adapting to Changing Conditions: Handling wind, sunlight, and sudden environmental changes",
                    "Multiple Takes for Perfection: Repeating shots for variety and choosing the best angles",
                ],
               },
               {
                 scheduleTopic: "Post-Production in Aerial Cinematography",
                days: "Day 6",
                topics: [
                    "Importing and Organizing Footage: Workflow for handling drone footage",
                    "Basic Editing Techniques: Cutting, color correction, and stabilization of aerial shots",
                    "Advanced Editing: Transitions, adding effects, and syncing aerial shots with ground footage",
                    "Sound and Music for Aerial Shots: Choosing appropriate soundscapes to complement visuals",
                ],
               },
               {
                 scheduleTopic: "Creative Applications and Industry Trends",
                days: "Day 7",
                topics: [
                    "Innovative Uses of Aerial Footage: Film, real estate, commercials, documentaries, and sports",
                    "Future of Aerial Cinematography: Autonomous drones, AI tracking, and cinematic trends",
                    "Showcase of Student Work: Reviewing and critiquing aerial footage created during the course",
                    "Final Q&A and Career Paths: Opportunities in aerial filmmaking and drone operation",
                ],
               },
            ],
        },

        help: [
            {
                id:1,
            typeHelp: "Call Support",
            contact: "+91 81229 51507",
        },
        {
            id:2,
            typeHelp:"Email Support",
            contact:"info@vayuratha.com",
        }
        ],

        ratings: 4.9,
    },
    {
        id:"CRSOO3",
        slug:"uav-basic-course",
        courseName: "UAV BASICS COURSE",
        primaryTitile: "Industry Ready Drone Pilot Certification",
        description:
            "A basic UAV (Unmanned Aerial Vehicle) course introduces students to the fundamental concepts of drone technology, covering key topics such as the design, operation, and control of UAV systems. The course typically explores various types of UAVs, flight mechanics, and the principles of aerodynamics that allow drones to operate. Additionally, students learn about navigation systems, sensors, payloads, and regulatory frameworks governing UAV usage. Practical applications, safety protocols, and hands-on training with flight simulations or real drones are often included to provide a comprehensive understanding of UAV technology.UAVs come in various forms and sizes, from small quadcopters for personal use to large, fixed-wing aircraft for military or commercial purposes. Their capabilities have grown with advancements in sensor technologies, communication systems, and software, allowing them to be used in areas such as aerial photography, precision agriculture, infrastructure inspection, and environmental monitoring",
        primaryImage:basic_uav_primary,
        cardImg:basicCard,
        courseSchedule: {
            duration: 7,
            schedule: [
               {
                 scheduleTopic: "Introduction to UAVs",
                days: "Day 1",
                topics: [
                    "What is a UAV?: Definition, purpose, and evolution of UAV technology.",
                    "Types of UAVs: Fixed-wing, rotary-wing (multi-copters), hybrid designs.",
                    "Key Components of a UAV: Airframe, propulsion system, avionics, sensors, and ground control stations.",
                    "History of UAVs: Early developments, military use, and evolution into commercial and civilian sectors.",
                ],
               },
               {
                 scheduleTopic: "UAV Classifications and Regulations",
                days: "Day 2",
                topics: [
                    "Classification of UAVs: Based on size, range, endurance, and use (e.g., nano, micro, small, medium, large).",
                    "UAV Regulations: International standards, airspace classifications, and local laws (FAA, EASA, etc.).",
                    "Flight Permissions and Licenses: Requirements for hobbyists, professionals, and commercial UAV operators.",
                ],
               },
               {
                 scheduleTopic: "UAV Aerodynamics and Flight Principles",
                days: "Day 3",
                topics: [
                    "Basic Principles of Flight: Lift, drag, thrust, and weight.",
                    "UAV Flight Dynamics: How UAVs maintain balance, stability, and control in the air",
                    "Control Surfaces and Mechanisms: Ailerons, elevators, rudders, and rotors in UAVs.",
                    "Flight Modes: Manual, semi-autonomous, and fully autonomous operations",
                ],
               },
               {
                 scheduleTopic: "UAV Components and Systems",
                days: "Day 4",
                topics: [
                    "Propulsion Systems: Electric motors, gas-powered engines, and hybrid systems.",
                    "Battery Technologies: Lithium-ion, Lithium-polymer, and other types of power sources",
                    "Sensors and Payloads: Cameras, GPS, IMUs (Inertial Measurement Units), barometers, and LiDAR",
                    "Onboard and Ground Control Systems: Flight controllers, communication systems, and data links.",
                ],
               },
               {
                 scheduleTopic: "UAV Assembly and Pre-Flight Checks",
                days: "Day 5",
                topics: [
                    "Basic UAV Assembly: Step-by-step guide to building a basic quadcopter or fixed-wing UAV.",
                    "Pre-Flight Procedures: Hardware checks, calibration of sensors, and safety precautions.",
                    "Understanding Flight Controllers: Role of autopilots, firmware, and mission planning software.",
                ],
               },
               {
                 scheduleTopic: "UAV Operations and Flight Planning",
                days: "Day 6",
                topics: [
                    "Mission Planning: Understanding how to plan a UAV flight, including waypoints, altitude settings, and no-fly zones.",
                    "Flight Execution: Real-time operation of a UAV, using a remote control or ground control station.",
                    "Handling Emergency Scenarios: Loss of GPS signal, battery failure, and manual control takeover.",
                ],
               },
               {
                 scheduleTopic: "UAV Applications and Future Trends",
                days: "Day 7",
                topics: [
                    "Applications of UAVs: Aerial photography, agriculture, delivery services, surveying, search and rescue, etc.",
                    "Future of UAVs: Swarm technology, AI integration, BVLOS (Beyond Visual Line of Sight) operations, and autonomous UAVs.",
                    "Ethical and Privacy Concerns: Responsible UAV usage, data privacy, and UAV security.",
                ],
               },
            ],
        },

        help: [
            {
                id:1,
            typeHelp: "Call Support",
            contact: "+91 81229 51507",
        },
        {
            id:2,
            typeHelp:"Email Support",
            contact:"info@vayuratha.com",
        }
        ],

        ratings: 5,
    },
    {
        id:"CRSOO4",
        slug:"agricultural-spraying",
        courseName: "Agricultural Spraying",
        primaryTitile: "Help to reduce environmental impact",
        description:
            "In recent years, agricultural practices have been transformed by drone-based spraying systems. Equipped with advanced sensors, these drones offer efficient and precise pesticide, herbicide, and fertilizer application over large areas. This technology enables farmers to manage crops more effectively, reducing chemical waste and environmental impact.Drones target specific field areas with accuracy, optimizing resource use and promoting healthier crops. They also save time and labor, improving yields. As global food demand increases, drone spraying provides a sustainable, scalable solution for enhancing productivity in modern agriculture.",
        primaryImage:spraying_primary,
        cardImg:sprayingCard,
        courseSchedule: {
            duration: 5,
            schedule: [
               {
                 scheduleTopic: "Introduction to Agricultural Spraying",
                days: "Day 1",
                topics: [
                    "Overview of agricultural spraying and its importance in modern farming.",
                    "Types of spraying applications: pesticides, herbicides, fungicides, fertilizers.",
                    "Benefits and risks of agricultural spraying.",
                    "Environmental impacts and mitigation strategies.",
                    "Introduction to spray equipment: Types and components."
                ],
               },
               {
                 scheduleTopic: "Types of Spraying Equipment and Technologies",
                days: "Day 2",
                topics: [
                    "Types of sprayers: handheld, backpack, tractor-mounted, aerial (drones, planes).",
                    "Detailed overview of sprayer parts: nozzles, tanks, pumps, booms.",
                    "Innovations in spraying technology: precision agriculture and smart sprayers.",
                    "Selection of appropriate sprayers for different crops and applications."
                ],
               },
               {
                 scheduleTopic: "Pesticides, Herbicides, and Fertilizers: Chemistry and Application",
                days: "Day 3",
                topics: [
                    "Types of pesticides, herbicides, and fungicides commonly used in agriculture.",
                    "Understanding the chemistry and formulations of agrochemicals.",
                    "Correct application rates and their impact on efficacy.",
                    "Legal considerations and regulations governing the use of chemicals.",
                ],
               },
               {
                 scheduleTopic: "Calibration and Maintenance of Sprayers",
                days: "Day 4",
                topics: [
                    "Sprayer calibration methods to ensure accurate application rates.",
                    "Importance of nozzle selection and spray patterns.",
                    "Routine maintenance and troubleshooting of spraying equipment",
                    "Cleaning and storing spraying equipment properly after use",
                ],
               },
               {
                 scheduleTopic: "Safety in Agricultural Spraying",
                days: "Day 5",
                topics: [
                    "Personal protective equipment (PPE) and safety measures for operators.",
                    "Safe handling, mixing, and storage of chemicals.",
                    "Risk assessment: Hazards to humans, wildlife, and the environment.",
                    "Emergency response to chemical exposure or spills."
                ],
               },
               {
                 scheduleTopic: "Drift Management and Environmental Considerations  ",
                days: "Day 6",
                topics: [
                    "Understanding spray drift and its causes (wind, temperature, etc.).",
                    "Understanding spray drift and its causes (wind, temperature, etc.).",
                    "Impact of spraying on non-target organisms and surrounding ecosystems.",
                    "Best practices for sustainable spraying to reduce environmental impact."
                ],
               },
               {
                 scheduleTopic: "Sustainable spraying to reduce environmental impact.",
                days: "Day 7",
                topics: [
                    "Hands-on training on using different types of sprayers (manual, tractor-mounted, drones).",
                    "Field calibration exercises and spray monitoring.",
                    "Data collection for precision spraying: GPS, drones, and sensors.",
                    "Q&A and final wrap-up discussion on best practices and future trends in agricultural spraying."
                ],
               },
            ],
        },

        help: [
            {
                id:1,
            typeHelp: "Call Support",
            contact: "+91 81229 51507",
        },
        {
            id:2,
            typeHelp:"Email Support",
            contact:"info@vayuratha.com",
        }
        ],

        ratings: 5,
    },
    {
        id:"CRSOO5",
        slug:"aerial-surveillance",
        courseName: "Aerial Surveillance",
        primaryTitile: "The sky is not the limit; it’s the vantage point",
        description:
            "Aerial surveillance involves the use of aircraft, drones, or satellites to monitor, observe, and collect data over vast areas from the air. It provides a powerful tool for real-time or recorded monitoring of landscapes, infrastructure, and activities, enabling applications in areas such as security, environmental monitoring, disaster management, and military operations. By using advanced sensors such as high-resolution cameras, infrared, and LiDAR, aerial surveillance allows for the detailed observation of terrain, movement, and changes over time, often covering areas inaccessible or impractical to monitor from the ground. With the growing capabilities of UAVs and real-time data transmission, aerial surveillance has become an integral component of modern monitoring and decision-making processes.",
        primaryImage:surveillence_primary,
        cardImg:surveillence_card,
        courseSchedule: {
            duration: 7,
            schedule: [
               {
                 scheduleTopic: "Introduction to Aerial Surveying",
                days: "Day 1",
                topics: [
                    "Overview of Aerial Surveying: Definition, history, and applications",
                    "Types of Aerial Surveying: Photogrammetry, LiDAR, Remote Sensing, UAV-based, and Manned Aircraft",
                    "Surveying Platforms: UAVs (Drones), Manned Aircraft, Satellites",
                    "Industry Applications: Agriculture, Forestry, Construction, Mining, Environmental Monitoring",
                ],
               },
               {
                 scheduleTopic: "Basics of Remote Sensing and Photogrammetry",
                days: "Day 2",
                topics: [
                    "Introduction to Remote Sensing: Electromagnetic spectrum, sensors, and platforms",
                    "Photogrammetry: Principles, types (Vertical, Oblique, Stereo), and techniques",
                    "Orthophotography: Creating orthoimages and their applications",
                    "Camera and Sensor Specifications:Resolution, focal length, field of view"
                ],
               },
               {
                 scheduleTopic: "LiDAR Technology in Aerial Surveying",
                days: "Day 3",
                topics: [
                    "Basics of LiDAR: What is LiDAR, how it works",
                    "Types of LiDAR Systems:Airborne, terrestrial, and mobile",
                    "Data Acquisition with LiDAR:Scanning methods, flight planning",
                ],
               },
               {
                 scheduleTopic: "UAV (Drone) Surveying Techniques",
                days: "Day 4",
                topics: [
                    "Introduction to UAV Technology for Surveying",
                    "Flight Planning and Data Collection: Software tools and best practices",
                    "UAV Sensors: Multispectral, thermal, and RGB cameras, LiDAR systems",
                    "Regulations and Safety Considerations:Airspace, legal, and environmental factors",
                ],
               },
               {
                 scheduleTopic: "Data Processing and Analysis",
                days: "Day 5",
                topics: [
                    "hotogrammetry Software:Agisoft, Pix4D, DroneDeploy",
                    "LiDAR Data Processing:Point cloud processing, classification, DEM/DTM generation",
                    "Georeferencing and Orthorectification: Making accurate spatial data",
                    "Data Interpretation and Analysis:Creating maps, 3D models, and extracting meaningful data"
                ],
               },
               {
                 scheduleTopic: "GIS Integration in Aerial Surveying",
                days: "Day 6",
                topics: [
                    "GIS Basics:Introduction to Geographic Information Systems",
                    "Integration of Aerial Survey Data into GIS",
                    "Map Production and Visualization:Creating visual outputs, contour maps, heat maps",
                    "Data Management and Storage:Handling large datasets efficiently"
                ],
               },
               {
                 scheduleTopic: "Applications, Case Studies, and Future Trends",
                days: "Day 7",
                topics: [
                    "Case Studies:Real-world examples of aerial surveying projects (agriculture, construction, urban planning)",
                    "Emerging Trends:AI and machine learning in aerial surveying, autonomous UAV systems",
                    "Challenges and Limitations:Weather, data accuracy, regulations",
                    "Future of Aerial Surveying: Advancements in sensor technology, edge computing, and industry growth"
                ],
               },
            ],
        },

       help: [
            {
                id:1,
            typeHelp: "Call Support",
            contact: "+91 81229 51507",
        },
        {
            id:2,
            typeHelp:"Email Support",
            contact:"info@vayuratha.com",
        }
        ],

        ratings: 5,
    },
    {
        id:"CRSOO6",
        slug:"aerial-mapping",
        courseName: "Aerial Mapping",
        primaryTitile: "Mapping from above reveals the patterns of the world",
        description:
            "Aerial surveillance involves the use of aircraft, drones, or satellites to monitor, observe, and collect data over vast areas from the air. It provides a powerful tool for real-time or recorded monitoring of landscapes, infrastructure, and activities, enabling applications in areas such as security, environmental monitoring, disaster management, and military operations. By using advanced sensors such as high-resolution cameras, infrared, and LiDAR, aerial surveillance allows for the detailed observation of terrain, movement, and changes over time, often covering areas inaccessible or impractical to monitor from the ground. With the growing capabilities of UAVs and real-time data transmission, aerial surveillance has become an integral component of modern monitoring and decision-making processes.",
        primaryImage:mapping_primary,
        cardImg:mappingCard,
        courseSchedule: {
            duration: 7,
            schedule: [
               {
                 scheduleTopic: "Introduction to Aerial Mapping",
                days: "Day 1",
                topics: [
                    "What is Aerial Mapping? Definition, history, and applications.",
                    "Types of Aerial Mapping : Photogrammetry, LiDAR, Satellite Imaging.",
                    "Aerial Platforms: Drones, aircraft, satellites.",
                    "Regulations and Safety: Legal considerations and best practices for aerial operations.",
                ],
               },
               {
                 scheduleTopic: "Basics of Geographic Information Systems (GIS)",
                days: "Day 2",
                topics: [
                    "Introduction to GIS: Overview and relevance to aerial mapping.",
                    "Coordinate Systems & Projections : Understanding spatial data and location accuracy.",
                    " GIS Software Tools: Introduction to popular tools (e.g., QGIS, ArcGIS)",
                ],
               },
               {
                 scheduleTopic: "Drone Technology & Sensors",
                days: "Day 3",
                topics: [
                    "Drone Hardware for Mapping : Types of drones and cameras used for mapping.",
                    "Sensors in Aerial Mapping:RGB, Multispectral, Hyperspectral, LiDAR sensors.",
                    "Flight Planning and Automation: Planning efficient drone flights using software.",
                ],
               },
               {
                 scheduleTopic: "Photogrammetry Fundamentals",
                days: "Day 4",
                topics: [
                    "Introduction to Photogrammetry: Principles, techniques, and workflow.",
                    "Capturing Data : Best practices for collecting high-quality imagery",
                    "Post-Processing :Stitching images to create 2D maps (orthomosaics).",
                ],
               },
               {
                 scheduleTopic: "LiDAR in Aerial Mapping",
                days: "Day 5",
                topics: [
                    "Introduction to LiDAR:How it works and applications.",
                    "Data Collection & Processing:Creating accurate 3D models and Digital Elevation Models (DEM).",
                    "Comparing LiDAR and Photogrammetry: When to use which technique",
                ],
               },
               {
                 scheduleTopic: "Data Analysis and Interpretation",
                days: "Day 6",
                topics: [
                    "Analyzing Aerial Maps:Terrain analysis, feature extraction, and land use",
                    "Digital Elevation Models (DEM): Creating and interpreting DEMs.",
                    "Mapping Accuracy :Factors affecting precision and accuracy in aerial mapping.",
                ],
               },
               {
                 scheduleTopic: "Applications and Future Trends",
                days: "Day 7",
                topics: [
                    "Applications of Aerial Mapping:Agriculture, construction, environmental monitoring, disaster management.",
                    "Case Studies: Real-world examples and projects",
                    "Future Trends :AI, machine learning in mapping, autonomous aerial systems, and emerging technologies.",
                ],
               },
            ],
        },

       help: [
            {
                id:1,
            typeHelp: "Call Support",
            contact: "+91 81229 51507",
        },
        {
            id:2,
            typeHelp:"Email Support",
            contact:"info@vayuratha.com",
        }
        ],

        ratings: 5,
    },
];

export const onlinePrograms = [
  {
    id:1,
    slug:"basic-live-program",
    title: "Basic Live Program",
    price: "₹999",
    features: [
      "Live Classes",
      "Notes",
      "Certificate",
    ],
  },
  {
    id:2,
    title: "Professional Program",
    slug:"professional-program",
    price: "₹3,999",
    popular: true,
    features: [
      "Live Classes",
      "6 Months Recordings",
      "Notes",
      "Certificate",
      "Projects",
    ],
  },
  {
    id:3,
    slug:"industry_ready_program",
    title: "Industry Ready Program",
    price: "₹6,999",
    features: [
      "All Modules",
      "Projects",
      "Career Guidance",
      "Internship Support",
    ],
  },
  {
    id:4,
    slug:"drone-entrepreneur-program",
    title: "Drone Entrepreneur Program",
    price: "₹9,999",
    features: [
      "All Modules",
      "Business Mentorship",
      "Startup Templates",
      "Funding Guidance",
      "3 Months Support",
    ],
  },
];
