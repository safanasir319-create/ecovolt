const ROLES = Object.freeze({
  USER: "user",
  AUDITOR: "auditor",
  ADMIN: "admin",
});

const ALL_ROLES = Object.values(ROLES);

const ELECTRICITY_PROVIDERS = [
  "K-Electric",
  "LESCO",
  "IESCO",
  "MEPCO",
  "PESCO",
  "FESCO",
  "GEPCO",
  "HESCO",
  "SEPCO",
  "QESCO",
];

const APPLIANCE_CATEGORIES = [
  "Cooling",
  "Heating",
  "Kitchen",
  "Lighting",
  "Laundry",
  "Water",
  "Entertainment",
  "Office",
  "Other",
];

// A starter reference library of common Pakistani household appliances with
// typical wattage ranges, used to pre-fill the appliance form and to ground
// the AI advisor / rule-based fallback with realistic numbers.
const APPLIANCE_REFERENCE_LIBRARY = [
  { name: "Ceiling Fan", category: "Cooling", typicalWattage: 75 },
  { name: "Split AC (1 Ton, Inverter)", category: "Cooling", typicalWattage: 900 },
  { name: "Split AC (1.5 Ton, Non-Inverter)", category: "Cooling", typicalWattage: 1800 },
  { name: "Refrigerator", category: "Kitchen", typicalWattage: 150 },
  { name: "Deep Freezer", category: "Kitchen", typicalWattage: 200 },
  { name: "LED Bulb", category: "Lighting", typicalWattage: 9 },
  { name: "Tube Light (LED)", category: "Lighting", typicalWattage: 20 },
  { name: "Water Pump (Motor)", category: "Water", typicalWattage: 750 },
  { name: "Washing Machine", category: "Laundry", typicalWattage: 400 },
  { name: "Iron", category: "Laundry", typicalWattage: 1000 },
  { name: "LED TV (43-inch)", category: "Entertainment", typicalWattage: 80 },
  { name: "Microwave Oven", category: "Kitchen", typicalWattage: 1200 },
  { name: "Electric Heater / Room Heater", category: "Heating", typicalWattage: 1500 },
  { name: "Instant/Electric Geyser", category: "Water", typicalWattage: 3000 },
  { name: "Desktop Computer", category: "Office", typicalWattage: 200 },
  { name: "Laptop", category: "Office", typicalWattage: 65 },
  { name: "Router/Modem", category: "Office", typicalWattage: 10 },
  { name: "Air Cooler", category: "Cooling", typicalWattage: 200 },
];

module.exports = {
  ROLES,
  ALL_ROLES,
  ELECTRICITY_PROVIDERS,
  APPLIANCE_CATEGORIES,
  APPLIANCE_REFERENCE_LIBRARY,
};
