// Member Portal navigation. `needs` mirrors the route meta used by the guard so
// links the member cannot open yet are shown locked instead of failing.
//   needs: "browse"   -> hidden/locked when the application was rejected
//   needs: "approved" -> locked until the application is approved
export const memberNav = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", icon: "bi-speedometer2", to: "/member/dashboard" },
      {
        label: "Application Status",
        icon: "bi-clipboard2-check-fill",
        to: "/member/application-status",
        badge: "application",
      },
    ],
  },
  {
    section: "Explore Gym",
    items: [
      {
        label: "Explore Gym",
        icon: "bi-compass-fill",
        children: [
          {
            label: "Gym Features",
            icon: "bi-building-fill",
            to: "/member/facilities",
            needs: "browse",
          },
          {
            label: "Subscription Plans",
            icon: "bi-gem",
            to: "/member/plans",
            needs: "browse",
          },
          {
            label: "Coaches",
            icon: "bi-award-fill",
            to: "/member/coaches",
            needs: "browse",
          },
          {
            label: "Specializations",
            icon: "bi-stars",
            to: "/member/specializations",
            needs: "browse",
          },
          {
            label: "Posts & Events",
            icon: "bi-megaphone-fill",
            to: "/member/events",
            needs: "browse",
          },
        ],
      },
    ],
  },
  {
    section: "My Account",
    items: [
      {
        label: "My Account",
        icon: "bi-person-circle",
        children: [
          {
            label: "My Membership",
            icon: "bi-credit-card-2-front-fill",
            to: "/member/membership",
            needs: "approved",
          },
          {
            label: "My Documents",
            icon: "bi-folder-fill",
            to: "/member/documents",
            badge: "documents",
          },
          {
            label: "My Profile",
            icon: "bi-person-vcard-fill",
            to: "/member/profile",
          },
        ],
      },
    ],
  },
  {
    section: "Communication",
    items: [
      {
        label: "Communication",
        icon: "bi-chat-dots-fill",
        children: [
          {
            label: "Messages",
            icon: "bi-chat-left-text-fill",
            to: "/member/messages",
            badge: "unread",
          },
          {
            label: "Notifications",
            icon: "bi-bell-fill",
            to: "/member/notifications",
            badge: "notifications",
          },
          {
            label: "Contact Support",
            icon: "bi-headset",
            to: "/member/support",
          },
        ],
      },
    ],
  },
  {
    section: "System",
    items: [
      { label: "Settings", icon: "bi-gear-fill", to: "/member/settings" },
      { label: "About", icon: "bi-info-circle-fill", to: "/member/about" },
    ],
  },
];

// Who may open which kind of member page, shared by the router and the sidebar.
export function memberCanOpen(needs, applicationStatus) {
  if (!needs) return true;
  if (needs === "approved") return applicationStatus === "approved";
  if (needs === "browse")
    return applicationStatus !== "rejected" && applicationStatus !== "draft";
  return true;
}
