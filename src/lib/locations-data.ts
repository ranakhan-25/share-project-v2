import { LocationDivision, LocationDistrict } from './share-project-api';
import {
  getDistrictByName,
  getUpazilaByName,
  getUpazilasByDistrict,
} from 'bd-geo-location';

export const BANGLADESH_DIVISIONS_DATA: LocationDivision[] = [
  {
    id: 1,
    name: 'Dhaka',
    bnName: 'ঢাকা',
    code: 'DHA',
    districts: [
      { id: 1, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Dhaka', bnName: 'ঢাকা' },
      { id: 2, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Gazipur', bnName: 'গাজীপুর' },
      { id: 3, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Narayanganj', bnName: 'নারায়ণগঞ্জ' },
      { id: 4, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Narsingdi', bnName: 'নরসিংদী' },
      { id: 5, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Tangail', bnName: 'টাঙ্গাইল' },
      { id: 6, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Kishoreganj', bnName: 'কিশোরগঞ্জ' },
      { id: 7, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Manikganj', bnName: 'মানিকগঞ্জ' },
      { id: 8, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Munshiganj', bnName: 'মুন্সীগঞ্জ' },
      { id: 9, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Faridpur', bnName: 'ফরিদপুর' },
      { id: 10, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Gopalganj', bnName: 'গোপালগঞ্জ' },
      { id: 11, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Madaripur', bnName: 'মাদারীপুর' },
      { id: 12, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Rajbari', bnName: 'রাজবাড়ী' },
      { id: 13, divisionId: 1, divisionName: 'Dhaka', divisionBnName: 'ঢাকা', name: 'Shariatpur', bnName: 'শরীয়তপুর' },
    ],
  },
  {
    id: 2,
    name: 'Chattogram',
    bnName: 'চট্টগ্রাম',
    code: 'CTG',
    districts: [
      { id: 14, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Chattogram', bnName: 'চট্টগ্রাম' },
      { id: 15, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: "Cox's Bazar", bnName: 'কক্সবাজার' },
      { id: 16, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Cumilla', bnName: 'কুমিল্লা' },
      { id: 17, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Brahmanbaria', bnName: 'ব্রাহ্মণবাড়িয়া' },
      { id: 18, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Chandpur', bnName: 'চাঁদপুর' },
      { id: 19, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Noakhali', bnName: 'নোয়াখালী' },
      { id: 20, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Feni', bnName: 'ফেনী' },
      { id: 21, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Lakshmipur', bnName: 'লক্ষ্মীপুর' },
      { id: 22, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Rangamati', bnName: 'রাঙ্গামাটি' },
      { id: 23, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Bandarban', bnName: 'বান্দরবান' },
      { id: 24, divisionId: 2, divisionName: 'Chattogram', divisionBnName: 'চট্টগ্রাম', name: 'Khagrachhari', bnName: 'খাগড়াছড়ি' },
    ],
  },
  {
    id: 3,
    name: 'Rajshahi',
    bnName: 'রাজশাহী',
    code: 'RAJ',
    districts: [
      { id: 25, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Rajshahi', bnName: 'রাজশাহী' },
      { id: 26, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Bogura', bnName: 'বগুড়া' },
      { id: 27, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Pabna', bnName: 'পাবনা' },
      { id: 28, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Sirajganj', bnName: 'সিরাজগঞ্জ' },
      { id: 29, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Naogaon', bnName: 'নওগাঁ' },
      { id: 30, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Natore', bnName: 'নাটোর' },
      { id: 31, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Chapainawabganj', bnName: 'চাঁপাইনবাবগঞ্জ' },
      { id: 32, divisionId: 3, divisionName: 'Rajshahi', divisionBnName: 'রাজশাহী', name: 'Joypurhat', bnName: 'জয়পুরহাট' },
    ],
  },
  {
    id: 4,
    name: 'Khulna',
    bnName: 'খুলনা',
    code: 'KHU',
    districts: [
      { id: 33, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Khulna', bnName: 'খুলনা' },
      { id: 34, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Jashore', bnName: 'যশোর' },
      { id: 35, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Kushtia', bnName: 'কুষ্টিয়া' },
      { id: 36, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Jhenaidah', bnName: 'ঝিনাইদহ' },
      { id: 37, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Satkhira', bnName: 'সাতক্ষীরা' },
      { id: 38, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Bagerhat', bnName: 'বাগেরহাট' },
      { id: 39, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Chuadanga', bnName: 'চুয়াডাঙ্গা' },
      { id: 40, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Meherpur', bnName: 'মেহেরপুর' },
      { id: 41, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Narail', bnName: 'নড়াইল' },
      { id: 42, divisionId: 4, divisionName: 'Khulna', divisionBnName: 'খুলনা', name: 'Magura', bnName: 'মাগুরা' },
    ],
  },
  {
    id: 5,
    name: 'Barishal',
    bnName: 'বরিশাল',
    code: 'BAR',
    districts: [
      { id: 43, divisionId: 5, divisionName: 'Barishal', divisionBnName: 'বরিশাল', name: 'Barishal', bnName: 'বরিশাল' },
      { id: 44, divisionId: 5, divisionName: 'Barishal', divisionBnName: 'বরিশাল', name: 'Patuakhali', bnName: 'পটুয়াখালী' },
      { id: 45, divisionId: 5, divisionName: 'Barishal', divisionBnName: 'বরিশাল', name: 'Bhola', bnName: 'ভোলা' },
      { id: 46, divisionId: 5, divisionName: 'Barishal', divisionBnName: 'বরিশাল', name: 'Pirojpur', bnName: 'পিরোজপুর' },
      { id: 47, divisionId: 5, divisionName: 'Barishal', divisionBnName: 'বরিশাল', name: 'Barguna', bnName: 'বরগুনা' },
      { id: 48, divisionId: 5, divisionName: 'Barishal', divisionBnName: 'বরিশাল', name: 'Jhalokati', bnName: 'ঝালকাঠি' },
    ],
  },
  {
    id: 6,
    name: 'Sylhet',
    bnName: 'সিলেট',
    code: 'SYL',
    districts: [
      { id: 49, divisionId: 6, divisionName: 'Sylhet', divisionBnName: 'সিলেট', name: 'Sylhet', bnName: 'সিলেট' },
      { id: 50, divisionId: 6, divisionName: 'Sylhet', divisionBnName: 'সিলেট', name: 'Moulvibazar', bnName: 'মৌলভীবাজার' },
      { id: 51, divisionId: 6, divisionName: 'Sylhet', divisionBnName: 'সিলেট', name: 'Habiganj', bnName: 'হবিগঞ্জ' },
      { id: 52, divisionId: 6, divisionName: 'Sylhet', divisionBnName: 'সিলেট', name: 'Sunamganj', bnName: 'সুনামগঞ্জ' },
    ],
  },
  {
    id: 7,
    name: 'Rangpur',
    bnName: 'রংপুর',
    code: 'RAN',
    districts: [
      { id: 53, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Rangpur', bnName: 'রংপুর' },
      { id: 54, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Dinajpur', bnName: 'দিনাজপুর' },
      { id: 55, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Gaibandha', bnName: 'গাইবান্ধা' },
      { id: 56, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Kurigram', bnName: 'কুড়িগ্রাম' },
      { id: 57, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Lalmonirhat', bnName: 'লালমনিরহাট' },
      { id: 58, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Nilphamari', bnName: 'নীলফামারী' },
      { id: 59, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Panchagarh', bnName: 'পঞ্চগড়' },
      { id: 60, divisionId: 7, divisionName: 'Rangpur', divisionBnName: 'রংপুর', name: 'Thakurgaon', bnName: 'ঠাকুরগাঁও' },
    ],
  },
  {
    id: 8,
    name: 'Mymensingh',
    bnName: 'ময়মনসিংহ',
    code: 'MYM',
    districts: [
      { id: 61, divisionId: 8, divisionName: 'Mymensingh', divisionBnName: 'ময়মনসিংহ', name: 'Mymensingh', bnName: 'ময়মনসিংহ' },
      { id: 62, divisionId: 8, divisionName: 'Mymensingh', divisionBnName: 'ময়মনসিংহ', name: 'Jamalpur', bnName: 'জামালপুর' },
      { id: 63, divisionId: 8, divisionName: 'Mymensingh', divisionBnName: 'ময়মনসিংহ', name: 'Netrokona', bnName: 'নেত্রকোণা' },
      { id: 64, divisionId: 8, divisionName: 'Mymensingh', divisionBnName: 'ময়মনসিংহ', name: 'Sherpur', bnName: 'শেরপুর' },
    ],
  },
];

export const BANGLADESH_UPAZILAS_BY_DISTRICT: Record<string, string[]> = {
  // Dhaka Division
  Dhaka: ['Dhamrai', 'Dohar', 'Keraniganj', 'Nawabganj', 'Savar', 'Gulshan', 'Banani', 'Mirpur', 'Uttara', 'Dhanmondi', 'Mohammadpur', 'Badda', 'Motijheel', 'Tejgaon'],
  Gazipur: ['Gazipur Sadar', 'Kaliakair', 'Kaliganj', 'Kapasia', 'Sreepur', 'Tongi'],
  Narayanganj: ['Narayanganj Sadar', 'Araihazar', 'Bandar', 'Rupganj', 'Sonargaon'],
  Narsingdi: ['Narsingdi Sadar', 'Belabo', 'Monohardi', 'Palash', 'Raipura', 'Shibpur'],
  Tangail: ['Tangail Sadar', 'Basail', 'Bhuapur', 'Delduar', 'Dhanbari', 'Ghatail', 'Gopalpur', 'Kalihati', 'Madhupur', 'Mirzapur', 'Nagarpur', 'Sakhipur'],
  Kishoreganj: ['Kishoreganj Sadar', 'Austagram', 'Bajitpur', 'Bhairab', 'Hossainpur', 'Itna', 'Karimganj', 'Katiadi', 'Kuliarchar', 'Mithamain', 'Nikli', 'Pakundia', 'Tarail'],
  Manikganj: ['Manikganj Sadar', 'Daulatpur', 'Ghior', 'Harirampur', 'Saturia', 'Shivalaya', 'Singair'],
  Munshiganj: ['Munshiganj Sadar', 'Gazaria', 'Lohajang', 'Sirajdikhan', 'Sreenagar', 'Tongibari'],
  Faridpur: ['Faridpur Sadar', 'Alfadanga', 'Bhanga', 'Boalmari', 'Charbhadrasan', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha'],
  Gopalganj: ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'],
  Madaripur: ['Madaripur Sadar', 'Kalkini', 'Rajoir', 'Shibchar', 'Dasar'],
  Rajbari: ['Rajbari Sadar', 'Baliakandi', 'Goalandaghat', 'Kalukhali', 'Pangsha'],
  Shariatpur: ['Shariatpur Sadar', 'Bhedarganj', 'Damudya', 'Gosairhat', 'Naria', 'Zajira'],

  // Chattogram Division
  Chattogram: ['Anwara', 'Banshkhali', 'Boalkhali', 'Chandanaish', 'Fatikchhari', 'Hathazari', 'Karnaphuli', 'Lohagara', 'Mirsharai', 'Patiya', 'Rangunia', 'Raozan', 'Sandwip', 'Satkania', 'Sitakunda', 'Pahartali', 'Kotwali', 'Panchlaish'],
  "Cox's Bazar": ["Cox's Bazar Sadar", 'Chakaria', 'Eidgaon', 'Kutubdia', 'Maheshkhali', 'Pekua', 'Ramu', 'Teknaf', 'Ukhiya'],
  Cumilla: ['Cumilla Adarsha Sadar', 'Barura', 'Brahmanpara', 'Burichang', 'Chandina', 'Chauddagram', 'Daudkandi', 'Debidwar', 'Homna', 'Laksam', 'Lalmai', 'Meghna', 'Monohargonj', 'Muradnagar', 'Nangalkot', 'Titas'],
  Brahmanbaria: ['Brahmanbaria Sadar', 'Akhaura', 'Ashuganj', 'Bancharampur', 'Bijoynagar', 'Kasba', 'Nabinagar', 'Nasirnagar', 'Sarail'],
  Chandpur: ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Haziganj', 'Kachua', 'Matlab Dakshin', 'Matlab Uttar', 'Shahrasti'],
  Noakhali: ['Noakhali Sadar', 'Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Kabirhat', 'Senbagh', 'Sonaimuri', 'Subarnachar'],
  Feni: ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Fulgazi', 'Parshuram', 'Sonagazi'],
  Lakshmipur: ['Lakshmipur Sadar', 'Kamalnagar', 'Raipur', 'Ramganj', 'Ramgati'],
  Rangamati: ['Rangamati Sadar', 'Bagaichhari', 'Barkal', 'Belaichhari', 'Juraichhari', 'Kaptai', 'Kawkhali', 'Langadu', 'Naniarchar', 'Rajasthali'],
  Bandarban: ['Bandarban Sadar', 'Alikadam', 'Lama', 'Naikhongchhari', 'Rowangchhari', 'Ruma', 'Thanchi'],
  Khagrachhari: ['Khagrachhari Sadar', 'Dighinala', 'Guimara', 'Lakshmichhari', 'Mahalchhari', 'Manikchhari', 'Matiranga', 'Panchhari', 'Ramgarh'],

  // Rajshahi Division
  Rajshahi: ['Bagha', 'Bagmara', 'Charghat', 'Durgapur', 'Godagari', 'Mohanpur', 'Paba', 'Puthia', 'Tanore', 'Boalia', 'Motihar'],
  Bogura: ['Bogura Sadar', 'Adamdighi', 'Dhunat', 'Dhupchanchia', 'Gabtali', 'Kahaloo', 'Nandigram', 'Sariakandi', 'Shajahanpur', 'Sherpur', 'Shibganj', 'Sonatola'],
  Pabna: ['Pabna Sadar', 'Atgharia', 'Bera', 'Bhangura', 'Chatmohar', 'Faridpur', 'Ishwardi', 'Santhia', 'Sujanagar'],
  Sirajganj: ['Sirajganj Sadar', 'Belkuchi', 'Chauhali', 'Kamarkhanda', 'Kazipur', 'Raiganj', 'Shahjadpur', 'Tarash', 'Ullahpara'],
  Naogaon: ['Naogaon Sadar', 'Atrai', 'Badalgachhi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Sapahar'],
  Natore: ['Natore Sadar', 'Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Naldanga', 'Singra'],
  Chapainawabganj: ['Chapainawabganj Sadar', 'Bholahat', 'Gomastapur', 'Nachole', 'Shibganj'],
  Joypurhat: ['Joypurhat Sadar', 'Akkelpur', 'Kalai', 'Khetlal', 'Panchbibi'],

  // Khulna Division
  Khulna: ['Batiaghata', 'Dacope', 'Dighalia', 'Dumuria', 'Koyra', 'Paikgachha', 'Phultala', 'Rupsha', 'Terokhada', 'Khalishpur', 'Sonadanga'],
  Jashore: ['Jashore Sadar', 'Abhaynagar', 'Bagherpara', 'Chaugachha', 'Jhikargachha', 'Keshabpur', 'Manirampur', 'Sharsha'],
  Kushtia: ['Kushtia Sadar', 'Bheramara', 'Daulatpur', 'Khoksa', 'Kumarkhali', 'Mirpur'],
  Jhenaidah: ['Jhenaidah Sadar', 'Harinakunda', 'Kaliganj', 'Kotchandpur', 'Maheshpur', 'Shailkupa'],
  Satkhira: ['Satkhira Sadar', 'Assasuni', 'Debhata', 'Kalaroa', 'Kaliganj', 'Shyamnagar', 'Tala'],
  Bagerhat: ['Bagerhat Sadar', 'Chitalmari', 'Fakirhat', 'Kachua', 'Mollahat', 'Mongla', 'Morrelganj', 'Rampal', 'Sarankhola'],
  Chuadanga: ['Chuadanga Sadar', 'Alamdanga', 'Damurhuda', 'Jibannagar'],
  Meherpur: ['Meherpur Sadar', 'Gangni', 'Mujibnagar'],
  Narail: ['Narail Sadar', 'Kalia', 'Lohagara'],
  Magura: ['Magura Sadar', 'Mohammadpur', 'Shalikha', 'Sreepur'],

  // Barishal Division
  Barishal: ['Barishal Sadar', 'Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Gaurnadi', 'Hizla', 'Mehendiganj', 'Muladi', 'Wazirpur'],
  Patuakhali: ['Patuakhali Sadar', 'Bauphal', 'Dashmina', 'Dumki', 'Galachipa', 'Kalapara', 'Mirzaganj', 'Rangabali'],
  Bhola: ['Bhola Sadar', 'Borhanuddin', 'Char Fasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'],
  Pirojpur: ['Pirojpur Sadar', 'Bhandaria', 'Kawkhali', 'Mathbaria', 'Nazirpur', 'Nesarabad', 'Indurkani'],
  Barguna: ['Barguna Sadar', 'Amtali', 'Bamna', 'Betagi', 'Patharghata', 'Taltali'],
  Jhalokati: ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'],

  // Sylhet Division
  Sylhet: ['Sylhet Sadar', 'Balaganj', 'Beanibazar', 'Bishwanath', 'Companiganj', 'Dakshin Surma', 'Fenchuganj', 'Golapganj', 'Gowainghat', 'Jaintiapur', 'Kanaighat', 'Osmani Nagar', 'Zakiganj'],
  Moulvibazar: ['Moulvibazar Sadar', 'Barlekha', 'Juri', 'Kamalganj', 'Kulaura', 'Rajnagar', 'Sreemangal'],
  Habiganj: ['Habiganj Sadar', 'Ajmiriganj', 'Bahubal', 'Baniyachong', 'Chunarughat', 'Lakhai', 'Madhabpur', 'Nabiganj', 'Shaistaganj'],
  Sunamganj: ['Sunamganj Sadar', 'Bishwamvarpur', 'Chhatak', 'Dakshin Sunamganj', 'Derai', 'Dharamapasha', 'Dowarabazar', 'Jagannathpur', 'Jamalganj', 'Sullah', 'Tahirpur'],

  // Rangpur Division
  Rangpur: ['Rangpur Sadar', 'Badarganj', 'Gangachhara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Taraganj'],
  Dinajpur: ['Dinajpur Sadar', 'Birampur', 'Birganj', 'Biral', 'Bochaganj', 'Chirirbandar', 'Fulbari', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur'],
  Gaibandha: ['Gaibandha Sadar', 'Fulchhari', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Saghata', 'Sundarganj'],
  Kurigram: ['Kurigram Sadar', 'Bhurungamari', 'Char Rajibpur', 'Chilmari', 'Nageshwari', 'Phulbari', 'Rajarhat', 'Raomari', 'Ulipur'],
  Lalmonirhat: ['Lalmonirhat Sadar', 'Aditmari', 'Hatibandha', 'Kaliganj', 'Patgram'],
  Nilphamari: ['Nilphamari Sadar', 'Dimla', 'Domar', 'Jaldhaka', 'Kishoreganj', 'Saidpur'],
  Panchagarh: ['Panchagarh Sadar', 'Atwari', 'Boda', 'Debiganj', 'Tetulia'],
  Thakurgaon: ['Thakurgaon Sadar', 'Baliadangi', 'Haripur', 'Pirganj', 'Ranisankail'],

  // Mymensingh Division
  Mymensingh: ['Mymensingh Sadar', 'Bhaluka', 'Dhobaura', 'Fulbaria', 'Gafargaon', 'Gauripur', 'Haluaghat', 'Ishwarganj', 'Muktagachha', 'Nandail', 'Phulpur', 'Tara Khanda', 'Trishal'],
  Jamalpur: ['Jamalpur Sadar', 'Baksiganj', 'Dewanganj', 'Islampur', 'Madarganj', 'Melandaha', 'Sarishabari'],
  Netrokona: ['Netrokona Sadar', 'Atpara', 'Barhatta', 'Durgapur', 'Kalmakanda', 'Kendua', 'Khaliajuri', 'Madan', 'Mohanganj', 'Purbadhala'],
  Sherpur: ['Sherpur Sadar', 'Jhenaigati', 'Nakla', 'Nalitabari', 'Sreebardi'],
};

export function getUpazilasForLocation(divisionName?: string, districtName?: string): string[] {
  if (districtName && districtName !== 'all') {
    const set = new Set<string>(
      BANGLADESH_UPAZILAS_BY_DISTRICT[districtName] ||
        BANGLADESH_UPAZILAS_BY_DISTRICT[
          Object.keys(BANGLADESH_UPAZILAS_BY_DISTRICT).find(
            (k) => k.toLowerCase() === districtName.toLowerCase(),
          ) || ''
        ] ||
        [],
    );
    try {
      const dist = getDistrictByName(districtName);
      if (dist?.id) {
        for (const u of getUpazilasByDistrict(dist.id) || []) {
          if (u?.name) set.add(u.name);
        }
      }
    } catch {}
    return Array.from(set);
  }
  if (divisionName && divisionName !== 'all') {
    const div = BANGLADESH_DIVISIONS_DATA.find(
      (d) => d.name.toLowerCase() === divisionName.toLowerCase(),
    );
    if (!div) return [];
    const set = new Set<string>();
    for (const dist of div.districts) {
      for (const upa of BANGLADESH_UPAZILAS_BY_DISTRICT[dist.name] || []) {
        set.add(upa);
      }
    }
    return Array.from(set);
  }
  const all = new Set<string>();
  for (const list of Object.values(BANGLADESH_UPAZILAS_BY_DISTRICT)) {
    for (const upa of list) all.add(upa);
  }
  return Array.from(all).sort();
}

// Real Bangladesh Mouza (গ্রাম / Revenue Village with JL No.) by Upazila & District
export const BANGLADESH_MOUZAS_BY_UPAZILA: Record<string, string[]> = {
  'Netrokona Sadar': ['১ - ডেঙ্গা', '২ - ময়লাকান্দা', '৩ - নপাই', '৪ - সাতপাই', '৫ - টেঙ্গুয়া', '৬ - ধীতপুর', '৭ - আটপাড়া', '৮ - চল্লিশা', '৯ - কাইলাটি', '১০ - মদনপুর'],
  'Savar': ['১ - আশুলিয়া', '২ - জামগড়া', '৩ - কাঠগড়া', '৪ - ইয়ারপুর', '৫ - তৈয়বপুর', '৬ - বাইপাইল', '৭ - বিরুলিয়া', '৮ - ভাকুর্তা', '৯ - তেঁতুলঝোড়া', '১০ - পাথালিয়া', '১১ - গেন্ডা', '১২ - সাভার'],
  'Badda': ['১ - সাতারকুল', '২ - বেরাইদ', '৩ - বাড্ডা', '৪ - ভাটারা', '৫ - জোয়ার সাহারা', '৬ - নন্দীপাড়া'],
  'Keraniganj': ['১ - জিনজিরা', '২ - কোন্ডা', '৩ - রুহিতপুর', '৪ - শুভাঢ্যা', '৫ - কলাতিয়া', '৬ - হযরতপুর', '৭ - বাস্তা'],
  'Dhamrai': ['১ - ধামরাই', '২ - কুশুরা', '৩ - বালিয়া', '৪ - নান্নার', '৫ - সুতিপাড়া', '৬ - সোমভাগ', '৭ - কুল্লা'],
  'Gazipur Sadar': ['১ - জয়দেবপুর', '২ - ধীরাশ্রম', '৩ - বাসন', '৪ - গাজীপুর', '৫ - কাউলতিয়া', '৬ - মির্জাপুর', '৭ - পুবাইল', '৮ - সালনা'],
  'Sreepur': ['১ - শ্রীপুর', '২ - মাওনা', '৩ - বরমী', '৪ - কাওরাইদ', '৫ - রাজাবাড়ী', '৬ - তেলিহাটি'],
  'Kaliakair': ['১ - কালিয়াকৈর', '২ - মৌচাক', '৩ - সফিপুর', '৪ - আটাবহ', '৫ - বোয়ালী'],
  'Rupganj': ['১ - রূপসী', '২ - ভূলতা', '৩ - কাঞ্চন', '৪ - মুড়াপাড়া', '৫ - তারাবো', '৬ - গোলাকান্দাইল'],
  'Sonargaon': ['১ - মোগরাপাড়া', '২ - কাঁচপুর', '৩ - সনমান্দী', '৪ - জামপুর', '৫ - বারদী', '৬ - পিরোজপুর'],
  'Hathazari': ['১ - হাটহাজারী', '২ - ফতেয়াবাদ', '৩ - মদুনাঘাট', '৪ - চিকনদণ্ডী', '৫ - মেখল', '৬ - গড়দুয়ারা'],
  'Sitakunda': ['১ - সীতাকুণ্ড', '২ - ভাটিয়ারী', '৩ - কুমিরা', '৪ - বাড়বকুণ্ড', '৫ - সলিমপুর', '৬ - ফৌজদারহাট'],
  'Sylhet Sadar': ['১ - খাদিমনগর', '২ - খাদিমপাড়া', '৩ - টুকেরবাজার', '৪ - আখালিয়া', '৫ - জালালাবাদ', '৬ - মোগলগাঁও'],
  'Mymensingh Sadar': ['১ - আকুয়া', '২ - ভাবখালী', '৩ - চর ঈশ্বরদিয়া', '৪ - কেওয়াটখালী', '৫ - মাসকান্দা', '৬ - শম্ভুগঞ্জ'],
  'Gauripur': ['১ - গৌরীপুর', '২ - বোকাইনগর', '৩ - রামগোপালপুর', '৪ - ডৌহাখলা', '৫ - মাওহা', '৬ - সহনাটী', '৭ - অচিন্তপুর', '৮ - ভাংনামারী', '৯ - সিধলা', '১০ - মইলাকান্দা'],
  'Trishal': ['১ - ত্রিশাল', '২ - ধানীখোলা', '৩ - বালিপাড়া', '৪ - কানিহারী', '৫ - আমিরাবাড়ী', '৬ - বৈলর', '৭ - রামপুর', '৮ - মঠবাড়ী'],
  'Bhaluka': ['১ - ভালুকা', '২ - হবিরবাড়ী', '৩ - মল্লিকবাড়ী', '৪ - ডাকাতিয়া', '৫ - ভরাডোবা', '৬ - মেদুয়ারী', '৭ - উথুরা', '৮ - কাচিনা'],
  'Muktagachha': ['১ - মুক্তাগাছা', '২ - দুল্লা', '৩ - বড়গ্রাম', '৪ - কুমারগাতা', '৫ - বাঁশাটি', '৬ - মানকোন', '৭ - ঘোগা'],
  'Phulpur': ['১ - ফুলপুর', '২ - ছনধরা', '৩ - রামভদ্রপুর', '৪ - ভাইটকান্দি', '৫ - সিংহেশ্বর', '৬ - বালিয়া'],
  'Ishwarganj': ['১ - ঈশ্বরগঞ্জ', '২ - সোহাগী', '৩ - সরিষা', '৪ - আঠারবাড়ী', '৫ - মাইজবাগ', '৬ - মগটুলা'],
  'Nandail': ['১ - নান্দাইল', '২ - মোয়াজ্জেমপুর', '৩ - গাংগাইল', '৪ - চণ্ডীপাশা', '৫ - মুশুল্লী', '৬ - খারুয়া'],
  'Gafargaon': ['১ - গফরগাঁও', '২ - পাগলা', '৩ - রসুলপুর', '৪ - মশাখালী', '৫ - যশরা', '৬ - নিগুয়ারী'],
  'Fulbaria': ['১ - ফুলবাড়ীয়া', '২ - বালিয়ান', '৩ - রাধাকানাই', '৪ - কুশমাইল', '৫ - এনায়েতপুর', '৬ - ভবানীপুর'],
  'Haluaghat': ['১ - হালুয়াঘাট', '২ - ভুবনকুড়া', '৩ - জয়রামকুড়া', '৪ - গাজিরভিটা', '৫ - শাকুয়াই', '৬ - নড়াইল'],
};

export const BANGLADESH_MOUZAS_BY_DISTRICT: Record<string, string[]> = {
  Dhaka: [
    '১ - আশুলিয়া', '২ - জামগড়া', '৩ - কাঠগড়া', '৪ - ইয়ারপুর', '৫ - তৈয়বপুর',
    '৬ - বাইপাইল', '৭ - বিরুলিয়া', '৮ - ভাকুর্তা', '৯ - তেঁতুলঝোড়া', '১০ - সাতারকুল',
    '১১ - বেরাইদ', '১২ - নন্দীপাড়া', '১৩ - জোয়ার সাহারা', '১৪ - ডুমনি', '১৫ - পাতিরা',
    '১৬ - মাতুয়াইল', '১৭ - জিনজিরা', '১৮ - কোন্ডা', '১৯ - রুহিতপুর', '২০ - শুভাঢ্যা',
  ],
  Gazipur: [
    '১ - ধীরাশ্রম', '২ - বাসন', '৩ - সালনা', '৪ - ভাদুন', '৫ - পুবাইল',
    '৬ - কাশিমপুর', '৭ - কোনাবাড়ী', '৮ - মাওনা', '৯ - বরমী', '১০ - মৌচাক', '১১ - সফিপুর', '১২ - রাজাবাড়ী',
  ],
  Narayanganj: [
    '১ - ফতুল্লা', '২ - কুতুবপুর', '৩ - এনায়েতনগর', '৪ - পাগলা', '৫ - রূপসী',
    '৬ - ভূলতা', '৭ - কাঞ্চন', '৮ - মুড়াপাড়া', '৯ - তারাবো', '১০ - কাঁচপুর', '১১ - মদনপুর',
  ],
  Narsingdi: [
    '১ - চর সিন্ধুর', '২ - ঘোড়াশাল', '৩ - জিনারদী', '৪ - মাধবদী', '৫ - পাঁচদোনা', '৬ - শেখেরচর',
  ],
  Tangail: [
    '১ - চড়াবাড়ী', '২ - এলেঙ্গা', '৩ - করটিয়া', '৪ - কাগমারী', '৫ - পোড়াবাড়ী', '৬ - সন্তোষ',
  ],
  Munshiganj: [
    '১ - ভাগ্যকুল', '২ - হাসাড়া', '৩ - কুচিয়ামোড়া', '৪ - মাওয়া', '৫ - মিরকাদিম', '৬ - নিমতলা', '৭ - রিকাবীবাজার',
  ],
  Manikganj: [
    '১ - আরিচা', '২ - বানিয়াজুড়ি', '৩ - বেতিলা', '৪ - ঝিটকা', '৫ - পাটুরিয়া',
  ],
  Chattogram: [
    '১ - আন্দরকিল্লা', '২ - বাকলিয়া', '৩ - বাড়বকুণ্ড', '৪ - ভাটিয়ারী', '৫ - ফৌজদারহাট',
    '৬ - হালিশহর', '৭ - কালুরঘাট', '৮ - কাট্টলী', '৯ - কুমিরা', '১০ - মদুনাঘাট', '১১ - নাসিরাবাদ', '১২ - পতেঙ্গা',
  ],
  "Cox's Bazar": [
    '১ - বাহারছড়া', '২ - ডুলাহাজারা', '৩ - ঝিলংজা', '৪ - কলাতলী', '৫ - খুরুশকুল', '৬ - হিমছড়ি', '৭ - ইনানী',
  ],
  Cumilla: [
    '১ - আলিকরা', '২ - বিবিরবাজার', '৩ - গৌরীপুর', '৪ - জাঙ্গালিয়া', '৫ - কান্দিরপাড়', '৬ - কোটবাড়ী', '৭ - ময়নামতি', '৮ - পদুয়া',
  ],
  Rajshahi: [
    '১ - আলুপট্টি', '২ - বিনোদপুর', '৩ - কাশিয়াডাঙ্গা', '৪ - কাজলা', '৫ - নওহাটা', '৬ - সপুরা', '৭ - তালাইমারী',
  ],
  Bogura: [
    '১ - চকলোকমান', '২ - গোকুল', '৩ - মহাস্থানগড়', '৪ - মাটিডালি', '৫ - সান্তাহার', '৬ - সাতমাথা',
  ],
  Khulna: [
    '১ - আড়ংঘাটা', '২ - বয়রা', '৩ - চুকনগর', '৪ - গল্লামারী', '৫ - লবণচরা', '৬ - রায়ের মহল', '৭ - শিরোমণি',
  ],
  Jashore: [
    '১ - আরবপুর', '২ - বেনাপোল', '৩ - চাঁচড়া', '৪ - ঝুমঝুমপুর', '৫ - নওয়াপাড়া', '৬ - রূপদিয়া',
  ],
  Sylhet: [
    '১ - আখালিয়া', '২ - আম্বরখানা', '৩ - বটেশ্বর', '৪ - কদমতলী', '৫ - খাদিমনগর', '৬ - লামাবাজার', '৭ - মেন্দিবাগ', '৮ - শাহপরান', '৯ - টিলাগড়', '১০ - টুকেরবাজার',
  ],
  Barishal: [
    '১ - চরকাউয়া', '২ - কাশীপুর', '৩ - কাউনিয়া', '৪ - নথুল্লাবাদ', '৫ - রূপাতলী', '৬ - সাগরদী',
  ],
  Rangpur: [
    '১ - আলমনগর', '২ - ধাপ', '৩ - মাহিগঞ্জ', '৪ - মডার্ন মোড়', '৫ - তাজহাট',
  ],
  Mymensingh: [
    '১ - আকুয়া', '২ - ভাবখালী', '৩ - চর ঈশ্বরদিয়া', '৪ - কেওয়াটখালী', '৫ - মাসকান্দা', '৬ - শম্ভুগঞ্জ',
  ],
  Netrokona: [
    '১ - ডেঙ্গা', '২ - ময়লাকান্দা', '৩ - নপাই', '৪ - সাতপাই', '৫ - টেঙ্গুয়া', '৬ - ধীতপুর', '৭ - চল্লিশা', '৮ - কাইলাটি',
  ],
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnNum(n: number): string {
  return String(n)
    .split('')
    .map((ch) => BN_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export function getMouzasForLocation(
  divisionName?: string,
  districtName?: string,
  upazilaName?: string,
): string[] {
  if (upazilaName && upazilaName !== 'all') {
    const upaKey =
      Object.keys(BANGLADESH_MOUZAS_BY_UPAZILA).find(
        (k) => k.toLowerCase() === upazilaName.toLowerCase(),
      ) || '';
    const curated = upaKey ? [...BANGLADESH_MOUZAS_BY_UPAZILA[upaKey]] : [];
    const seen = new Set(curated.map((c) => c.replace(/^[০-৯0-9]+\s*-\s*/, '').trim()));

    try {
      const cleanUpa = upazilaName.replace(/\s+Sadar$/i, '').trim();
      const upaObj = getUpazilaByName(upazilaName) || getUpazilaByName(cleanUpa);
      if (upaObj) {
        const areas = [
          ...(upaObj.unions || []),
          ...(upaObj.pourosovas || []),
        ];
        let idx = curated.length + 1;
        for (const area of areas) {
          const label = String(area?.nameBn || area?.name || '').trim();
          if (!label || seen.has(label)) continue;
          seen.add(label);
          curated.push(`${toBnNum(idx)} - ${label}`);
          idx++;
        }
      }
    } catch {}

    return curated;
  }
  if (districtName && districtName !== 'all') {
    const exact = BANGLADESH_MOUZAS_BY_DISTRICT[districtName];
    if (exact) return exact;
    const foundKey = Object.keys(BANGLADESH_MOUZAS_BY_DISTRICT).find(
      (k) => k.toLowerCase() === districtName.toLowerCase(),
    );
    return foundKey ? BANGLADESH_MOUZAS_BY_DISTRICT[foundKey] : [];
  }
  if (divisionName && divisionName !== 'all') {
    const div = BANGLADESH_DIVISIONS_DATA.find(
      (d) => d.name.toLowerCase() === divisionName.toLowerCase(),
    );
    if (!div) return [];
    const set = new Set<string>();
    for (const dist of div.districts) {
      for (const m of BANGLADESH_MOUZAS_BY_DISTRICT[dist.name] || []) set.add(m);
    }
    return Array.from(set);
  }
  const all = new Set<string>();
  for (const list of Object.values(BANGLADESH_MOUZAS_BY_DISTRICT)) {
    for (const m of list) all.add(m);
  }
  return Array.from(all);
}



