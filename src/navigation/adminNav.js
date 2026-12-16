// Administrator navigation (unchanged structure; Member Applications added).
export const adminNav = [
  {
    section: "Overview",
    items: [{ label: "Dashboard", icon: "bi-speedometer2", to: "/home" }],
  },
  {
    section: "Management",
    items: [
      {
        label: "Members",
        icon: "bi-people-fill",
        children: [
          {
            label: "All Members",
            icon: "bi-grid-fill",
            to: "/members",
            exact: true,
          },
          {
            label: "Member Applications",
            icon: "bi-person-vcard-fill",
            to: "/applications",
            badge: "applications",
          },
          {
            label: "Trainees",
            icon: "bi-person-lines-fill",
            to: "/members/trainees",
          },
          { label: "Coaches", icon: "bi-award-fill", to: "/members/coaches" },
          {
            label: "Specializations",
            icon: "bi-stars",
            to: "/specializations",
          },
        ],
      },
      {
        label: "Subscriptions",
        icon: "bi-gem",
        children: [
          {
            label: "Overview",
            icon: "bi-collection-fill",
            to: "/subscription",
            exact: true,
          },
          {
            label: "Subscription Plans",
            icon: "bi-card-list",
            to: "/showplans",
            match: ["/editplan"],
          },
          {
            label: "Create Plan",
            icon: "bi-plus-circle-fill",
            to: "/createplan",
          },
        ],
      },
      { label: "Equipment Inventory", icon: "bi-boxes", to: "/inventory" },
    ],
  },
  {
    section: "Finance",
    items: [
      {
        label: "Payments",
        icon: "bi-credit-card-2-front",
        children: [
          {
            label: "Payment Methods",
            icon: "bi-wallet2",
            to: "/payment",
            match: ["/payments"],
          },
          {
            label: "Activate User",
            icon: "bi-person-check-fill",
            to: "/activate",
            badge: "pending",
          },
        ],
      },
    ],
  },
  {
    section: "Content & Communication",
    items: [
      { label: "Posts & Events", icon: "bi-megaphone-fill", to: "/posts" },
      {
        label: "Notifications",
        icon: "bi-bell-fill",
        to: "/notifications",
        badge: "notifications",
      },
      {
        label: "Messages",
        icon: "bi-chat-left-text-fill",
        to: "/chats",
        badge: "unread",
        match: ["/messages"],
      },
    ],
  },
  {
    section: "System",
    items: [
      { label: "Settings", icon: "bi-gear-fill", to: "/settings" },
      { label: "About", icon: "bi-info-circle-fill", to: "/about" },
    ],
  },
];
