// ---------------------------------------------------------------------------
// DEMONSTRATION DATA
// Everything in this file is sample data used where the backend exposes no
// matching endpoint (payments history, schedule, chat). The UI always labels
// content derived from here with a "Demo data" badge.
// All values are deterministic (no Math.random) so screenshots are stable.
// ---------------------------------------------------------------------------
import { monthLabels } from "../utils/dashboardMetrics";

const REVENUE_12 = [
  38400, 41200, 43900, 42700, 48800, 52300, 57100, 55600, 61900, 66400, 70800,
  75200,
];
const GROWTH_12 = [118, 126, 139, 147, 161, 170, 184, 191, 205, 219, 232, 246];

export function demoRevenueSeries(months = 6, now = new Date()) {
  return {
    labels: monthLabels(months, now),
    values: REVENUE_12.slice(12 - months),
  };
}

export function demoGrowthSeries(months = 6, now = new Date()) {
  return {
    labels: monthLabels(months, now),
    values: GROWTH_12.slice(12 - months),
  };
}

const HOUR = 3600000;
const DAY = 24 * HOUR;

export function demoUpcomingSessions(now = new Date()) {
  const t = now.getTime();
  const at = (h) => new Date(t + h * HOUR).toISOString();
  return [
    {
      id: "s1",
      title: "HIIT Bootcamp",
      type: "Group class",
      coach: "Coach Omar",
      spots: "8 spots left",
      at: at(2),
    },
    {
      id: "s2",
      title: "Powerlifting Technique",
      type: "Workshop",
      coach: "Coach Nour",
      spots: "Full",
      at: at(5),
    },
    {
      id: "s3",
      title: "Morning Mobility Flow",
      type: "Group class",
      coach: "Coach Sara",
      spots: "12 spots left",
      at: at(20),
    },
    {
      id: "s4",
      title: "Nutrition Q&A Evening",
      type: "Event",
      coach: "Guest speaker",
      spots: "Open",
      at: at(30),
    },
  ];
}

export function demoSystemNotes(now = new Date()) {
  const t = now.getTime();
  return [
    {
      id: "n1",
      icon: "bi-shield-check",
      tone: "success",
      text: "Nightly backup completed",
      at: new Date(t - 6 * HOUR).toISOString(),
    },
    {
      id: "n2",
      icon: "bi-arrow-repeat",
      tone: "info",
      text: "Payment provider list synchronised",
      at: new Date(t - 20 * HOUR).toISOString(),
    },
  ];
}

// ----- Activation / payment requests (shape mirrors the original mock) -----
export function seedActivationRequests(now = new Date()) {
  const t = now.getTime();
  const iso = (ms) => new Date(t - ms).toISOString();
  const mk = (
    id,
    first,
    last,
    middle,
    age,
    gender,
    effort,
    days,
    amount,
    subscribed,
    ageMs
  ) => ({
    message: "Payment completed successfully",
    payment: {
      _id: id,
      Trainee_Profile: `trainee-${id}`,
      trainee_data: {
        _id: `trainee-${id}`,
        name: { first_name: first, last_name: last, middle_name: middle },
        age,
        is_Subscribed: subscribed,
        gender,
        effort_level: effort,
        gone_Days: days,
        profile_Image: "",
      },
      SubscriptionPlan: "demo-plan",
      amount,
      payment_provider: "demo-provider",
      status: "completed",
      payment_proof: "",
      createdAt: iso(ageMs),
      paid_at: iso(ageMs - 4 * 60000),
    },
  });
  return [
    mk(
      "demo-req-1",
      "Mahmoud",
      "Eldeeb",
      "Moamen",
      17,
      "male",
      "Moderate",
      5,
      300,
      false,
      2 * HOUR
    ),
    mk(
      "demo-req-2",
      "Ahmed",
      "Ali",
      "Samir",
      20,
      "male",
      "High",
      12,
      500,
      true,
      1 * DAY
    ),
    mk(
      "demo-req-3",
      "Mona",
      "Salah",
      "Ibrahim",
      24,
      "female",
      "High",
      9,
      450,
      false,
      3 * HOUR + 40 * 60000
    ),
    mk(
      "demo-req-4",
      "Karim",
      "Fathy",
      "Adel",
      29,
      "male",
      "Low",
      2,
      300,
      false,
      1 * DAY + 5 * HOUR
    ),
    mk(
      "demo-req-5",
      "Laila",
      "Hassan",
      "Omar",
      22,
      "female",
      "Moderate",
      7,
      600,
      true,
      2 * DAY + 2 * HOUR
    ),
  ];
}

