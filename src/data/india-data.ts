/**
 * Reference data for generating realistic Indian candidate records.
 * Cities, PIN codes and passport offices are real; people, employers and
 * numbers generated from this data are fictitious.
 */

export type Region =
  | 'north' | 'punjab' | 'kerala' | 'tamil' | 'telugu' | 'karnataka' | 'west' | 'east' | 'northeast' | 'kashmir';

export interface CityInfo {
  city: string;
  district: string;
  state: string;
  pin: string;
  /** Regional Passport Office and its 2-letter file-number prefix (sample codes) */
  rpo: string;
  rpoCode: string;
  region: Region;
  /** Relative share of overseas candidates (major emigration states weigh more) */
  weight: number;
  language: string;
}

/** Compact row: city, district, state, PIN, passport office, office code, name region, weight, language */
type Row = [string, string, string, string, string, string, Region, number, string];
const row = ([city, district, state, pin, rpo, rpoCode, region, weight, language]: Row): CityInfo => ({
  city, district, state, pin, rpo, rpoCode, region, weight, language,
});

/**
 * Every state and union territory of India, with its main cities. PIN codes are
 * the head-office codes of those cities; people generated from them are fictitious.
 */
export const CITIES: CityInfo[] = ([
  // ---------------- States ----------------
  // Andhra Pradesh
  ['Visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', '530001', 'Visakhapatnam', 'VS', 'telugu', 2, 'Telugu'],
  ['Vijayawada', 'NTR', 'Andhra Pradesh', '520001', 'Vijayawada', 'VJ', 'telugu', 2, 'Telugu'],
  ['Guntur', 'Guntur', 'Andhra Pradesh', '522001', 'Vijayawada', 'VJ', 'telugu', 2, 'Telugu'],
  ['Tirupati', 'Tirupati', 'Andhra Pradesh', '517501', 'Vijayawada', 'VJ', 'telugu', 1, 'Telugu'],
  ['Nellore', 'Sri Potti Sriramulu Nellore', 'Andhra Pradesh', '524001', 'Vijayawada', 'VJ', 'telugu', 1, 'Telugu'],
  ['Kakinada', 'Kakinada', 'Andhra Pradesh', '533001', 'Visakhapatnam', 'VS', 'telugu', 1, 'Telugu'],
  ['Kurnool', 'Kurnool', 'Andhra Pradesh', '518001', 'Vijayawada', 'VJ', 'telugu', 1, 'Telugu'],
  // Arunachal Pradesh
  ['Itanagar', 'Papum Pare', 'Arunachal Pradesh', '791111', 'Guwahati', 'GH', 'northeast', 0.4, 'English'],
  ['Naharlagun', 'Papum Pare', 'Arunachal Pradesh', '791110', 'Guwahati', 'GH', 'northeast', 0.3, 'English'],
  ['Pasighat', 'East Siang', 'Arunachal Pradesh', '791102', 'Guwahati', 'GH', 'northeast', 0.2, 'English'],
  // Assam
  ['Guwahati', 'Kamrup Metropolitan', 'Assam', '781001', 'Guwahati', 'GH', 'east', 1, 'Assamese'],
  ['Dibrugarh', 'Dibrugarh', 'Assam', '786001', 'Guwahati', 'GH', 'east', 0.6, 'Assamese'],
  ['Silchar', 'Cachar', 'Assam', '788001', 'Guwahati', 'GH', 'east', 0.6, 'Bengali'],
  ['Jorhat', 'Jorhat', 'Assam', '785001', 'Guwahati', 'GH', 'east', 0.5, 'Assamese'],
  ['Tezpur', 'Sonitpur', 'Assam', '784001', 'Guwahati', 'GH', 'east', 0.4, 'Assamese'],
  // Bihar
  ['Patna', 'Patna', 'Bihar', '800001', 'Patna', 'PT', 'north', 3, 'Hindi'],
  ['Siwan', 'Siwan', 'Bihar', '841226', 'Patna', 'PT', 'north', 4, 'Hindi'],
  ['Gopalganj', 'Gopalganj', 'Bihar', '841428', 'Patna', 'PT', 'north', 3, 'Hindi'],
  ['Gaya', 'Gaya', 'Bihar', '823001', 'Patna', 'PT', 'north', 2, 'Hindi'],
  ['Muzaffarpur', 'Muzaffarpur', 'Bihar', '842001', 'Patna', 'PT', 'north', 2, 'Hindi'],
  ['Bhagalpur', 'Bhagalpur', 'Bihar', '812001', 'Patna', 'PT', 'north', 1, 'Hindi'],
  ['Darbhanga', 'Darbhanga', 'Bihar', '846004', 'Patna', 'PT', 'north', 1, 'Hindi'],
  // Chhattisgarh
  ['Raipur', 'Raipur', 'Chhattisgarh', '492001', 'Raipur', 'RP', 'north', 1, 'Hindi'],
  ['Bhilai', 'Durg', 'Chhattisgarh', '490001', 'Raipur', 'RP', 'north', 0.8, 'Hindi'],
  ['Bilaspur', 'Bilaspur', 'Chhattisgarh', '495001', 'Raipur', 'RP', 'north', 0.6, 'Hindi'],
  ['Korba', 'Korba', 'Chhattisgarh', '495677', 'Raipur', 'RP', 'north', 0.4, 'Hindi'],
  // Goa
  ['Panaji', 'North Goa', 'Goa', '403001', 'Panaji', 'GO', 'west', 1, 'Konkani'],
  ['Margao', 'South Goa', 'Goa', '403601', 'Panaji', 'GO', 'west', 1, 'Konkani'],
  ['Vasco da Gama', 'South Goa', 'Goa', '403802', 'Panaji', 'GO', 'west', 0.6, 'Konkani'],
  // Gujarat
  ['Ahmedabad', 'Ahmedabad', 'Gujarat', '380001', 'Ahmedabad', 'AH', 'west', 2, 'Gujarati'],
  ['Surat', 'Surat', 'Gujarat', '395003', 'Surat', 'SR', 'west', 1.5, 'Gujarati'],
  ['Vadodara', 'Vadodara', 'Gujarat', '390001', 'Ahmedabad', 'AH', 'west', 1, 'Gujarati'],
  ['Rajkot', 'Rajkot', 'Gujarat', '360001', 'Ahmedabad', 'AH', 'west', 1, 'Gujarati'],
  ['Bhavnagar', 'Bhavnagar', 'Gujarat', '364001', 'Ahmedabad', 'AH', 'west', 0.6, 'Gujarati'],
  ['Jamnagar', 'Jamnagar', 'Gujarat', '361001', 'Ahmedabad', 'AH', 'west', 0.6, 'Gujarati'],
  // Haryana
  ['Gurugram', 'Gurugram', 'Haryana', '122001', 'Chandigarh', 'CH', 'north', 1, 'Hindi'],
  ['Faridabad', 'Faridabad', 'Haryana', '121001', 'Chandigarh', 'CH', 'north', 1, 'Hindi'],
  ['Karnal', 'Karnal', 'Haryana', '132001', 'Chandigarh', 'CH', 'north', 1, 'Hindi'],
  ['Panipat', 'Panipat', 'Haryana', '132103', 'Chandigarh', 'CH', 'north', 0.8, 'Hindi'],
  ['Hisar', 'Hisar', 'Haryana', '125001', 'Chandigarh', 'CH', 'north', 0.8, 'Hindi'],
  ['Rohtak', 'Rohtak', 'Haryana', '124001', 'Chandigarh', 'CH', 'north', 0.6, 'Hindi'],
  // Himachal Pradesh
  ['Shimla', 'Shimla', 'Himachal Pradesh', '171001', 'Shimla', 'SM', 'north', 0.6, 'Hindi'],
  ['Mandi', 'Mandi', 'Himachal Pradesh', '175001', 'Shimla', 'SM', 'north', 0.5, 'Hindi'],
  ['Dharamshala', 'Kangra', 'Himachal Pradesh', '176215', 'Shimla', 'SM', 'north', 0.5, 'Hindi'],
  ['Solan', 'Solan', 'Himachal Pradesh', '173212', 'Shimla', 'SM', 'north', 0.4, 'Hindi'],
  // Jharkhand
  ['Ranchi', 'Ranchi', 'Jharkhand', '834001', 'Ranchi', 'RN', 'north', 1.2, 'Hindi'],
  ['Jamshedpur', 'East Singhbhum', 'Jharkhand', '831001', 'Ranchi', 'RN', 'north', 1, 'Hindi'],
  ['Dhanbad', 'Dhanbad', 'Jharkhand', '826001', 'Ranchi', 'RN', 'north', 1, 'Hindi'],
  ['Bokaro Steel City', 'Bokaro', 'Jharkhand', '827001', 'Ranchi', 'RN', 'north', 0.6, 'Hindi'],
  // Karnataka
  ['Bengaluru', 'Bengaluru Urban', 'Karnataka', '560001', 'Bengaluru', 'BN', 'karnataka', 2, 'Kannada'],
  ['Mysuru', 'Mysuru', 'Karnataka', '570001', 'Bengaluru', 'BN', 'karnataka', 1, 'Kannada'],
  ['Mangaluru', 'Dakshina Kannada', 'Karnataka', '575001', 'Bengaluru', 'BN', 'karnataka', 2, 'Kannada'],
  ['Udupi', 'Udupi', 'Karnataka', '576101', 'Bengaluru', 'BN', 'karnataka', 1.5, 'Kannada'],
  ['Hubballi', 'Dharwad', 'Karnataka', '580020', 'Bengaluru', 'BN', 'karnataka', 0.8, 'Kannada'],
  ['Belagavi', 'Belagavi', 'Karnataka', '590001', 'Bengaluru', 'BN', 'karnataka', 0.6, 'Kannada'],
  // Kerala
  ['Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', '695001', 'Thiruvananthapuram', 'TV', 'kerala', 5, 'Malayalam'],
  ['Kollam', 'Kollam', 'Kerala', '691001', 'Thiruvananthapuram', 'TV', 'kerala', 3, 'Malayalam'],
  ['Kottayam', 'Kottayam', 'Kerala', '686001', 'Kochi', 'CO', 'kerala', 3, 'Malayalam'],
  ['Kochi', 'Ernakulam', 'Kerala', '682011', 'Kochi', 'CO', 'kerala', 5, 'Malayalam'],
  ['Thrissur', 'Thrissur', 'Kerala', '680001', 'Kochi', 'CO', 'kerala', 4, 'Malayalam'],
  ['Palakkad', 'Palakkad', 'Kerala', '678001', 'Kochi', 'CO', 'kerala', 2, 'Malayalam'],
  ['Malappuram', 'Malappuram', 'Kerala', '676505', 'Malappuram', 'ML', 'kerala', 6, 'Malayalam'],
  ['Kozhikode', 'Kozhikode', 'Kerala', '673001', 'Kozhikode', 'KZ', 'kerala', 5, 'Malayalam'],
  ['Kannur', 'Kannur', 'Kerala', '670001', 'Kozhikode', 'KZ', 'kerala', 4, 'Malayalam'],
  ['Kasaragod', 'Kasaragod', 'Kerala', '671121', 'Kozhikode', 'KZ', 'kerala', 2, 'Malayalam'],
  // Madhya Pradesh
  ['Bhopal', 'Bhopal', 'Madhya Pradesh', '462001', 'Bhopal', 'BP', 'north', 1, 'Hindi'],
  ['Indore', 'Indore', 'Madhya Pradesh', '452001', 'Bhopal', 'BP', 'north', 1, 'Hindi'],
  ['Jabalpur', 'Jabalpur', 'Madhya Pradesh', '482001', 'Bhopal', 'BP', 'north', 0.6, 'Hindi'],
  ['Gwalior', 'Gwalior', 'Madhya Pradesh', '474001', 'Bhopal', 'BP', 'north', 0.6, 'Hindi'],
  ['Ujjain', 'Ujjain', 'Madhya Pradesh', '456001', 'Bhopal', 'BP', 'north', 0.5, 'Hindi'],
  // Maharashtra
  ['Mumbai', 'Mumbai Suburban', 'Maharashtra', '400069', 'Mumbai', 'BO', 'west', 3, 'Marathi'],
  ['Thane', 'Thane', 'Maharashtra', '400601', 'Thane', 'TH', 'west', 1.5, 'Marathi'],
  ['Pune', 'Pune', 'Maharashtra', '411001', 'Pune', 'PN', 'west', 2, 'Marathi'],
  ['Nagpur', 'Nagpur', 'Maharashtra', '440001', 'Nagpur', 'NG', 'west', 1, 'Marathi'],
  ['Nashik', 'Nashik', 'Maharashtra', '422001', 'Mumbai', 'BO', 'west', 1, 'Marathi'],
  ['Chhatrapati Sambhajinagar', 'Chhatrapati Sambhajinagar', 'Maharashtra', '431001', 'Mumbai', 'BO', 'west', 0.8, 'Marathi'],
  ['Kolhapur', 'Kolhapur', 'Maharashtra', '416001', 'Pune', 'PN', 'west', 0.8, 'Marathi'],
  // Manipur
  ['Imphal', 'Imphal West', 'Manipur', '795001', 'Guwahati', 'GH', 'northeast', 0.5, 'Manipuri'],
  ['Thoubal', 'Thoubal', 'Manipur', '795138', 'Guwahati', 'GH', 'northeast', 0.3, 'Manipuri'],
  ['Churachandpur', 'Churachandpur', 'Manipur', '795128', 'Guwahati', 'GH', 'northeast', 0.3, 'English'],
  // Meghalaya
  ['Shillong', 'East Khasi Hills', 'Meghalaya', '793001', 'Guwahati', 'GH', 'northeast', 0.6, 'English'],
  ['Tura', 'West Garo Hills', 'Meghalaya', '794001', 'Guwahati', 'GH', 'northeast', 0.3, 'English'],
  ['Jowai', 'West Jaintia Hills', 'Meghalaya', '793150', 'Guwahati', 'GH', 'northeast', 0.2, 'English'],
  // Mizoram
  ['Aizawl', 'Aizawl', 'Mizoram', '796001', 'Guwahati', 'GH', 'northeast', 0.5, 'Mizo'],
  ['Lunglei', 'Lunglei', 'Mizoram', '796701', 'Guwahati', 'GH', 'northeast', 0.2, 'Mizo'],
  ['Champhai', 'Champhai', 'Mizoram', '796321', 'Guwahati', 'GH', 'northeast', 0.2, 'Mizo'],
  // Nagaland
  ['Kohima', 'Kohima', 'Nagaland', '797001', 'Guwahati', 'GH', 'northeast', 0.4, 'English'],
  ['Dimapur', 'Dimapur', 'Nagaland', '797112', 'Guwahati', 'GH', 'northeast', 0.5, 'English'],
  ['Mokokchung', 'Mokokchung', 'Nagaland', '798601', 'Guwahati', 'GH', 'northeast', 0.2, 'English'],
  // Odisha
  ['Bhubaneswar', 'Khordha', 'Odisha', '751001', 'Bhubaneswar', 'BB', 'east', 1.5, 'Odia'],
  ['Cuttack', 'Cuttack', 'Odisha', '753001', 'Bhubaneswar', 'BB', 'east', 1, 'Odia'],
  ['Rourkela', 'Sundargarh', 'Odisha', '769001', 'Bhubaneswar', 'BB', 'east', 0.8, 'Odia'],
  ['Berhampur', 'Ganjam', 'Odisha', '760001', 'Bhubaneswar', 'BB', 'east', 1.2, 'Odia'],
  ['Sambalpur', 'Sambalpur', 'Odisha', '768001', 'Bhubaneswar', 'BB', 'east', 0.6, 'Odia'],
  // Punjab
  ['Amritsar', 'Amritsar', 'Punjab', '143001', 'Amritsar', 'AS', 'punjab', 3, 'Punjabi'],
  ['Jalandhar', 'Jalandhar', 'Punjab', '144001', 'Jalandhar', 'JL', 'punjab', 3, 'Punjabi'],
  ['Ludhiana', 'Ludhiana', 'Punjab', '141001', 'Chandigarh', 'CH', 'punjab', 2, 'Punjabi'],
  ['Patiala', 'Patiala', 'Punjab', '147001', 'Chandigarh', 'CH', 'punjab', 1.5, 'Punjabi'],
  ['Bathinda', 'Bathinda', 'Punjab', '151001', 'Chandigarh', 'CH', 'punjab', 1, 'Punjabi'],
  ['Hoshiarpur', 'Hoshiarpur', 'Punjab', '146001', 'Jalandhar', 'JL', 'punjab', 1.5, 'Punjabi'],
  ['Mohali', 'Sahibzada Ajit Singh Nagar', 'Punjab', '160055', 'Chandigarh', 'CH', 'punjab', 1, 'Punjabi'],
  // Rajasthan
  ['Jaipur', 'Jaipur', 'Rajasthan', '302006', 'Jaipur', 'JP', 'north', 2, 'Hindi'],
  ['Jhunjhunu', 'Jhunjhunu', 'Rajasthan', '333001', 'Jaipur', 'JP', 'north', 3, 'Hindi'],
  ['Sikar', 'Sikar', 'Rajasthan', '332001', 'Jaipur', 'JP', 'north', 2, 'Hindi'],
  ['Jodhpur', 'Jodhpur', 'Rajasthan', '342001', 'Jaipur', 'JP', 'north', 1, 'Hindi'],
  ['Udaipur', 'Udaipur', 'Rajasthan', '313001', 'Jaipur', 'JP', 'north', 0.8, 'Hindi'],
  ['Kota', 'Kota', 'Rajasthan', '324001', 'Jaipur', 'JP', 'north', 0.8, 'Hindi'],
  ['Ajmer', 'Ajmer', 'Rajasthan', '305001', 'Jaipur', 'JP', 'north', 0.6, 'Hindi'],
  ['Bikaner', 'Bikaner', 'Rajasthan', '334001', 'Jaipur', 'JP', 'north', 0.6, 'Hindi'],
  // Sikkim
  ['Gangtok', 'Gangtok', 'Sikkim', '737101', 'Kolkata', 'KL', 'northeast', 0.3, 'Nepali'],
  ['Namchi', 'Namchi', 'Sikkim', '737126', 'Kolkata', 'KL', 'northeast', 0.2, 'Nepali'],
  // Tamil Nadu
  ['Chennai', 'Chennai', 'Tamil Nadu', '600017', 'Chennai', 'MA', 'tamil', 3, 'Tamil'],
  ['Coimbatore', 'Coimbatore', 'Tamil Nadu', '641001', 'Coimbatore', 'CB', 'tamil', 2, 'Tamil'],
  ['Madurai', 'Madurai', 'Tamil Nadu', '625001', 'Madurai', 'MD', 'tamil', 2, 'Tamil'],
  ['Tiruchirappalli', 'Tiruchirappalli', 'Tamil Nadu', '620001', 'Tiruchirappalli', 'TR', 'tamil', 2, 'Tamil'],
  ['Ramanathapuram', 'Ramanathapuram', 'Tamil Nadu', '623501', 'Madurai', 'MD', 'tamil', 2, 'Tamil'],
  ['Tirunelveli', 'Tirunelveli', 'Tamil Nadu', '627001', 'Madurai', 'MD', 'tamil', 2, 'Tamil'],
  ['Salem', 'Salem', 'Tamil Nadu', '636001', 'Coimbatore', 'CB', 'tamil', 1, 'Tamil'],
  ['Vellore', 'Vellore', 'Tamil Nadu', '632001', 'Chennai', 'MA', 'tamil', 1, 'Tamil'],
  // Telangana
  ['Hyderabad', 'Hyderabad', 'Telangana', '500001', 'Hyderabad', 'HY', 'telugu', 3, 'Telugu'],
  ['Karimnagar', 'Karimnagar', 'Telangana', '505001', 'Hyderabad', 'HY', 'telugu', 3, 'Telugu'],
  ['Nizamabad', 'Nizamabad', 'Telangana', '503001', 'Hyderabad', 'HY', 'telugu', 3, 'Telugu'],
  ['Jagtial', 'Jagtial', 'Telangana', '505327', 'Hyderabad', 'HY', 'telugu', 2, 'Telugu'],
  ['Warangal', 'Hanumakonda', 'Telangana', '506002', 'Hyderabad', 'HY', 'telugu', 1, 'Telugu'],
  ['Khammam', 'Khammam', 'Telangana', '507001', 'Hyderabad', 'HY', 'telugu', 0.8, 'Telugu'],
  // Tripura
  ['Agartala', 'West Tripura', 'Tripura', '799001', 'Guwahati', 'GH', 'east', 0.6, 'Bengali'],
  ['Udaipur', 'Gomati', 'Tripura', '799120', 'Guwahati', 'GH', 'east', 0.3, 'Bengali'],
  // Uttar Pradesh
  ['Lucknow', 'Lucknow', 'Uttar Pradesh', '226001', 'Lucknow', 'LK', 'north', 3, 'Hindi'],
  ['Kanpur', 'Kanpur Nagar', 'Uttar Pradesh', '208001', 'Lucknow', 'LK', 'north', 2, 'Hindi'],
  ['Varanasi', 'Varanasi', 'Uttar Pradesh', '221001', 'Lucknow', 'LK', 'north', 2, 'Hindi'],
  ['Prayagraj', 'Prayagraj', 'Uttar Pradesh', '211001', 'Lucknow', 'LK', 'north', 2, 'Hindi'],
  ['Gorakhpur', 'Gorakhpur', 'Uttar Pradesh', '273001', 'Lucknow', 'LK', 'north', 4, 'Hindi'],
  ['Azamgarh', 'Azamgarh', 'Uttar Pradesh', '276001', 'Lucknow', 'LK', 'north', 4, 'Hindi'],
  ['Deoria', 'Deoria', 'Uttar Pradesh', '274001', 'Lucknow', 'LK', 'north', 3, 'Hindi'],
  ['Agra', 'Agra', 'Uttar Pradesh', '282001', 'Ghaziabad', 'GZ', 'north', 1, 'Hindi'],
  ['Meerut', 'Meerut', 'Uttar Pradesh', '250001', 'Ghaziabad', 'GZ', 'north', 1, 'Hindi'],
  ['Ghaziabad', 'Ghaziabad', 'Uttar Pradesh', '201001', 'Ghaziabad', 'GZ', 'north', 1, 'Hindi'],
  ['Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', '201301', 'Ghaziabad', 'GZ', 'north', 1, 'Hindi'],
  // Uttarakhand
  ['Dehradun', 'Dehradun', 'Uttarakhand', '248001', 'Dehradun', 'DH', 'north', 1, 'Hindi'],
  ['Haridwar', 'Haridwar', 'Uttarakhand', '249401', 'Dehradun', 'DH', 'north', 0.6, 'Hindi'],
  ['Haldwani', 'Nainital', 'Uttarakhand', '263139', 'Dehradun', 'DH', 'north', 0.6, 'Hindi'],
  ['Pithoragarh', 'Pithoragarh', 'Uttarakhand', '262501', 'Dehradun', 'DH', 'north', 0.4, 'Hindi'],
  // West Bengal
  ['Kolkata', 'Kolkata', 'West Bengal', '700001', 'Kolkata', 'KL', 'east', 2, 'Bengali'],
  ['Howrah', 'Howrah', 'West Bengal', '711101', 'Kolkata', 'KL', 'east', 1, 'Bengali'],
  ['Murshidabad', 'Murshidabad', 'West Bengal', '742149', 'Kolkata', 'KL', 'east', 2, 'Bengali'],
  ['Siliguri', 'Darjeeling', 'West Bengal', '734001', 'Kolkata', 'KL', 'east', 1, 'Bengali'],
  ['Durgapur', 'Paschim Bardhaman', 'West Bengal', '713201', 'Kolkata', 'KL', 'east', 0.8, 'Bengali'],
  ['Asansol', 'Paschim Bardhaman', 'West Bengal', '713301', 'Kolkata', 'KL', 'east', 0.8, 'Bengali'],

  // ---------------- Union territories ----------------
  ['Sri Vijaya Puram (Port Blair)', 'South Andaman', 'Andaman and Nicobar Islands', '744101', 'Kolkata', 'KL', 'east', 0.2, 'Hindi'],
  ['Chandigarh', 'Chandigarh', 'Chandigarh', '160017', 'Chandigarh', 'CH', 'punjab', 1, 'Punjabi'],
  ['Silvassa', 'Dadra and Nagar Haveli', 'Dadra and Nagar Haveli and Daman and Diu', '396230', 'Surat', 'SR', 'west', 0.3, 'Gujarati'],
  ['Daman', 'Daman', 'Dadra and Nagar Haveli and Daman and Diu', '396210', 'Surat', 'SR', 'west', 0.3, 'Gujarati'],
  ['New Delhi', 'New Delhi', 'Delhi', '110001', 'Delhi', 'DL', 'north', 2, 'Hindi'],
  ['Dwarka', 'South West Delhi', 'Delhi', '110075', 'Delhi', 'DL', 'north', 1, 'Hindi'],
  ['Srinagar', 'Srinagar', 'Jammu and Kashmir', '190001', 'Srinagar', 'SG', 'kashmir', 0.8, 'Kashmiri'],
  ['Jammu', 'Jammu', 'Jammu and Kashmir', '180001', 'Jammu', 'JM', 'north', 0.8, 'Hindi'],
  ['Anantnag', 'Anantnag', 'Jammu and Kashmir', '192101', 'Srinagar', 'SG', 'kashmir', 0.4, 'Kashmiri'],
  ['Leh', 'Leh', 'Ladakh', '194101', 'Srinagar', 'SG', 'kashmir', 0.2, 'Ladakhi'],
  ['Kargil', 'Kargil', 'Ladakh', '194103', 'Srinagar', 'SG', 'kashmir', 0.2, 'Ladakhi'],
  ['Kavaratti', 'Lakshadweep', 'Lakshadweep', '682555', 'Kochi', 'CO', 'kerala', 0.2, 'Malayalam'],
  ['Puducherry', 'Puducherry', 'Puducherry', '605001', 'Chennai', 'MA', 'tamil', 0.6, 'Tamil'],
  ['Karaikal', 'Karaikal', 'Puducherry', '609602', 'Chennai', 'MA', 'tamil', 0.3, 'Tamil'],
] as Row[]).map(row);

