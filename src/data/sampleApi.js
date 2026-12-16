// ---------------------------------------------------------------------------
// SAMPLE API DATA
// Shown ONLY when a real API request fails (server asleep, offline, CORS...),
// so pages stay explorable. It mirrors the shape of each service in
// config.js API_SERVICES. The UI labels it clearly as sample data, and it is
// never written back to any server.
// ---------------------------------------------------------------------------
const DAY = 86400000;
const ago = (d) => new Date(Date.now() - d * DAY).toISOString();

const coaches = [
  ["Omar", "Hassan", "Powerlifting", 8, "Male", 34, true],
  ["Sara", "Nabil", "Yoga & Mobility", 6, "Female", 29, true],
  ["Nour", "Adel", "CrossFit", 5, "Female", 31, true],
  ["Karim", "Fouad", "Bodybuilding", 10, "Male", 38, false],
  ["Mona", "Samy", "Cardio & HIIT", 4, "Female", 27, true],
  ["Youssef", "Tarek", "Boxing", 7, "Male", 33, true],
].map((c, i) => ({
  _id: `sample-coach-${i + 1}`,
  name: { first_name: c[0], last_name: c[1] },
  profile_Image: "",
  specialization: c[2],
  experience_years: c[3],
  gender: c[4],
  age: c[5],
  is_verified: c[6],
  email: `${c[0]}.${c[1]}@anubis-sample.test`.toLowerCase(),
  phone: "+20 100 000 00" + (10 + i),
}));

const plans = [
  [
    "Monthly Basic",
    400,
    30,
    0,
    ["Gym floor access", "Locker room", "1 fitness assessment"],
  ],
  [
    "Quarterly Plus",
    1050,
    90,
    10,
    ["Everything in Basic", "Group classes", "2 coaching sessions"],
  ],
  [
    "Half-Year Pro",
    1900,
    180,
    15,
    ["Everything in Plus", "Nutrition plan", "Priority booking"],
  ],
  [
    "Annual Elite",
    3400,
    365,
    20,
    ["Everything in Pro", "Personal coach monthly", "Guest passes"],
  ],
].map((p, i) => ({
  _id: `sample-plan-${i + 1}`,
  name: p[0],
  price: p[1],
  currency: "EGP",
  duration_days: p[2],
  discount_percent: p[3],
  features: p[4],
}));

const trainees = [
  ["Ahmed", "Mostafa", "Male", 26, "High", 42, 0],
  ["Laila", "Ibrahim", "Female", 31, "Medium", 25, 1],
  ["Hany", "Wael", "Male", 22, "High", 51, 2],
  ["Dina", "Khaled", "Female", 28, "Low", 9, 1],
  ["Tamer", "Gaber", "Male", 35, "Medium", 30, 3],
  ["Salma", "Essam", "Female", 24, "High", 38, 2],
  ["Ziad", "Hatem", "Male", 29, "Medium", 17, 0],
  ["Reem", "Fathy", "Female", 33, "Low", 6, 1],
].map((t, i) => ({
  _id: `sample-trainee-${i + 1}`,
  name: { first_name: t[0], last_name: t[1] },
  profile_Image: "",
  gender: t[2],
  age: t[3],
  effort_level: t[4],
  gone_Days: t[5],
  email: `${t[0]}.${t[1]}@anubis-sample.test`.toLowerCase(),
  phone: "+20 111 000 00" + (10 + i),
  SubscriptionPlan: { name: plans[t[6]].name },
  createdAt: ago(10 + i * 38),
}));
import image4 from "../assets/image 4.jpg";
import image2 from "../assets/image 2.jpg";
import image3 from "../assets/image 3.jpg";
import yoga from "../assets/yoga.png";
import Cardio from "../assets/cardio.jpg";
import Boxing from "../assets/Boxing.jpg";
const specializationImages = [
  image4, // Powerlifting
  yoga, // Yoga & Mobility
  image2, // CrossFit
  image3, // Bodybuilding
  Cardio, // Cardio & HIIT
  Boxing, // Boxing
];

const specializations = [
  [
    "Powerlifting",
    "Build maximal strength with squat, bench and deadlift programming.",
  ],
  ["Yoga & Mobility", "Improve flexibility, balance and recovery."],
  ["CrossFit", "Constantly varied functional movements at high intensity."],
  ["Bodybuilding", "Hypertrophy-focused training and physique development."],
  ["Cardio & HIIT", "Interval training for endurance and fat loss."],
  ["Boxing", "Technique, footwork and conditioning."],
].map((s, i) => ({
  _id: `sample-spec-${i + 1}`,
  name: s[0],
  description: s[1],
  imageUrl: specializationImages[i],
}));
import Post6 from "../assets/Post 6.avif";
import Post1 from "../assets/Post 1.webp";
import Post2 from "../assets/Post2.avif";
import Post3 from "../assets/Post 3.jpg";
import Post5 from "../assets/Post 5.jpg";
import Post4 from "../assets/Post4.jpg";
const posts = [
  {
    title: "Welcome to Anubis Gym",
    imageUrl: Post1,
  },
  {
    title: "New Training Programs",
    imageUrl: Post2,
  },
  {
    title: "Meet Our Professional Coaches",
    imageUrl: Post4,
  },
  {
    title: "Stay Strong and Keep Moving",
    imageUrl: Post3,
  },
  {
    title: "Join Our Fitness Community",
    imageUrl: Post5,
  },
  {
    title: "Your Fitness Journey Starts Here",
    imageUrl: Post6,
  },
].map((post, i) => ({
  _id: `sample-post-${i + 1}`,
  Post_url: post.imageUrl,
  title: post.title,
  createdAt: ago((i + 1) * 4),
}));
const providers = [
  ["Credit / Debit Card", "Paymob", "card", "active"],
  ["Mobile Wallet", "Vodafone Cash", "wallet", "active"],
  ["Cash at Reception", "Anubis Gym", "cash", "active"],
  ["Bank Transfer", "CIB", "bank", "inactive"],
].map((p, i) => ({
  _id: `sample-provider-${i + 1}`,
  name: p[0],
  Provider: p[1],
  type: p[2],
  status: p[3],
}));

const SAMPLES = { coaches, plans, trainees, specializations, posts, providers };

// Returns a fresh copy so a page can never mutate the shared sample.
export function sampleList(key) {
  const list = SAMPLES[key];
  return list ? JSON.parse(JSON.stringify(list)) : [];
}
