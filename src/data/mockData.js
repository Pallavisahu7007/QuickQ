// Centralized mock data for consistent state across pages
export const mockData = {
  user: {
    name: "Pallavi Sahu",
    id: "USR782",
    lang: "en", // default
  },
  services: [
    { id: 1, name: "City Hospital", type: "Hospital", branches: ["Jhansi", "Dehradun"] },
    { id: 2, name: "Apex Bank", type: "Bank", branches: ["Main HQ", "Tech Park"] },
    { id: 3, name: "DMV Office", type: "Office", branches: ["City Center"] },
  ],
  slots: ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"],
  // Active booking for User Dashboard simulation
  activeBooking: {
    service: "City Hospital",
    location: "Downtown",
    date: "Today, Oct 24",
    time: "10:00 AM",
    priority: "VIP",
    token: "A-42",
    checkedIn: false,
  },
  // Data for the Admin Panel
  adminData: {
    businessName: "City Hospital (Downtown)",
    stats: {
      totalVisitors: 145,
      avgWaitTime: "12 mins",
      peakTime: "11:30 AM",
    },
    queue: [
      { id: 101, token: "A-39", name: "Sarah K.", status: "Waiting", priority: "Normal" },
      { id: 102, token: "A-40", name: "Mike L.", status: "Waiting", priority: "Normal" },
      { id: 103, token: "A-41", name: "James C.", status: "Waiting", priority: "VIP" },
      { id: 104, token: "A-42", name: "Alex J.", status: "Confirmed", priority: "VIP" }, // The user
    ],
  },
};