export const NAMES: Record<Region, { male: string[]; female: string[]; surnames: string[] }> = {
  north: {
    male: ['Rahul', 'Amit', 'Suresh', 'Rajesh', 'Vikas', 'Sandeep', 'Manoj', 'Arvind', 'Deepak', 'Pankaj', 'Ravi', 'Anil', 'Sunil', 'Ajay', 'Mohit', 'Rohit', 'Imran', 'Salman', 'Arif', 'Shahid', 'Vinod', 'Dharmendra', 'Sanjay', 'Nitin', 'Abhishek', 'Gaurav', 'Saurabh', 'Faizan'],
    female: ['Priya', 'Pooja', 'Neha', 'Sunita', 'Anjali', 'Kavita', 'Rekha', 'Shabnam', 'Nazia', 'Ritu', 'Swati', 'Meena', 'Komal', 'Seema', 'Shalini', 'Aarti', 'Ayesha'],
    surnames: ['Sharma', 'Verma', 'Yadav', 'Singh', 'Kumar', 'Gupta', 'Mishra', 'Pandey', 'Tiwari', 'Chauhan', 'Ansari', 'Khan', 'Qureshi', 'Prasad', 'Mahto', 'Meena', 'Saini', 'Rathore', 'Siddiqui', 'Maurya', 'Srivastava', 'Jha', 'Thakur'],
  },
  punjab: {
    male: ['Gurpreet', 'Harpreet', 'Manpreet', 'Jaspreet', 'Amandeep', 'Kuldeep', 'Baljit', 'Sukhwinder', 'Rajinder', 'Navdeep', 'Harjot', 'Inderjit'],
    female: ['Simran', 'Navneet', 'Harleen', 'Jasleen', 'Rupinder', 'Kirandeep', 'Gurleen'],
    surnames: ['Singh', 'Gill', 'Sandhu', 'Dhillon', 'Brar', 'Sidhu', 'Grewal', 'Bajwa', 'Randhawa', 'Virk'],
  },
  kerala: {
    male: ['Anoop', 'Shibu', 'Rajeev', 'Sajeev', 'Biju', 'Jithin', 'Arun', 'Ashraf', 'Shameer', 'Faisal', 'Tomy', 'Jose', 'Nikhil', 'Vishnu', 'Sreejith', 'Rinshad', 'Akhil', 'Midhun'],
    female: ['Anju', 'Divya', 'Remya', 'Sreeja', 'Shalini', 'Liya', 'Ancy', 'Fathima', 'Aswathy', 'Jincy', 'Neethu', 'Reshma', 'Athira'],
    surnames: ['Nair', 'Menon', 'Pillai', 'Kurian', 'Thomas', 'Varghese', 'Joseph', 'Mathew', 'Abraham', 'Rahman', 'Basheer', 'Koya', 'Kutty', 'Panicker', 'Warrier'],
  },
  tamil: {
    male: ['Karthik', 'Senthil', 'Murugan', 'Prakash', 'Vignesh', 'Saravanan', 'Dinesh', 'Arul', 'Balaji', 'Manikandan', 'Gokul', 'Hari'],
    female: ['Lakshmi', 'Kavya', 'Revathi', 'Priyanka', 'Meenakshi', 'Divya', 'Nandhini', 'Keerthana'],
    surnames: ['Kumar', 'Raman', 'Pandian', 'Selvam', 'Krishnan', 'Subramanian', 'Murugesan', 'Rajendran', 'Arumugam', 'Sundaram'],
  },
  telugu: {
    male: ['Srinivas', 'Venkatesh', 'Ramesh', 'Naresh', 'Kiran', 'Mahesh', 'Ravi Teja', 'Suresh', 'Raju', 'Praveen', 'Sai Kumar'],
    female: ['Swathi', 'Lavanya', 'Sravani', 'Bhavani', 'Sirisha', 'Madhavi', 'Harika'],
    surnames: ['Reddy', 'Rao', 'Naidu', 'Goud', 'Chowdary', 'Yadav', 'Varma', 'Kumar', 'Sharma'],
  },
  karnataka: {
    male: ['Manjunath', 'Nagaraj', 'Prashanth', 'Shivakumar', 'Santosh', 'Raghavendra', 'Vinay'],
    female: ['Shruthi', 'Rashmi', 'Bhavya', 'Pavithra', 'Sahana', 'Deepika'],
    surnames: ['Gowda', 'Shetty', 'Hegde', 'Rao', 'Naik', 'Kamath', "D'Souza", 'Bhat'],
  },
  west: {
    male: ['Sachin', 'Mahesh', 'Ganesh', 'Nilesh', 'Hitesh', 'Jignesh', 'Bhavesh', 'Rohan', 'Tushar', 'Prasad', 'Omkar', 'Kunal'],
    female: ['Snehal', 'Pallavi', 'Komal', 'Hetal', 'Mitali', 'Sayali', 'Dhara', 'Priyanka'],
    surnames: ['Patil', 'Jadhav', 'Deshmukh', 'Kulkarni', 'Patel', 'Shah', 'Desai', 'Fernandes', 'Pawar', 'Shinde', 'Mehta', 'Naik'],
  },
  east: {
    male: ['Sourav', 'Abhijit', 'Subrata', 'Debashis', 'Bikash', 'Pranab', 'Rajib', 'Ananta', 'Sk Rafiq', 'Biswajit', 'Sambit', 'Dipankar'],
    female: ['Moumita', 'Riya', 'Sumana', 'Anindita', 'Puja', 'Rupali', 'Smita', 'Ipsita'],
    surnames: ['Das', 'Ghosh', 'Banerjee', 'Mukherjee', 'Sahoo', 'Mohanty', 'Patra', 'Bora', 'Saikia', 'Mondal', 'Sheikh', 'Pradhan', 'Nayak'],
  },
  northeast: {
    male: ['Lalremruata', 'Vanlalruata', 'Thangjam', 'Ngamba', 'Kevi', 'Neiphiu', 'Tashi', 'Pemba', 'Banshan', 'Wanbor', 'Tage', 'Kenjum'],
    female: ['Lalrinpuii', 'Lalhmangaihi', 'Bembem', 'Thoibi', 'Akhrieno', 'Pema', 'Ibashisha', 'Dari', 'Yamang'],
    surnames: ['Ralte', 'Pachuau', 'Ningthoujam', 'Singh', 'Angami', 'Sema', 'Bhutia', 'Lepcha', 'Lyngdoh', 'Kharkongor', 'Sangma', 'Tamang', 'Taba'],
  },
  kashmir: {
    male: ['Aamir', 'Bilal', 'Irfan', 'Shabir', 'Tariq', 'Mudasir', 'Stanzin', 'Tsering', 'Faheem'],
    female: ['Mehvish', 'Saima', 'Rukhsana', 'Insha', 'Dolma', 'Padma', 'Iqra'],
    surnames: ['Bhat', 'Dar', 'Lone', 'Mir', 'Wani', 'Shah', 'Malik', 'Namgyal', 'Dorjay'],
  },
};

