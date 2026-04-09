// src/data/mockData.js

export const mockData = {
  services: [
    // --- HOSPITALS ---
    { 
      id: 1, 
      name: "AIIMS Jodhpur", 
      category: "Hospitals", 
      address: "Basni Industrial Area, Phase 2",
      location: { lat: 26.2415, lng: 73.0125 }, // Nearer to Mogra
      rating: 4.8
    },
    { 
      id: 5, 
      name: "Goyal Hospital", 
      category: "Hospitals", 
      address: "Residency Road, Jodhpur",
      location: { lat: 26.2694, lng: 73.0083 },
      rating: 4.6
    },
    { 
      id: 6, 
      name: "MDM Hospital", 
      category: "Hospitals", 
      address: "Shastri Nagar, Jodhpur",
      location: { lat: 26.2645, lng: 73.0312 },
      rating: 4.2
    },

    // --- BANKS ---
    { 
      id: 2, 
      name: "SBI Bank Hub", 
      category: "Banks", 
      address: "C Road, Sardarpura",
      location: { lat: 26.2818, lng: 73.0189 },
      rating: 4.2
    },
    { 
      id: 7, 
      name: "ICICI Bank Tower", 
      category: "Banks", 
      address: "Station Road, Jodhpur",
      location: { lat: 26.2890, lng: 73.0250 },
      rating: 4.4
    },
    { 
      id: 8, 
      name: "HDFC Bank Paota", 
      category: "Banks", 
      address: "Paota, Jodhpur",
      location: { lat: 26.2995, lng: 73.0380 },
      rating: 4.3
    },

    // --- GOVT OFFICES ---
    { 
      id: 10, 
      name: "RTO Jodhpur", 
      category: "Govt. Offices", 
      address: "Jhalamand (Near Mogra)",
      location: { lat: 26.2150, lng: 73.0350 }, // Closest to Mogra Khurd
      rating: 3.5
    },
    { 
      id: 3, 
      name: "Jodhpur Collectorate", 
      category: "Govt. Offices", 
      address: "High Court Road, Ratanada",
      location: { lat: 26.2754, lng: 73.0333 },
      rating: 3.9
    },
    { 
      id: 9, 
      name: "Passport Seva Kendra", 
      category: "Govt. Offices", 
      address: "Umaid Heritage, Jodhpur",
      location: { lat: 26.2721, lng: 73.0510 },
      rating: 4.7
    },

    // --- MARKETS ---
    { 
      id: 4, 
      name: "Reliance Smart", 
      category: "Markets", 
      address: "Olympic Road",
      location: { lat: 26.2900, lng: 73.0200 },
      rating: 4.5
    },
    { 
      id: 11, 
      name: "PVR Cinemas (MGF)", 
      category: "Markets", 
      address: "BJS Colony, Jodhpur",
      location: { lat: 26.3100, lng: 73.0450 },
      rating: 4.4
    }
  ]
};