import type { HotspotCategory } from '../types/wifi';

export interface BangladeshDistrict {
  name: string;
  nameBn: string;
  division: string;
  divisionBn: string;
  lat: number;
  lng: number;
}

export const BANGLADESH_DISTRICTS: BangladeshDistrict[] = [
  // Dhaka Division (13)
  { name: 'Dhaka', nameBn: 'ঢাকা', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.8103, lng: 90.4125 },
  { name: 'Gazipur', nameBn: 'গাজীপুর', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 24.0023, lng: 90.4264 },
  { name: 'Narayanganj', nameBn: 'নারায়ণগঞ্জ', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.6238, lng: 90.5000 },
  { name: 'Narsingdi', nameBn: 'নরসিংদী', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.9229, lng: 90.7177 },
  { name: 'Tangail', nameBn: 'টাঙ্গাইল', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 24.2513, lng: 89.9167 },
  { name: 'Kishoreganj', nameBn: 'কিশোরগঞ্জ', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 24.4449, lng: 90.7766 },
  { name: 'Manikganj', nameBn: 'মানিকগঞ্জ', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.8644, lng: 90.0047 },
  { name: 'Munshiganj', nameBn: 'মুন্সীগঞ্জ', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.5422, lng: 90.5305 },
  { name: 'Faridpur', nameBn: 'ফরিদপুর', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.6071, lng: 89.8429 },
  { name: 'Gopalganj', nameBn: 'গোপালগঞ্জ', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.0051, lng: 89.8266 },
  { name: 'Madaripur', nameBn: 'মাদারীপুর', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.1641, lng: 90.1897 },
  { name: 'Rajbari', nameBn: 'রাজবাড়ী', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.7574, lng: 89.6445 },
  { name: 'Shariatpur', nameBn: 'শরীয়তপুর', division: 'Dhaka', divisionBn: 'ঢাকা', lat: 23.2423, lng: 90.4348 },

  // Chattogram Division (11)
  { name: 'Chattogram', nameBn: 'চট্টগ্রাম', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  { name: "Cox's Bazar", nameBn: 'কক্সবাজার', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 21.4272, lng: 92.0058 },
  { name: 'Cumilla', nameBn: 'কুমিল্লা', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 23.4607, lng: 91.1809 },
  { name: 'Feni', nameBn: 'ফেনী', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 23.0159, lng: 91.3976 },
  { name: 'Noakhali', nameBn: 'নোয়াখালী', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 22.8696, lng: 91.0994 },
  { name: 'Brahmanbaria', nameBn: 'ব্রাহ্মণবাড়িয়া', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 23.9571, lng: 91.1119 },
  { name: 'Chandpur', nameBn: 'চাঁদপুর', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 23.2333, lng: 90.6713 },
  { name: 'Lakshmipur', nameBn: 'লক্ষ্মীপুর', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 22.9447, lng: 90.8282 },
  { name: 'Rangamati', nameBn: 'রাঙ্গামাটি', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 22.6533, lng: 92.1789 },
  { name: 'Bandarban', nameBn: 'বান্দরবান', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 22.1953, lng: 92.2184 },
  { name: 'Khagrachhari', nameBn: 'খাগড়াছড়ি', division: 'Chattogram', divisionBn: 'চট্টগ্রাম', lat: 23.1193, lng: 91.9847 },

  // Rajshahi Division (8)
  { name: 'Rajshahi', nameBn: 'রাজশাহী', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 24.3745, lng: 88.6042 },
  { name: 'Bogura', nameBn: 'বগুড়া', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 24.8465, lng: 89.3776 },
  { name: 'Pabna', nameBn: 'পাবনা', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 24.0064, lng: 89.2372 },
  { name: 'Sirajganj', nameBn: 'সিরাজগঞ্জ', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 24.4534, lng: 89.7007 },
  { name: 'Naogaon', nameBn: 'নওগাঁ', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 24.7936, lng: 88.9318 },
  { name: 'Natore', nameBn: 'নাটোর', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 24.4206, lng: 89.0003 },
  { name: 'Chapainawabganj', nameBn: 'চাঁপাইনবাবগঞ্জ', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 24.5965, lng: 88.2775 },
  { name: 'Joypurhat', nameBn: 'জয়পুরহাট', division: 'Rajshahi', divisionBn: 'রাজশাহী', lat: 25.0968, lng: 89.0227 },

  // Khulna Division (10)
  { name: 'Khulna', nameBn: 'খুলনা', division: 'Khulna', divisionBn: 'খুলনা', lat: 22.8456, lng: 89.5403 },
  { name: 'Jashore', nameBn: 'যশোর', division: 'Khulna', divisionBn: 'খুলনা', lat: 23.1634, lng: 89.2182 },
  { name: 'Satkhira', nameBn: 'সাতক্ষীরা', division: 'Khulna', divisionBn: 'খুলনা', lat: 22.7185, lng: 89.0705 },
  { name: 'Bagerhat', nameBn: 'বাগেরহাট', division: 'Khulna', divisionBn: 'খুলনা', lat: 22.6516, lng: 89.7859 },
  { name: 'Kushtia', nameBn: 'কুষ্টিয়া', division: 'Khulna', divisionBn: 'খুলনা', lat: 23.9013, lng: 89.1205 },
  { name: 'Jhenaidah', nameBn: 'ঝিনাইদহ', division: 'Khulna', divisionBn: 'খুলনা', lat: 23.5448, lng: 89.1539 },
  { name: 'Magura', nameBn: 'মাগুরা', division: 'Khulna', divisionBn: 'খুলনা', lat: 23.4873, lng: 89.4199 },
  { name: 'Narail', nameBn: 'নড়াইল', division: 'Khulna', divisionBn: 'খুলনা', lat: 23.1725, lng: 89.5127 },
  { name: 'Chuadanga', nameBn: 'চুয়াডাঙ্গা', division: 'Khulna', divisionBn: 'খুলনা', lat: 23.6402, lng: 88.8418 },
  { name: 'Meherpur', nameBn: 'মেহেরপুর', division: 'Khulna', divisionBn: 'খুলনা', lat: 23.7622, lng: 88.6318 },

  // Barishal Division (6)
  { name: 'Barishal', nameBn: 'বরিশাল', division: 'Barishal', divisionBn: 'বরিশাল', lat: 22.7010, lng: 90.3535 },
  { name: 'Patuakhali', nameBn: 'পটুয়াখালী', division: 'Barishal', divisionBn: 'বরিশাল', lat: 22.3596, lng: 90.3299 },
  { name: 'Bhola', nameBn: 'ভোলা', division: 'Barishal', divisionBn: 'বরিশাল', lat: 22.6859, lng: 90.6482 },
  { name: 'Pirojpur', nameBn: 'পিরোজপুর', division: 'Barishal', divisionBn: 'বরিশাল', lat: 22.5841, lng: 89.9720 },
  { name: 'Jhalokati', nameBn: 'ঝালকাঠি', division: 'Barishal', divisionBn: 'বরিশাল', lat: 22.6406, lng: 90.1987 },
  { name: 'Barguna', nameBn: 'বরগুনা', division: 'Barishal', divisionBn: 'বরিশাল', lat: 22.1591, lng: 90.1255 },

  // Sylhet Division (4)
  { name: 'Sylhet', nameBn: 'সিলেট', division: 'Sylhet', divisionBn: 'সিলেট', lat: 24.8949, lng: 91.8687 },
  { name: 'Moulvibazar', nameBn: 'মৌলভীবাজার', division: 'Sylhet', divisionBn: 'সিলেট', lat: 24.4829, lng: 91.7774 },
  { name: 'Habiganj', nameBn: 'হবিগঞ্জ', division: 'Sylhet', divisionBn: 'সিলেট', lat: 24.3749, lng: 91.4155 },
  { name: 'Sunamganj', nameBn: 'সুনামগঞ্জ', division: 'Sylhet', divisionBn: 'সিলেট', lat: 25.0658, lng: 91.3950 },

  // Rangpur Division (8)
  { name: 'Rangpur', nameBn: 'রংপুর', division: 'Rangpur', divisionBn: 'রংপুর', lat: 25.7439, lng: 89.2752 },
  { name: 'Dinajpur', nameBn: 'দিনাজপুর', division: 'Rangpur', divisionBn: 'রংপুর', lat: 25.6217, lng: 88.6355 },
  { name: 'Gaibandha', nameBn: 'গাইবান্ধা', division: 'Rangpur', divisionBn: 'রংপুর', lat: 25.3288, lng: 89.5281 },
  { name: 'Kurigram', nameBn: 'কুড়িগ্রাম', division: 'Rangpur', divisionBn: 'রংপুর', lat: 25.8054, lng: 89.6362 },
  { name: 'Lalmonirhat', nameBn: 'লালমনিরহাট', division: 'Rangpur', divisionBn: 'রংপুর', lat: 25.9923, lng: 89.2847 },
  { name: 'Nilphamari', nameBn: 'নীলফামারী', division: 'Rangpur', divisionBn: 'রংপুর', lat: 25.9318, lng: 88.8560 },
  { name: 'Panchagarh', nameBn: 'পঞ্চগড়', division: 'Rangpur', divisionBn: 'রংপুর', lat: 26.3411, lng: 88.5542 },
  { name: 'Thakurgaon', nameBn: 'ঠাকুরগাঁও', division: 'Rangpur', divisionBn: 'রংপুর', lat: 26.0337, lng: 88.4617 },

  // Mymensingh Division (4)
  { name: 'Mymensingh', nameBn: 'ময়মনসিংহ', division: 'Mymensingh', divisionBn: 'ময়মনসিংহ', lat: 24.7471, lng: 90.4203 },
  { name: 'Jamalpur', nameBn: 'জামালপুর', division: 'Mymensingh', divisionBn: 'ময়মনসিংহ', lat: 24.9375, lng: 89.9378 },
  { name: 'Netrokona', nameBn: 'নেত্রকোণা', division: 'Mymensingh', divisionBn: 'ময়মনসিংহ', lat: 24.8709, lng: 90.7279 },
  { name: 'Sherpur', nameBn: 'শেরপুর', division: 'Mymensingh', divisionBn: 'ময়মনসিংহ', lat: 25.0205, lng: 90.0153 },
];

export interface CategoryMeta {
  id: HotspotCategory;
  labelEn: string;
  labelBn: string;
}

export const HOTSPOT_CATEGORIES: CategoryMeta[] = [
  { id: 'government_office', labelEn: 'Government Offices', labelBn: 'সরকারি অফিস' },
  { id: 'public_park', labelEn: 'Public Parks', labelBn: 'পাবলিক পার্ক' },
  { id: 'railway_station', labelEn: 'Railway Stations', labelBn: 'রেলওয়ে স্টেশন' },
  { id: 'bus_terminal', labelEn: 'Bus Terminals', labelBn: 'বাস টার্মিনাল' },
  { id: 'airport', labelEn: 'Airports', labelBn: 'বিমানবন্দর' },
  { id: 'hospital', labelEn: 'Hospitals', labelBn: 'হাসপাতাল' },
  { id: 'university_college', labelEn: 'Universities & Colleges', labelBn: 'বিশ্ববিদ্যালয় ও কলেজ' },
  { id: 'library', labelEn: 'Libraries', labelBn: 'গ্রন্থাগার' },
  { id: 'shopping_mall', labelEn: 'Shopping Malls', labelBn: 'শপিং মল' },
  { id: 'restaurant_cafe', labelEn: 'Restaurants & Cafes', labelBn: 'রেস্তোরাঁ ও ক্যাফে' },
  { id: 'public_service', labelEn: 'Public Service Locations', labelBn: 'জনসেবা কেন্দ্র' },
  { id: 'other_authorized', labelEn: 'Other Authorized Locations', labelBn: 'অন্যান্য অনুমোদিত স্থান' },
];

export function getDistrictCoordinates(districtName: string): { lat: number; lng: number } {
  const found = BANGLADESH_DISTRICTS.find(
    (d) => d.name.toLowerCase() === districtName.toLowerCase()
  );
  return found ? { lat: found.lat, lng: found.lng } : { lat: 23.8103, lng: 90.4125 };
}
