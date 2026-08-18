// Extracted from medi-maps-main/index.html
// All 32 locations with their original [x, y] campus map coordinates
// Coordinate system: L.CRS.Simple, bounds [0,0]→[1000,1000]

export const LOCATION_SEED_DATA = [
  {
    name: 'Block A',
    description: 'Admin Block, VC office',
    coords: { x: 295, y: 563 },
    photo: 'block_a.jpg',
    categorySlug: 'administration',
    tags: ['admin', 'vc', 'office'],
  },
  {
    name: 'Block B',
    description: 'EC/IT/Commerce',
    coords: { x: 199, y: 568 },
    photo: 'block_b.jpg',
    categorySlug: 'academic',
    tags: ['electronics', 'it', 'commerce', 'engineering'],
  },
  {
    name: 'Block C',
    description: 'Computer Center',
    coords: { x: 172, y: 526 },
    photo: 'block_c.jpg',
    categorySlug: 'academic',
    tags: ['computer', 'lab', 'center'],
  },
  {
    name: 'Block D',
    description: 'Mintoo Café / Auto / Machine Lab',
    coords: { x: 171, y: 480 },
    photo: 'mintoo_cafe.jpg',
    categorySlug: 'food',
    emoji: '☕',
    tags: ['cafe', 'mintoo', 'auto', 'machine lab', 'food'],
  },
  {
    name: 'Block E',
    description: 'Workshop',
    coords: { x: 282, y: 437 },
    photo: 'block_e.jpg',
    categorySlug: 'academic',
    tags: ['workshop', 'engineering', 'mechanical'],
  },
  {
    name: 'Block F',
    description: 'Civil/ME/Forensic Science / Bio Technology',
    coords: { x: 354, y: 409 },
    photo: 'block_f.jpg',
    categorySlug: 'academic',
    tags: ['civil', 'mechanical', 'forensic', 'biotechnology'],
  },
  {
    name: 'Block G',
    description: 'Central Library',
    coords: { x: 499, y: 441 },
    photo: 'library.jpg',
    categorySlug: 'services',
    emoji: '📚',
    tags: ['library', 'books', 'reading', 'central', 'study'],
  },
  {
    name: 'Block H',
    description: 'Canteen / Sports / Yoga Center / Gym',
    coords: { x: 588, y: 508 },
    photo: 'canteen.jpg',
    categorySlug: 'food',
    emoji: '🍔',
    tags: ['canteen', 'sports', 'yoga', 'gym', 'food', 'eat'],
  },
  {
    name: 'Block I',
    description: 'Admission / CDC / MAA / MII Foundation',
    coords: { x: 477, y: 475 },
    photo: 'block_i.jpg',
    categorySlug: 'administration',
    tags: ['admission', 'cdc', 'foundation'],
  },
  {
    name: 'Block J',
    description: 'Guest House',
    coords: { x: 692, y: 415 },
    photo: 'block_j.jpg',
    categorySlug: 'services',
    tags: ['guest house', 'accommodation'],
  },
  {
    name: 'Block K',
    description: 'Staff Residence',
    coords: { x: 718, y: 353 },
    photo: null, // block_k.jpg is missing from the repository
    categorySlug: 'services',
    tags: ['staff', 'residence', 'quarters'],
  },
  {
    name: 'Block L',
    description: 'Boys Hostel Complex',
    coords: { x: 649, y: 288 },
    photo: 'block_l.jpg',
    categorySlug: 'hostel',
    tags: ['hostel', 'boys', 'residence', 'accommodation'],
  },
  {
    name: 'Block M',
    description: 'Health and Allied Sciences / Computer Labs / CS / MCA',
    coords: { x: 835, y: 590 },
    photo: 'block_m.jpg',
    categorySlug: 'academic',
    tags: ['health', 'sciences', 'computer', 'cs', 'mca', 'labs'],
  },
  {
    name: 'Block N',
    description: 'Computer Applications',
    coords: { x: 886, y: 590 },
    photo: 'block_n.jpg',
    categorySlug: 'academic',
    tags: ['computer', 'applications', 'mca', 'bca'],
  },
  {
    name: 'Block O',
    description: 'Agriculture / Workshop',
    coords: { x: 636, y: 674 },
    photo: 'block_o.jpg',
    categorySlug: 'academic',
    tags: ['agriculture', 'workshop', 'farming'],
  },
  {
    name: 'Block P',
    description: 'Pharmacy / Idea Lab',
    coords: { x: 674, y: 519 },
    photo: 'block_p.jpg',
    categorySlug: 'academic',
    tags: ['pharmacy', 'idea lab', 'innovation'],
  },
  {
    name: 'Block Q',
    description: 'Management',
    coords: { x: 520, y: 579 },
    photo: 'block_q.jpg',
    categorySlug: 'academic',
    tags: ['management', 'mba', 'business'],
  },
  {
    name: 'Block R',
    description: 'Food Court',
    coords: { x: 415, y: 582 },
    photo: 'food_court.jpg',
    categorySlug: 'food',
    emoji: '🍕',
    tags: ['food court', 'canteen', 'eat', 'food', 'dining'],
  },
  {
    name: 'Block S',
    description: 'I Year (Engg.) / Electrical Engg. / Arts / Science (PCM)',
    coords: { x: 457, y: 679 },
    photo: 'block_s.jpg',
    categorySlug: 'academic',
    tags: ['first year', 'electrical', 'arts', 'science', 'pcm'],
  },
  {
    name: 'Block T & U',
    description: 'Girls Hostel Complex',
    coords: { x: 571, y: 788 },
    photo: 'block_t.jpg',
    categorySlug: 'hostel',
    tags: ['hostel', 'girls', 'residence', 'accommodation'],
  },
  {
    name: 'Block V',
    description: 'Computer Science & Engineering',
    coords: { x: 875, y: 652 },
    photo: 'block_v.jpg',
    categorySlug: 'academic',
    tags: ['cse', 'computer science', 'engineering', 'cs'],
  },
  {
    name: 'Block W',
    description: 'VIP Bungalows / Staff Club',
    coords: { x: 502, y: 884 },
    photo: 'block_w.jpg',
    categorySlug: 'services',
    tags: ['vip', 'bungalow', 'staff club'],
  },
  {
    name: 'Temple',
    description: 'Campus Temple',
    coords: { x: 330, y: 731 },
    photo: 'temple.jpg',
    categorySlug: 'religious',
    tags: ['temple', 'prayer', 'religious', 'mandir'],
  },
  {
    name: 'Basketball Court',
    description: 'Sports Facility',
    coords: { x: 649, y: 348 },
    photo: 'basketball.jpg',
    categorySlug: 'sports',
    emoji: '🏀',
    tags: ['basketball', 'sports', 'court', 'game'],
  },
  {
    name: 'Cricket Ground',
    description: 'Main Sports Ground',
    coords: { x: 461, y: 297 },
    photo: 'cricket.jpg',
    categorySlug: 'sports',
    emoji: '🏏',
    tags: ['cricket', 'ground', 'sports', 'field'],
  },
  {
    name: 'Staff Parking',
    description: 'Staff Parking Area',
    coords: { x: 360, y: 572 },
    photo: 'staff_parking.jpg',
    categorySlug: 'parking',
    tags: ['parking', 'staff', 'cars'],
  },
  {
    name: 'Student Parking',
    description: 'Student Parking Area',
    coords: { x: 302, y: 229 },
    photo: 'student_parking.jpg',
    categorySlug: 'parking',
    tags: ['parking', 'student', 'bikes', 'cars'],
  },
  {
    name: 'Merchandise Store',
    description: 'University Clothing & Gear',
    coords: { x: 327, y: 434 },
    photo: 'merchandise.jpg',
    categorySlug: 'services',
    emoji: '👕',
    tags: ['merchandise', 'clothing', 'gear', 'shop', 'university store'],
  },
  {
    name: 'Print Shop',
    description: 'K2 / Photocopy and Printing Services',
    coords: { x: 778, y: 311 },
    photo: 'print_shop.jpg',
    categorySlug: 'services',
    tags: ['print', 'photocopy', 'k2', 'xerox', 'printing'],
  },
  {
    name: 'Snacks Shop',
    description: 'Quick Bites & Refreshments',
    coords: { x: 770, y: 318 },
    photo: 'snacks.jpg',
    categorySlug: 'food',
    tags: ['snacks', 'food', 'quick bites', 'refreshments', 'eat'],
  },
  {
    name: 'Main Entrance',
    description: 'University Main Gate',
    coords: { x: 345, y: 274 },
    photo: 'main_gate.jpg',
    categorySlug: 'landmark',
    highlightColor: 'red',
    tags: ['gate', 'entrance', 'main gate', 'entry'],
  },
  {
    name: 'Medi Square',
    description: 'Central Campus Plaza',
    coords: { x: 471, y: 339 },
    photo: 'medi_square.jpg',
    categorySlug: 'landmark',
    highlightColor: '#007bff',
    tags: ['medi square', 'plaza', 'center', 'central', 'square'],
  },
];