export interface JobInfo {
  title: string;
  sector: string;
  /** 1 = entry, 2 = skilled, 3 = professional */
  tier: 1 | 2 | 3;
  qualifications: string[];
  /** Usual destinations for this role */
  destinations: string[];
  femaleShare: number;
}

export const JOBS: JobInfo[] = [
  { title: 'Mason', sector: 'Construction & Infrastructure', tier: 1, qualifications: ['8th pass', '10th pass (SSC)'], destinations: ['Saudi Arabia', 'United Arab Emirates', 'Qatar', 'Oman', 'Kuwait', 'Israel'], femaleShare: 0 },
  { title: 'Steel Fixer', sector: 'Construction & Infrastructure', tier: 1, qualifications: ['8th pass', '10th pass (SSC)'], destinations: ['Saudi Arabia', 'Qatar', 'United Arab Emirates', 'Israel'], femaleShare: 0 },
  { title: 'Shuttering Carpenter', sector: 'Construction & Infrastructure', tier: 1, qualifications: ['8th pass', '10th pass (SSC)', 'ITI (Carpenter)'], destinations: ['Saudi Arabia', 'Qatar', 'Kuwait', 'Israel'], femaleShare: 0 },
  { title: 'Electrician', sector: 'Construction & Infrastructure', tier: 2, qualifications: ['ITI (Electrician)', 'Diploma in Electrical Engineering'], destinations: ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Germany'], femaleShare: 0 },
  { title: 'Plumber', sector: 'Construction & Infrastructure', tier: 2, qualifications: ['ITI (Plumber)', '10th pass (SSC)'], destinations: ['United Arab Emirates', 'Saudi Arabia', 'Kuwait', 'Bahrain'], femaleShare: 0 },
  { title: 'Civil Site Supervisor', sector: 'Construction & Infrastructure', tier: 3, qualifications: ['Diploma in Civil Engineering', 'B.Tech (Civil)'], destinations: ['Saudi Arabia', 'Qatar', 'United Arab Emirates', 'Oman'], femaleShare: 0.05 },
  { title: 'Heavy Equipment Operator', sector: 'Construction & Infrastructure', tier: 2, qualifications: ['10th pass (SSC)', '12th pass (HSC)'], destinations: ['Saudi Arabia', 'Qatar', 'Oman'], femaleShare: 0 },
  { title: 'Staff Nurse', sector: 'Healthcare', tier: 3, qualifications: ['B.Sc. Nursing', 'GNM (General Nursing & Midwifery)'], destinations: ['Saudi Arabia', 'United Arab Emirates', 'Kuwait', 'Germany', 'United Kingdom', 'Qatar'], femaleShare: 0.85 },
  { title: 'Lab Technician', sector: 'Healthcare', tier: 2, qualifications: ['DMLT', 'B.Sc. MLT'], destinations: ['Saudi Arabia', 'United Arab Emirates', 'Oman'], femaleShare: 0.5 },
  { title: 'Pharmacist', sector: 'Healthcare', tier: 3, qualifications: ['B.Pharm', 'D.Pharm'], destinations: ['United Arab Emirates', 'Saudi Arabia', 'Kuwait'], femaleShare: 0.45 },
  { title: 'Caregiver', sector: 'Healthcare', tier: 2, qualifications: ['12th pass (HSC)', 'GDA certificate', 'ANM'], destinations: ['Japan', 'Israel', 'United Kingdom'], femaleShare: 0.7 },
  { title: 'Commis Chef', sector: 'Hospitality', tier: 2, qualifications: ['Diploma in Hotel Management', '12th pass (HSC)'], destinations: ['United Arab Emirates', 'Qatar', 'Bahrain', 'Singapore'], femaleShare: 0.15 },
  { title: 'Housekeeping Attendant', sector: 'Hospitality', tier: 1, qualifications: ['10th pass (SSC)', '8th pass'], destinations: ['United Arab Emirates', 'Qatar', 'Bahrain', 'Oman'], femaleShare: 0.4 },
  { title: 'Front Office Associate', sector: 'Hospitality', tier: 2, qualifications: ['Diploma in Hotel Management', 'B.A.', 'B.Com'], destinations: ['United Arab Emirates', 'Qatar', 'Bahrain'], femaleShare: 0.55 },
  { title: 'Waiter / Steward', sector: 'Hospitality', tier: 1, qualifications: ['10th pass (SSC)', '12th pass (HSC)'], destinations: ['United Arab Emirates', 'Qatar', 'Saudi Arabia', 'Malaysia'], femaleShare: 0.2 },
  { title: 'Welder (6G)', sector: 'Oil & Gas', tier: 2, qualifications: ['ITI (Welder)'], destinations: ['Saudi Arabia', 'Kuwait', 'Qatar', 'Oman'], femaleShare: 0 },
  { title: 'Pipe Fitter', sector: 'Oil & Gas', tier: 2, qualifications: ['ITI (Fitter)'], destinations: ['Saudi Arabia', 'Kuwait', 'Qatar'], femaleShare: 0 },
  { title: 'Rigger', sector: 'Oil & Gas', tier: 1, qualifications: ['10th pass (SSC)', '8th pass'], destinations: ['Saudi Arabia', 'Kuwait', 'Qatar'], femaleShare: 0 },
  { title: 'HSE Officer', sector: 'Oil & Gas', tier: 3, qualifications: ['B.Tech + NEBOSH IGC', 'Diploma in Fire & Safety'], destinations: ['Saudi Arabia', 'Qatar', 'Kuwait', 'Oman'], femaleShare: 0.05 },
  { title: 'Heavy Vehicle Driver', sector: 'Logistics & Transport', tier: 1, qualifications: ['8th pass', '10th pass (SSC)'], destinations: ['United Arab Emirates', 'Saudi Arabia', 'Oman', 'Kuwait'], femaleShare: 0 },
  { title: 'Forklift Operator', sector: 'Logistics & Transport', tier: 1, qualifications: ['10th pass (SSC)'], destinations: ['United Arab Emirates', 'Qatar', 'Malaysia'], femaleShare: 0 },
  { title: 'Security Guard', sector: 'Facility Management', tier: 1, qualifications: ['10th pass (SSC)', '12th pass (HSC)'], destinations: ['United Arab Emirates', 'Qatar', 'Bahrain', 'Kuwait'], femaleShare: 0.05 },
  { title: 'HVAC Technician', sector: 'Facility Management', tier: 2, qualifications: ['ITI (Refrigeration & AC)'], destinations: ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Singapore'], femaleShare: 0 },
  // Professional roles placed abroad
  { title: 'Software Developer', sector: 'Information Technology', tier: 3, qualifications: ['B.Tech (Computer Science)', 'MCA'], destinations: ['Germany', 'Japan', 'United Arab Emirates', 'Singapore'], femaleShare: 0.3 },
  { title: 'Medical Officer (MBBS)', sector: 'Healthcare', tier: 3, qualifications: ['MBBS'], destinations: ['United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'Kuwait'], femaleShare: 0.45 },
  { title: 'School Teacher', sector: 'Education', tier: 3, qualifications: ['B.Ed + B.Sc.', 'B.Ed + B.A.'], destinations: ['United Arab Emirates', 'Qatar', 'Kuwait', 'Oman'], femaleShare: 0.7 },
  { title: 'Accountant', sector: 'Finance', tier: 2, qualifications: ['B.Com', 'CA Intermediate'], destinations: ['United Arab Emirates', 'Qatar', 'Saudi Arabia', 'Bahrain'], femaleShare: 0.3 },
  { title: 'Civil Engineer', sector: 'Engineering', tier: 3, qualifications: ['B.Tech (Civil)', 'Diploma in Civil Engineering'], destinations: ['Saudi Arabia', 'Qatar', 'Oman', 'United Arab Emirates'], femaleShare: 0.1 },
  { title: 'Sales Executive', sector: 'Sales', tier: 2, qualifications: ['B.Com', 'BBA'], destinations: ['United Arab Emirates', 'Bahrain', 'Oman'], femaleShare: 0.25 },
  { title: 'CNC Machine Operator', sector: 'Manufacturing', tier: 2, qualifications: ['ITI (Machinist)', 'Diploma in Mechanical Engineering'], destinations: ['Germany', 'Japan', 'Malaysia'], femaleShare: 0.05 },
];

export interface Destination {
  country: string;
  currency: string;
  /** Approximate INR per unit, for sample service-charge maths only */
  inrRate: number;
  /** Monthly salary range by tier, in local currency */
  salary: Record<1 | 2 | 3, [number, number]>;
  /** One of the countries requiring emigration clearance for ECR passport holders */
  ecrCountry: boolean;
  employers: string[];
}

export const DESTINATIONS: Destination[] = [
  { country: 'United Arab Emirates', currency: 'AED', inrRate: 22.7, ecrCountry: true, salary: { 1: [1300, 2200], 2: [2200, 4000], 3: [5000, 9000] }, employers: ['Al Noor Contracting LLC', 'Gulf Crest Hospitality LLC', 'Desert Pearl Facilities LLC', 'Emirates Medi-Care Hospital LLC'] },
  { country: 'Saudi Arabia', currency: 'SAR', inrRate: 22.2, ecrCountry: true, salary: { 1: [1200, 2000], 2: [2000, 3800], 3: [5000, 9500] }, employers: ['Al Rashid Building Co.', 'Najd Industrial Services', 'Riyadh Care Hospitals', 'Eastern Province Energy Services'] },
  { country: 'Qatar', currency: 'QAR', inrRate: 22.9, ecrCountry: true, salary: { 1: [1200, 2000], 2: [2000, 3800], 3: [5000, 9000] }, employers: ['Doha Infra Projects WLL', 'Pearl Coast Hotels WLL', 'Lusail Facility Services WLL'] },
  { country: 'Kuwait', currency: 'KWD', inrRate: 271, ecrCountry: true, salary: { 1: [100, 160], 2: [160, 320], 3: [450, 800] }, employers: ['Al Ahmadi Oilfield Services', 'Kuwait Medical Centre', 'Gulf Logistics Co. WLL'] },
  { country: 'Oman', currency: 'OMR', inrRate: 216, ecrCountry: true, salary: { 1: [110, 170], 2: [170, 330], 3: [450, 800] }, employers: ['Muscat Builders LLC', 'Sohar Port Services LLC', 'Al Batinah Engineering LLC'] },
  { country: 'Bahrain', currency: 'BHD', inrRate: 221, ecrCountry: true, salary: { 1: [110, 170], 2: [170, 330], 3: [450, 750] }, employers: ['Manama Hospitality Group WLL', 'Seef Facility Management WLL'] },
  { country: 'Malaysia', currency: 'MYR', inrRate: 18.9, ecrCountry: true, salary: { 1: [1700, 2200], 2: [2200, 3200], 3: [3500, 6000] }, employers: ['Klang Valley Logistics Sdn Bhd', 'Penang Precision Sdn Bhd'] },
  { country: 'Singapore', currency: 'SGD', inrRate: 64, ecrCountry: false, salary: { 1: [1400, 1900], 2: [1900, 3000], 3: [3500, 5500] }, employers: ['Lion City Hospitality Pte Ltd', 'Marina Facility Services Pte Ltd'] },
  { country: 'Israel', currency: 'ILS', inrRate: 22.5, ecrCountry: false, salary: { 1: [6500, 8000], 2: [7000, 9000], 3: [9000, 12000] }, employers: ['Negev Construction Ltd', 'Haifa Home Care Ltd'] },
  { country: 'Germany', currency: 'EUR', inrRate: 90, ecrCountry: false, salary: { 1: [2100, 2500], 2: [2500, 3300], 3: [3000, 4200] }, employers: ['Klinikum Rheinland GmbH', 'Bayern Elektrotechnik GmbH', 'Ruhr Maschinenbau GmbH'] },
  { country: 'Japan', currency: 'JPY', inrRate: 0.56, ecrCountry: false, salary: { 1: [180000, 210000], 2: [200000, 250000], 3: [250000, 320000] }, employers: ['Sakura Kaigo Co., Ltd.', 'Chubu Precision Industries K.K.'] },
  { country: 'United Kingdom', currency: 'GBP', inrRate: 106, ecrCountry: false, salary: { 1: [2000, 2300], 2: [2100, 2500], 3: [2600, 3400] }, employers: ['Midlands NHS Foundation Trust (sample)', 'Thames Valley Care Homes Ltd'] },
];

export const BANKS = [
  { code: 'SBIN', name: 'State Bank of India' },
  { code: 'HDFC', name: 'HDFC Bank' },
  { code: 'ICIC', name: 'ICICI Bank' },
  { code: 'UTIB', name: 'Axis Bank' },
  { code: 'PUNB', name: 'Punjab National Bank' },
  { code: 'CNRB', name: 'Canara Bank' },
  { code: 'BKID', name: 'Bank of India' },
  { code: 'UBIN', name: 'Union Bank of India' },
  { code: 'FDRL', name: 'Federal Bank' },
  { code: 'SIBL', name: 'South Indian Bank' },
  { code: 'IOBA', name: 'Indian Overseas Bank' },
  { code: 'KKBK', name: 'Kotak Mahindra Bank' },
];

export const STREETS = [
  'Gandhi Nagar', 'Nehru Road', 'Station Road', 'MG Road', 'Shastri Nagar', 'Ambedkar Colony', 'Rajiv Nagar',
  'Subhash Chowk', 'Temple Street', 'Church Road', 'Masjid Lane', 'Market Road', 'Ram Nagar', 'Indira Colony',
  'Patel Nagar', 'Tilak Road', 'Ashok Vihar', 'Teachers Colony', 'Railway Colony', 'Bazaar Street',
];

export const REJECTION_REASONS = [
  'Passport expires within six months of the planned deployment date. Please reapply after renewal.',
  'Trade test result did not meet the employer’s minimum standard for this position.',
  'Medical fitness examination at the GAMCA-approved centre returned an unfit result.',
  'The employer has closed this demand letter; no vacancies remain for the position.',
  'Documents submitted could not be verified with the issuing authority.',
  'Age is above the employer’s stated limit for this visa category.',
];

export const CORRECTION_NOTES = [
  'The passport bio-page scan is blurred and the expiry date cannot be read. Please upload a clear scan.',
  'Your permanent address is incomplete. Please add house number, post office and PIN code.',
  'The photograph must have a plain white background. Please upload a new passport-size photo.',
  'The name on your educational certificate does not match your passport. Please upload an affidavit or corrected certificate.',
  'Please confirm a working mobile number; our calls to the number on file are not connecting.',
  'Your bank IFSC code appears to be incorrect. Please check it against your passbook.',
];

export const GRIEVANCE_CATEGORIES = [
  'Service charge / receipt',
  'Delay in processing',
  'Return of original documents',
  'Contract terms differ from offer',
  'Conduct of agency staff',
  'Visa or ticket not received',
] as const;

/** Language of the DPDP consent notice, by candidate's state (English always available) */
export const NOTICE_LANGUAGES = ['English', 'Hindi', 'Malayalam', 'Tamil', 'Telugu', 'Kannada', 'Marathi', 'Gujarati', 'Punjabi', 'Bengali', 'Odia', 'Assamese', 'Konkani'];
