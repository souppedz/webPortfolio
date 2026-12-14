// Content based on the supplied CV, repositories, and clarified project roles.
window.PORTFOLIO_PROJECTS = [
  {
    id: "radio",
    number: "01",
    title: "8EH Radio ITB",
    year: "2025",
    category: "Branding & creative direction",
    image: "assets/projects/8eh.jpg",
    alt: "Redesigned 8EH Radio ITB website with a warm yellow radio illustration",
    shape: "notched",
    tilt: -3,
    stack: ["Figma"],
    description:
      "Managing the overall branding of 8EH Radio ITB across visual identity, creative direction, and digital presence.",
    role: "Overall branding & creative direction",
    summary:
      "A broader branding role at ITB’s student radio, connecting its visual identity, creative direction, and digital presence. The website redesign is one part of that work.",
    challenge:
      "Keep the radio’s identity consistent across its creative work and digital touchpoints.",
    approach: [
      "Managed the overall branding of 8EH Radio ITB.",
      "Connected visual identity and creative direction across its digital presence.",
      "Developed website wireframes and high-fidelity prototypes around live-streaming integration.",
    ],
    deliverables: [
      "Branding & creative direction",
      "Digital presence",
      "Website interface & prototypes",
    ],
    group: "other-work",
  },
  {
    id: "sabi",
    number: "02",
    title: "SABI House Management System",
    year: "2025",
    category: "Marketing & systems",
    image: null,
    alt: "Illustrative SABI House occupancy dashboard concept",
    shape: "tag",
    tilt: 2,
    stack: ["Google Workspace", "Apps Script"],
    description:
      "Marketing for SABI House, supported by connected systems for resident data and daily operations.",
    role: "Marketing & systems development",
    summary:
      "Marketing work for SABI House alongside systems I built to connect incoming interest, resident information, and operational reporting.",
    challenge:
      "Connect marketing enquiries with consistent resident and availability data while reducing manual administration.",
    approach: [
      "Built an automated pipeline to centralize and process multi-source resident data.",
      "Connected external calls to action to a unified backend for real-time data ingestion and consistent availability tracking.",
      "Wrote custom Apps Script automations to synchronize data and eliminate manual entry errors.",
      "Designed a scalable analytics dashboard for occupancy metrics and administrative performance.",
    ],
    deliverables: [
      "Marketing support",
      "Connected resident-data pipeline",
      "Apps Script automations",
      "Occupancy dashboard",
    ],
    group: "other-work",
  },
  {
    id: "nimon",
    number: "01",
    title: "Nimon’s Cooked",
    year: "2025",
    category: "Game development",
    image: "assets/projects/nimonz.jpg",
    alt: "Nimon’s Cooked stage-selection screen",
    shape: "waist",
    tilt: -3,
    stack: ["Java", "Swing / AWT", "Gradle"],
    description:
      "A fast-paced cooking game inspired by Overcooked, built around modular Object-Oriented Programming.",
    role: "Team project · game development",
    summary:
      "A Java desktop cooking simulation where players prepare, process, and assemble burger ingredients against the clock.",
    challenge:
      "Keep time-based kitchen gameplay responsive while structuring the game around reusable, modular objects.",
    approach: [
      "Used Java Swing and AWT for the game interface and keyboard-driven interaction.",
      "Applied inheritance, polymorphism, generics, concurrency, and design patterns to organize the game.",
      "Used Gradle to manage the Java application build and test setup.",
    ],
    deliverables: [
      "Cooking simulation game",
      "Keyboard-driven desktop interface",
      "Modular OOP game architecture",
    ],
    group: "informatics",
    repository: "https://github.com/shinjimiami/TUBES-OOP-KEL-N",
  },
  {
    id: "juki",
    number: "02",
    title: "Jurnal Kita (JuKi)",
    year: "2026",
    category: "Productivity app",
    image: "assets/projects/juki.jpg",
    alt: "Jurnal Kita interface with calendar, mood check-in and journal entries",
    shape: "postal",
    tilt: 2,
    stack: ["Java", "JavaFX", "SQLite", "Maven"],
    description:
      "A desktop space for journaling, self-care goals, and mood insights, with search and filtering built in.",
    role: "Registration, search & filtering",
    summary:
      "A JavaFX desktop journaling platform that combines journal entries, self-care goals, activity calendars, and emotion visualizations.",
    challenge:
      "Help users record and find journal entries while making their self-care routines and mood patterns easier to follow.",
    approach: [
      "Contributed registration and search flows, including the registration form, entry list, search view, and search-filter model.",
      "Integrated the desktop interface with SQLite through JDBC.",
      "Worked within a modular JavaFX application organized into models, views, controllers, and helpers.",
    ],
    deliverables: [
      "Registration flow",
      "Entry listing & search interface",
      "Search and filtering logic",
    ],
    group: "informatics",
    repository: "https://github.com/anisaalhaqi/IF2050-2026-K02-G02-JuKi",
  },
  {
    id: "coffee",
    number: "03",
    title: "Sorting Coffee System",
    year: "2026",
    category: "IoT & automation",
    image: "assets/projects/sos.jpg",
    alt: "Coffee sorting dashboard showing sorting results and bean-colour data",
    shape: "admit",
    tilt: -2,
    stack: ["ESP8266", "TCS3200", "MQTT", "ThingsBoard", "HTML / CSS / JS"],
    description:
      "Color-based coffee-cherry sorting, connected to cloud monitoring and a live dashboard.",
    role: "Team project · IoT & monitoring",
    summary:
      "An IoT coffee-fruit sorting project using an ESP8266 NodeMCU, a color sensor, servo routing, and cloud-based monitoring.",
    challenge:
      "Connect physical color-based sorting with live data so sorting categories and trends can be monitored remotely.",
    approach: [
      "Combined an ESP8266 NodeMCU and TCS3200 RGB color sensor with SG90 servo routing.",
      "Used MQTT ingestion and ThingsBoard widgets for real-time monitoring.",
      "Presented the circuit through a Wokwi simulation and the dashboard through a web interface built with HTML, CSS, and JavaScript.",
    ],
    deliverables: [
      "Color-based sorting concept",
      "Wokwi circuit simulation",
      "ThingsBoard dashboard & web interface",
    ],
    group: "informatics",
    repository: "https://github.com/souppedz/SortingCoffeeSystem",
  },
];
