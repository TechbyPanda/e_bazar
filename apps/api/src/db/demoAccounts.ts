// The people and stores of the demo shop. All made up; the same ids every time, so their orders survive a re-seed.

const id = (number: number) => number.toString(16).padStart(24, "0");
const DAY_MS = 24 * 60 * 60 * 1000;

const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);

export const DEMO_STORES = [
  { _id: id(0x02), name: "Mumbai", isActive: true },
  { _id: id(0x03), name: "Delhi", isActive: true },
  { _id: id(0x04), name: "Bengaluru", isActive: true },
  // Turned off, but its old sales still count.
  { _id: id(0x05), name: "Pune", isActive: false },
];

function customer(number: number, name: string, email: string, phone: string, address: string) {
  // Everyone joined before the first demo order.
  return { _id: id(number), name, email, phone, address, createdAt: daysAgo(90 + number) };
}

export const DEMO_CUSTOMERS = [
  customer(
    0x01,
    "Asha Verma",
    "asha@example.com",
    "9876543210",
    "12 MG Road, Indiranagar, Bengaluru 560038",
  ),
  customer(0x11, "Ravi Kumar", "ravi@example.com", "9876500011", "4 Park Street, Kolkata 700016"),
  customer(
    0x12,
    "Meera Iyer",
    "meera@example.com",
    "9876500012",
    "88 Luz Church Road, Mylapore, Chennai 600004",
  ),
  customer(0x13, "Arjun Nair", "arjun@example.com", "9876500013", "7 Marine Drive, Kochi 682031"),
  customer(
    0x14,
    "Fatima Khan",
    "fatima@example.com",
    "9876500014",
    "21 Banjara Hills, Hyderabad 500034",
  ),
  customer(
    0x15,
    "Daniel D'Souza",
    "daniel@example.com",
    "9876500015",
    "3 Hill Road, Bandra West, Mumbai 400050",
  ),
  customer(
    0x16,
    "Priya Reddy",
    "priya@example.com",
    "9876500016",
    "56 Jubilee Hills, Hyderabad 500033",
  ),
  customer(0x17, "Karan Singh", "karan@example.com", "9876500017", "9 Mall Road, Amritsar 143001"),
  customer(
    0x18,
    "Neha Joshi",
    "neha@example.com",
    "9876500018",
    "14 FC Road, Shivajinagar, Pune 411005",
  ),
  // Has an account, but hasn't bought anything yet.
  customer(
    0x19,
    "Vikram Patel",
    "vikram@example.com",
    "9876500019",
    "30 CG Road, Ahmedabad 380009",
  ),
];

export const DEMO_STORE_LOGINS = DEMO_STORES.map((store, index) => ({
  _id: id(0x21 + index),
  name: store.name,
  email: `${store.name.toLowerCase()}@example.com`,
  role: "STORE_STAFF" as const,
  storeId: store._id,
  isDisabled: !store.isActive,
}));

export const DEMO_OFFICE = [
  { _id: id(0x31), name: "Demo Admin", email: "admin@example.com", role: "ADMIN" as const },
  { _id: id(0x32), name: "Second Admin", email: "admin2@example.com", role: "ADMIN" as const },
  {
    _id: id(0x33),
    name: "Demo Analyst",
    email: "analytics@example.com",
    role: "ANALYTICS" as const,
  },
  {
    _id: id(0x34),
    name: "Second Analyst",
    email: "analytics2@example.com",
    role: "ANALYTICS" as const,
  },
];

export const DEMO_ACCOUNTS = [...DEMO_CUSTOMERS, ...DEMO_STORE_LOGINS, ...DEMO_OFFICE];

// Being served right now, so the walk-ins page isn't empty after signing in as Mumbai.
export const DEMO_WALK_INS = [
  { _id: id(0x41), storeId: id(0x02), name: "Rohan Gupta", phone: "9876500041" },
  { _id: id(0x42), storeId: id(0x02), name: "Sunita Rao", phone: "9876500042" },
];