// All 18 roads from the prototype, preserved exactly
// Each road is an array of [x, y] waypoints forming a polyline
export const ROAD_SEED_DATA = [
  // Road 1: Main Road
  [[343, 271], [466, 333], [434, 408], [429, 416], [416, 454], [396, 462], [325, 570], [293, 626]],
  // Road 2: Main Loop
  [[466, 333], [546, 364], [666, 400], [690, 415], [738, 424], [833, 457], [859, 536], [870, 592], [876, 643], [696, 649], [690, 722], [599, 699], [564, 694], [466, 670], [362, 645], [293, 626]],
  // Road 3: Northern Shortcut
  [[466, 333], [622, 294], [671, 294], [716, 322], [666, 400]],
  // Road 4: Southern Access
  [[564, 944], [523, 776], [321, 727], [362, 645]],
  // Road 5: Inner Ring
  [[599, 699], [637, 634], [650, 605], [524, 571], [421, 547], [362, 645]],
  // Road 6: Eastern Connector
  [[696, 649], [637, 634]],
  // Road 7: Mid Connector
  [[524, 571], [466, 670]],
  // Road 8: Eastern Spine
  [[434, 408], [481, 424], [511, 425], [606, 497], [673, 518], [859, 536]],
  // Road 9: Northern Spur
  [[546, 364], [511, 425]],
  // Road 10: Eastern Cross
  [[606, 497], [666, 400]],
  // Road 11: Right Side Link
  [[738, 424], [673, 518]],
  // Road 12: Central Bypass
  [[606, 497], [456, 466], [416, 454]],
  // Road 13: Inner West Path
  [[481, 424], [456, 466], [421, 547]],
  // Road 14: Block F Driveway
  [[429, 416], [354, 409]],
  // Road 15: Library Driveway
  [[481, 424], [499, 441]],
  // Road 16: Western Bypass
  [[429, 416], [336, 434], [396, 462]],
  // Road 17: Academic Snaking Path
  [[336, 434], [295, 442], [277, 469], [260, 466], [230, 480], [212, 514], [173, 533], [205, 561], [281, 587]],
  // Road 18: Top Connector
  [[205, 561], [293, 626]],
];
