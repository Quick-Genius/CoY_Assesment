import type { Profile } from './types';

/**
 * 32 seeded mock profiles stored locally inside the mobile application.
 */
export const SEED_PROFILES: Profile[] = [
  {
    id: 'p_01',
    name: 'Aanya Sharma',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Design senior. Usually at a coffee shop trying to finish a Figma file before class.',
    location: 'UC Berkeley',
    interests: ['UI Design', 'Matcha', 'Film', 'Indie Pop'],
  },
  {
    id: 'p_02',
    name: 'Liam Carter',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: '6am crew practice, then pretending to understand distributed systems. Always down for tacos.',
    location: 'Stanford University',
    interests: ['Rowing', 'Systems', 'Tacos', 'Sci-Fi'],
  },
  {
    id: 'p_03',
    name: 'Maya Lin',
    age: 20,
    photo:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Training for the Brooklyn Half and spending too much at record stores.',
    location: 'NYU • Greenwich Village',
    interests: ['Running', 'Vinyl', 'Museums', 'Espresso'],
  },
  {
    id: 'p_04',
    name: 'Noah Patel',
    age: 23,
    photo:
      'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Second-year med student. My sourdough starter has survived three exam blocks so far.',
    location: 'Boston, MA',
    interests: ['Baking', 'Climbing', 'Jazz', 'Cooking'],
  },
  {
    id: 'p_05',
    name: 'Sofia Rossi',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Arch major looking for someone to split pastries and walk around the city with.',
    location: 'Columbia University',
    interests: ['Architecture', 'Sketching', 'Biking', 'Cinema'],
  },
  {
    id: 'p_06',
    name: 'Ethan Brooks',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Solar car team + too many half-finished Spotify playlists.',
    location: 'University of Michigan',
    interests: ['EVs', 'Music', 'Snowboarding', 'Poker'],
  },
  {
    id: 'p_07',
    name: 'Zoe Kim',
    age: 20,
    photo:
      'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Thursday midnight slot on campus radio. Send me a song I probably have not heard.',
    location: 'UCLA',
    interests: ['Radio', 'Synthpop', 'Thrifting', 'Boba'],
  },
  {
    id: 'p_08',
    name: 'Lucas Fernandez',
    age: 24,
    photo:
      'https://images.unsplash.com/photo-1679412330254-90cb240038c5?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Moved to Austin last fall. Still trying to rank the best breakfast tacos on East 6th.',
    location: 'Austin, TX',
    interests: ['Salsa', 'Kayaking', 'Tacos', 'Podcasts'],
  },
  {
    id: 'p_09',
    name: 'Chloe Bennett',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1579017331263-ef82f0bbc748?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Marine bio undergrad. Mostly at La Jolla Shores before 8am.',
    location: 'UC San Diego',
    interests: ['Surfing', 'Marine Bio', 'Dogs', 'Yoga'],
  },
  {
    id: 'p_10',
    name: 'Arjun Mehta',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Down for 3-minute blitz chess, North Georgia hikes, or good masala chai.',
    location: 'Georgia Tech',
    interests: ['Chess', 'Hiking', 'Chai', 'Startups'],
  },
  {
    id: 'p_11',
    name: 'Hannah Okafor',
    age: 23,
    photo:
      'https://images.unsplash.com/photo-1602452920335-6a132309c7c8?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Copywriter in Logan Square. Convinced the Lakefront Trail is the best thing in Chicago.',
    location: 'Chicago, IL',
    interests: ['A24', 'Writing', 'Pottery', 'Cold Brew'],
  },
  {
    id: 'p_12',
    name: 'Owen Gallagher',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Play acoustic guitar badly, know way too much bar trivia.',
    location: 'UT Austin',
    interests: ['Guitar', 'Trivia', 'Camping', 'Live Music'],
  },
  {
    id: 'p_13',
    name: 'Priya Nair',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Grad student in Pittsburgh. Looking for a badminton partner or dumpling spot buddy.',
    location: 'Carnegie Mellon',
    interests: ['ML', 'Stationery', 'Badminton', 'Dumplings'],
  },
  {
    id: 'p_14',
    name: 'Marcus Reed',
    age: 24,
    photo:
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Motion designer in Fort Greene. Always up for pickup basketball or late ramen.',
    location: 'Brooklyn, NY',
    interests: ['Motion', 'Skateboarding', 'Ramen', 'Basketball'],
  },
  {
    id: 'p_15',
    name: 'Elena Volkov',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1514846226882-28b324ef7f28?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Fencing team + 14 houseplants in a tiny dorm room.',
    location: 'Harvard University',
    interests: ['Fencing', 'Plants', 'Classical', 'Matcha'],
  },
  {
    id: 'p_16',
    name: 'Caleb Cho',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Trying every pho place in Seattle. Tell me your go-to karaoke song.',
    location: 'University of Washington',
    interests: ['Pho', 'Karaoke', 'Bouldering', 'Photography'],
  },
  {
    id: 'p_17',
    name: 'Isabella Cruz',
    age: 20,
    photo:
      'https://images.unsplash.com/photo-1558507652-2d9626c4e67a?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Journalism sophomore. Always bring a disposable camera to concerts.',
    location: 'USC',
    interests: ['Concerts', 'Writing', '35mm Film', 'Pilates'],
  },
  {
    id: 'p_18',
    name: 'Dev Kapoor',
    age: 23,
    photo:
      'https://images.unsplash.com/photo-1624224971170-2f84fed5eb5e?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Hardware engineer in Mission Bay. F1 Sundays and Marin Headlands bike rides.',
    location: 'San Francisco, CA',
    interests: ['Formula 1', 'Hardware', 'Cycling', 'Spicy Food'],
  },
  {
    id: 'p_19',
    name: 'Nadia Hassan',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1541101767792-f9b2b1c4f127?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Urban studies grad. Big fan of bookstores and night walks for gelato.',
    location: 'Toronto, ON',
    interests: ['Urbanism', 'Gelato', 'Bookstores', 'Tennis'],
  },
  {
    id: 'p_20',
    name: 'Samir Verma',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Trying open-mic standup every other Tuesday. Need honest feedback over coffee.',
    location: 'Northwestern',
    interests: ['Comedy', 'Pour Over', 'Basketball', 'Improv'],
  },
  {
    id: 'p_21',
    name: 'Tessa Wright',
    age: 23,
    photo:
      'https://images.unsplash.com/photo-1676385901228-64ad87402847?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Wheel-throwing ceramics and Saturday morning farmers markets.',
    location: 'Portland, OR',
    interests: ['Ceramics', 'Cooking', 'Trail Running', 'Folk'],
  },
  {
    id: 'p_22',
    name: 'Julian Park',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1610216705422-caa3fcb6d158?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Audio engineer scoring short films in Silver Lake.',
    location: 'Los Angeles, CA',
    interests: ['Audio', 'Synths', 'Cinema', 'Tacos'],
  },
  {
    id: 'p_23',
    name: 'Rhea Deshmukh',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1570654639102-bdd95efeca7a?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Econ + theatre double major. Ask me about the Ithaca gorges.',
    location: 'Cornell University',
    interests: ['Theatre', 'Board Games', 'Crosswords', 'Tea'],
  },
  {
    id: 'p_24',
    name: 'Leo Lindqvist',
    age: 24,
    photo:
      'https://images.unsplash.com/photo-1520409364224-63400afe26e5?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Running Green Lake and dialing in espresso shots at home.',
    location: 'Seattle, WA',
    interests: ['Espresso', 'Marathons', 'Design', 'Ferries'],
  },
  {
    id: 'p_25',
    name: 'Camila Morales',
    age: 20,
    photo:
      'https://images.unsplash.com/photo-1659482634023-2c4fda99ac0c?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Astrophysics undergrad. Mostly friendly, occasionally nocturnal.',
    location: 'Caltech',
    interests: ['Stargazing', 'Volleyball', 'Memes', 'Physics'],
  },
  {
    id: 'p_26',
    name: 'Tariq Al-Mansoor',
    age: 23,
    photo:
      'https://images.unsplash.com/photo-1521151716396-b2da27b1a19f?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Robotics grad student in Cambridge. Looking for intramural soccer teammates.',
    location: 'MIT',
    interests: ['Robotics', 'Soccer', 'Shawarma', 'Sci-Fi'],
  },
  {
    id: 'p_27',
    name: 'Sienna Hayes',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1531927557220-a9e23c1e4794?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Illustration major. Always down for late diner pancakes.',
    location: 'RISD • Providence',
    interests: ['Illustration', 'Diners', 'Crosswords', 'Museums'],
  },
  {
    id: 'p_28',
    name: 'Kieran Walsh',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1601935111741-ae98b2b230b0?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Ultimate frisbee captain and mediocre sourdough pizza maker.',
    location: 'Brown University',
    interests: ['Frisbee', 'Pizza', 'Vinyl', 'Board Games'],
  },
  {
    id: 'p_29',
    name: 'Meera Iyer',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1568048689711-5e0325cea8c0?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Public health fellow. Will trade homemade tiramisu for a good book rec.',
    location: 'Johns Hopkins',
    interests: ['Reading', 'Tiramisu', 'Spin', 'Podcasts'],
  },
  {
    id: 'p_30',
    name: 'Gabriel Costa',
    age: 24,
    photo:
      'https://images.unsplash.com/photo-1561649716-83cbc40728a7?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Beach volleyball after work and weekend drives up Highway 1.',
    location: 'Santa Barbara, CA',
    interests: ['Volleyball', 'Bossa Nova', 'Road Trips', 'Coffee'],
  },
  {
    id: 'p_31',
    name: 'Audrey Chen',
    age: 21,
    photo:
      'https://images.unsplash.com/photo-1670272505340-d906d8d77d03?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Senior at Penn. Unwinding with bouldering and mochi brownies.',
    location: 'University of Pennsylvania',
    interests: ['Baking', 'Bouldering', 'K-Dramas', 'Matcha'],
  },
  {
    id: 'p_32',
    name: 'Dylan Mercer',
    age: 22,
    photo:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&crop=faces&w=900&h=1200&q=85',
    bio: 'Film student. Probably arguing about lighting in a coffee shop.',
    location: 'Emerson College',
    interests: ['Filmmaking', 'Milkshakes', 'Hiking', 'Photography'],
  },
];

/**
 * Private incoming likes kept separate from Profile objects so non-mutual
 * likes are never exposed in feed cards or pass responses.
 */
export const INCOMING_LIKE_IDS = new Set<string>([
  'p_02',
  'p_04',
  'p_06',
  'p_08',
  'p_11',
  'p_14',
  'p_17',
  'p_20',
  'p_23',
  'p_26',
  'p_29',
  'p_31',
]);