// ----- Messaging seed -----
export function seedChat(now = new Date()) {
  const t = now.getTime();
  const ago = (ms) => new Date(t - ms).toISOString();
  const M = 60000;
  const contacts = [
    {
      id: "c1",
      name: "Coach Omar Hassan",
      role: "Coach",
      online: true,
      email: "omar.hassan@anubis-demo.test",
      phone: "+20 100 000 0001",
      note: "Strength & conditioning",
    },
    {
      id: "c2",
      name: "Sara Mahmoud",
      role: "Member",
      online: true,
      email: "sara.mahmoud@anubis-demo.test",
      phone: "+20 100 000 0002",
      note: "Gold plan",
    },
    {
      id: "c3",
      name: "Front Desk",
      role: "Staff",
      online: false,
      lastSeen: ago(50 * M),
      email: "desk@anubis-demo.test",
      phone: "+20 100 000 0003",
      note: "Reception team",
    },
    {
      id: "c4",
      name: "Coach Nour El-Din",
      role: "Coach",
      online: false,
      lastSeen: ago(3 * 60 * M),
      email: "nour@anubis-demo.test",
      phone: "+20 100 000 0004",
      note: "Powerlifting",
    },
    {
      id: "c5",
      name: "Youssef Adel",
      role: "Member",
      online: false,
      lastSeen: ago(26 * 60 * M),
      email: "youssef.adel@anubis-demo.test",
      phone: "+20 100 000 0005",
      note: "Silver plan",
    },
    {
      id: "c6",
      name: "Mariam Khaled",
      role: "Member",
      online: true,
      email: "mariam.k@anubis-demo.test",
      phone: "+20 100 000 0006",
      note: "Trial member",
    },
  ];
  const msg = (id, from, text, ms, status) => ({
    id,
    from,
    text,
    at: ago(ms),
    status: status || "read",
  });
  const conversations = [
    {
      contactId: "c1",
      unread: 2,
      messages: [
        msg(
          "m1",
          "them",
          "Good morning! The new rack in the weights area is ready for inspection.",
          5 * 60 * M
        ),
        msg(
          "m2",
          "me",
          "Thanks Omar. I'll mark it as 'Good' in the inventory after the safety check.",
          4 * 60 * M + 30 * M
        ),
        msg(
          "m3",
          "them",
          "Perfect. Also, can we move the 6pm HIIT class to studio B this week?",
          38 * M,
          "sent"
        ),
        msg(
          "m4",
          "them",
          "Studio A has the floor re-lacquering on Thursday.",
          36 * M,
          "sent"
        ),
      ],
    },
    {
      contactId: "c2",
      unread: 1,
      messages: [
        msg(
          "m5",
          "them",
          "Hi! I paid for the Gold plan yesterday but my account still shows inactive.",
          2 * 60 * M + 15 * M
        ),
        msg(
          "m6",
          "me",
          "Hi Sara, thanks for letting us know — I'm checking the activation requests now.",
          2 * 60 * M
        ),
        msg(
          "m7",
          "them",
          "Thank you! Could you also tell me when the nutrition workshop is?",
          14 * M,
          "sent"
        ),
      ],
    },
    {
      contactId: "c3",
      unread: 0,
      messages: [
        msg(
          "m8",
          "them",
          "Reminder: the monthly equipment audit is due Sunday.",
          26 * 60 * M
        ),
        msg(
          "m9",
          "me",
          "Noted. I'll start the audit Saturday evening.",
          25 * 60 * M
        ),
      ],
    },
    {
      contactId: "c4",
      unread: 0,
      messages: [
        msg(
          "m10",
          "me",
          "Nour, please update your specialization profile when you can.",
          2 * 24 * 60 * M
        ),
        msg(
          "m11",
          "them",
          "Done! Added the new certification too.",
          2 * 24 * 60 * M - 40 * M
        ),
      ],
    },
    {
      contactId: "c5",
      unread: 0,
      messages: [
        msg(
          "m12",
          "them",
          "Is it possible to freeze my subscription for two weeks?",
          4 * 24 * 60 * M
        ),
        msg(
          "m13",
          "me",
          "Yes — send us the dates and we'll arrange it.",
          4 * 24 * 60 * M - 20 * M
        ),
      ],
    },
    {
      contactId: "c6",
      unread: 1,
      messages: [
        msg(
          "m14",
          "them",
          "Hello, I'd like to upgrade from the trial to a monthly plan.",
          8 * M,
          "sent"
        ),
      ],
    },
  ];
  return { contacts, conversations };
}
