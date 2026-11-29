// Comprehensive Pan-India Cities, Districts & Towns + Search Frequency Ranking

export const ALL_INDIA_CITIES: string[] = [
  // Metro & Tier-1 Hubs
  "New Delhi",
  "Delhi NCR",
  "Noida",
  "Greater Noida",
  "Gurgaon",
  "Faridabad",
  "Ghaziabad",
  "Mumbai",
  "Navi Mumbai",
  "Thane",
  "Pune",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Ahmedabad",

  // Uttar Pradesh
  "Lucknow",
  "Kanpur",
  "Varanasi",
  "Prayagraj",
  "Agra",
  "Gorakhpur",
  "Meerut",
  "Bareilly",
  "Aligarh",
  "Mathura",
  "Moradabad",
  "Saharanpur",
  "Jhansi",
  "Ayodhya",
  "Mirzapur",
  "Chandauli",
  "Jaunpur",
  "Bhadohi",
  "Ghazipur",
  "Azamgarh",
  "Ballia",
  "Deoria",
  "Basti",
  "Sultanpur",
  "Raebareli",
  "Firozabad",
  "Muzaffarnagar",
  "Shahjahanpur",
  "Rampur",
  "Sitapur",
  "Gonda",
  "Sonbhadra",

  // Maharashtra & Goa
  "Nagpur",
  "Nashik",
  "Aurangabad",
  "Solapur",
  "Kolhapur",
  "Amravati",
  "Nanded",
  "Sangli",
  "Jalgaon",
  "Akola",
  "Latur",
  "Ahmednagar",
  "Satara",
  "Panaji",
  "Goa",
  "Margao",

  // Karnataka, Telangana, Andhra Pradesh, Tamil Nadu & Kerala
  "Mysuru",
  "Mangaluru",
  "Hubballi",
  "Belagavi",
  "Kalaburagi",
  "Davanagere",
  "Shivamogga",
  "Udupi",
  "Manipal",
  "Warangal",
  "Nizamabad",
  "Khammam",
  "Karimnagar",
  "Visakhapatnam",
  "Vijayawada",
  "Guntur",
  "Tirupati",
  "Nellore",
  "Rajahmundry",
  "Kakinada",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Vellore",
  "Salem",
  "Erode",
  "Tirunelveli",
  "Thanjavur",
  "Kochi",
  "Thiruvananthapuram",
  "Kozhikode",
  "Thrissur",
  "Kollam",
  "Kannur",
  "Kottayam",
  "Palakkad",
  "Puducherry",

  // Bihar & Jharkhand
  "Patna",
  "Gaya",
  "Muzaffarpur",
  "Bhagalpur",
  "Darbhanga",
  "Purnia",
  "Arrah",
  "Begusarai",
  "Katihar",
  "Sasaram",
  "Chapra",
  "Ranchi",
  "Jamshedpur",
  "Dhanbad",
  "Bokaro",
  "Hazaribagh",
  "Deoghar",
  "Giridih",

  // West Bengal, Odisha & Northeast
  "Howrah",
  "Durgapur",
  "Siliguri",
  "Asansol",
  "Kharagpur",
  "Bardhaman",
  "Haldia",
  "Malda",
  "Darjeeling",
  "Bhubaneswar",
  "Cuttack",
  "Rourkela",
  "Puri",
  "Sambalpur",
  "Berhampur",
  "Guwahati",
  "Silchar",
  "Dibrugarh",
  "Jorhat",
  "Tezpur",
  "Shillong",
  "Imphal",
  "Agartala",
  "Aizawl",
  "Kohima",
  "Dimapur",
  "Itanagar",
  "Gangtok",

  // Rajasthan, Gujarat & Madhya Pradesh / Chhattisgarh
  "Jaipur",
  "Jodhpur",
  "Udaipur",
  "Kota",
  "Ajmer",
  "Bikaner",
  "Alwar",
  "Bhilwara",
  "Sikar",
  "Surat",
  "Vadodara",
  "Rajkot",
  "Gandhinagar",
  "Bhavnagar",
  "Jamnagar",
  "Junagadh",
  "Anand",
  "Bhopal",
  "Indore",
  "Gwalior",
  "Jabalpur",
  "Ujjain",
  "Sagar",
  "Rewa",
  "Satna",
  "Raipur",
  "Bilaspur",
  "Bhilai",
  "Durg",
  "Korba",

  // Punjab, Haryana, Uttarakhand, Himachal Pradesh & J&K / Ladakh
  "Chandigarh",
  "Mohali",
  "Panchkula",
  "Ludhiana",
  "Amritsar",
  "Jalandhar",
  "Patiala",
  "Bathinda",
  "Pathankot",
  "Rohtak",
  "Hisar",
  "Karnal",
  "Panipat",
  "Ambala",
  "Sonipat",
  "Kurukshetra",
  "Dehradun",
  "Roorkee",
  "Haridwar",
  "Haldwani",
  "Rishikesh",
  "Nainital",
  "Pantnagar",
  "Shimla",
  "Mandi",
  "Solan",
  "Dharamshala",
  "Hamirpur",
  "Jammu",
  "Srinagar",
  "Leh",
  "Port Blair",
  "Abroad (USA / UK / Global)",
];

const CITY_COUNTS_STORAGE_KEY = "careermap_city_search_counts_v1";

const DEFAULT_CITY_SEED_COUNTS: Record<string, number> = {
  "New Delhi": 45,
  "Varanasi": 42,
  "Bangalore": 38,
  "Lucknow": 35,
  "Mumbai": 32,
  "Pune": 30,
  "Hyderabad": 28,
  "Noida": 26,
  "Patna": 24,
  "Chennai": 22,
  "Kolkata": 21,
  "Jaipur": 19,
  "Prayagraj": 18,
  "Kanpur": 16,
};

export function getCitySearchCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CITY_COUNTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_CITY_SEED_COUNTS, ...parsed };
    }
  } catch {
    // ignore storage read error
  }
  return { ...DEFAULT_CITY_SEED_COUNTS };
}

export function recordCitySearch(city: string): Record<string, number> {
  const clean = city.trim();
  const counts = getCitySearchCounts();
  if (!clean) return counts;
  counts[clean] = (counts[clean] || 0) + 1;
  try {
    localStorage.setItem(CITY_COUNTS_STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // ignore quota errors
  }
  return counts;
}

export function getRankedCities(counts?: Record<string, number>): string[] {
  const map = counts || getCitySearchCounts();
  const mergedSet = new Set<string>([...Object.keys(map), ...ALL_INDIA_CITIES]);
  return Array.from(mergedSet).sort((a, b) => {
    const diff = (map[b] || 0) - (map[a] || 0);
    if (diff !== 0) return diff;
    return ALL_INDIA_CITIES.indexOf(a) - ALL_INDIA_CITIES.indexOf(b);
  });
}
