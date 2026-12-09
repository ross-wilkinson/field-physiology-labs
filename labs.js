// Lab content. Every lab is written for a kind of place, not a named venue, so it works on any trip.
// TRIPS says which labs fit each year's route.

export const TRIPS = [
  { year: 2027, region: 'Spain and Morocco', labs: ['heat', 'terrain', 'snorkel', 'karting'] },
];

export const TIERS = [
  { id: 'phone', label: 'Smartphone only', note: 'Every student already has one. The camera, plus free apps such as phyphox that record the phone’s own sensors.' },
  { id: 'wearable', label: 'Consumer wearable', note: 'A chest strap or watch the program lends out. Roughly the cost of a textbook each.' },
  { id: 'lab', label: 'Lab rig', note: 'Research-grade sensors the instructor brings. One kit per group.' },
];

export const LABS = [
  {
    id: 'heat',
    setting: 'Any hot room: a hammam, steam room or sauna',
    title: 'Heat: a hot room',
    question: 'When the room is hotter than your skin, how does your body still get rid of heat?',
    why: 'Once the air is hotter than the skin, radiation and convection add heat instead of removing it. Evaporating sweat is the only way left to lose heat. In a steam room the air is nearly saturated, so even that works poorly. Students feel the switch happen, then measure what it costs.',
    measure: ['Heart rate at rest, before and during', 'Body mass before and after, as a proxy for sweat loss', 'Skin temperature and how hot it feels (thermal comfort scale)'],
    kit: {
      phone: ['Pulse from the camera (finger over the lens)', 'A bathroom scale for body mass', 'Thermal comfort and effort ratings on a shared form'],
      wearable: ['Chest-strap heart rate, recorded the whole session', 'Overnight heart rate variability, the night before and the night after'],
      lab: ['Infrared skin thermometer', 'Calibrated scale (0.1 kg)', 'Urine color chart for hydration'],
    },
    wearableLesson: 'Watch how optical heart rate behaves when the skin is wet and hot. The chest strap is the reference.',
    safety: [
      'Healthy adults stay in no longer than 10 to 15 minutes at a time, with a clock in view.',
      'Some students stop at 5 to 10 minutes. That includes anyone with heart disease, high blood pressure, diabetes or a seizure disorder. It also covers the first trimester of pregnancy and anyone on a drowsy-making medication.',
      'No alcohol beforehand. Alcohol and bathing alone are the risk factors behind most reported sauna deaths.',
      'Nobody goes in alone, and anyone can leave at any time. Leave at once for dizziness, nausea, headache or a pounding heart.',
      'Drink water before, during and after. Check the room is no hotter than 50 to 60 °C, the usual limit for steam rooms.',
      'Screen medical forms before the trip, and agree the rules with the trip doctor.',
    ],
    sources: [
      { label: 'Chen T. Rapid review: environmental health risks and safety considerations in saunas. National Collaborating Centre for Environmental Health, 2026.', url: 'https://ncceh.ca/sites/default/files/2026-01/Sauna%20rapid%20review%20final_EN.pdf' },
    ],
    optOut: 'Analyze an anonymized heart-rate file from a previous year and predict sweat loss from it.',
  },
  {
    id: 'terrain',
    setting: 'Any long day on foot: a hike, a gorge walk or a city on foot',
    title: 'Terrain: a day on the trail',
    question: 'How hard is a walk that nobody would call exercise?',
    why: 'A full day on foot in summer heat adds up. Climbs, steps, heat and hours of standing all load the heart, even at walking pace. Students log the whole day and find out where the strain actually came from.',
    measure: ['Heart rate for the whole day, and time spent in each zone', 'Pace and distance from GPS', 'Elevation gained and lost', 'Air temperature and effort ratings at each stop'],
    kit: {
      phone: ['GPS tracking app for pace, distance and elevation', 'phyphox pressure log, on phones with a barometer, to see each climb as falling air pressure', 'Camera pulse and an effort rating at each stop'],
      wearable: ['Chest-strap or watch heart rate, recorded all day', 'Watch elevation from its barometer, compared with the phone’s GPS'],
      lab: ['Research-grade GPS unit and heart-rate logger', 'Handheld weather meter for temperature and humidity'],
    },
    wearableLesson: 'GPS struggles under cliffs and tall buildings, and GPS elevation is noisier than a barometer. Students compare the two tracks and decide which elevation number to trust.',
    safety: ['Follow the trail operator’s rules and the guide’s briefing', 'Start early, carry water, and plan shade stops for the hottest hours', 'Staff walk at the back, and anyone who feels unwell stops with one of them'],
    optOut: 'Walk without recording, then analyze the group’s anonymized files to find the hardest stretch of the day.',
  },
  {
    id: 'snorkel',
    setting: 'Any safe water with a lifeguard: a beach, a lake or a pool',
    title: 'Breath-hold: the diving reflex',
    question: 'What does your heart do when you hold your breath with your face in water?',
    why: 'Hold your breath with your face in cool water, and your body starts to save oxygen. Heart rate slows, blood pressure rises and the spleen squeezes. Students measure the slowdown safely on land, then see how breathing and heart rate respond to a real snorkel. A short breath-hold barely moves blood oxygen. That is the danger: the brain can run short with no warning, and a swimmer blacks out underwater.',
    measure: ['Resting heart rate and breathing rate on the shore', 'Heart rate during a seated breath-hold with the face in a bowl of cool water, on land', 'Blood oxygen (SpO2) before and after that breath-hold', 'Heart rate and breathing rate straight after the snorkel'],
    kit: {
      phone: ['Count breaths for one minute with a timer', 'Camera pulse before and after the breath-hold'],
      wearable: ['Chest strap recording R-R intervals during the face-in-water test', 'Waterproof watch on the snorkel, checked afterward against the strap'],
      lab: ['Fingertip pulse oximeter', 'ECG during the face-in-water test', 'Thermometer for the water bowl'],
    },
    wearableLesson: 'Bluetooth does not travel through water, so a chest strap paired to a phone drops out as soon as you go under. A watch that stores its own data keeps recording. But wrist heart rate is least reliable on a wet, moving wrist.',
    safety: [
      'Breath-holds happen on land only, seated, with the face in a bowl. Nobody holds their breath underwater for this lab.',
      'No deep or fast breathing before a breath-hold. It delays the urge to breathe, so you can black out without warning.',
      'Stop at the first urge to breathe. This is not a contest.',
      'Snorkel in pairs, with a lifeguard or certified guide watching',
      'Check medical forms for heart conditions, fainting and seizures',
    ],
    sources: [
      { label: 'Lindholm P, Lundgren CEG. The physiology and pathophysiology of human breath-hold diving. J Appl Physiol. 2009;106(1):284–292.', url: 'https://doi.org/10.1152/japplphysiol.90991.2008' },
      { label: 'Boyd C et al. Fatal and nonfatal drowning outcomes related to dangerous underwater breath-holding behaviors — New York State, 1988–2011. MMWR. 2015;64(19):518–521.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4584570/' },
    ],
    optOut: 'Run the timer and record a partner’s data, then analyze the class data set.',
  },
  {
    id: 'karting',
    setting: 'Any karting track',
    title: 'G-forces: go-karting',
    question: 'How much of your racing heart rate is effort, and how much is adrenaline?',
    why: 'Driving a kart takes little physical work, yet heart rate climbs fast. Compare it with heart rate while walking the same lap. The gap is a rough window onto arousal, not just effort.',
    measure: ['Lateral g-force in the corners', 'Heart rate while driving and while walking the track', 'Effort rating (RPE) after each ride', 'Lap times'],
    kit: {
      phone: ['phyphox acceleration log (without g), phone strapped flat in a chest pocket or mount; divide by 9.81 m/s² to get g', 'Lap times from the track display'],
      wearable: ['Chest-strap heart rate during the laps and the walk', 'Heart rate variability before and after'],
      lab: ['Data logger with synchronized accelerometer and ECG'],
    },
    wearableLesson: 'Vibration and grip shake an optical sensor. Compare the watch with the chest strap, corner by corner.',
    safety: ['Follow the track operator’s rules and briefing', 'Phones mounted securely or carried in a zipped pocket, never in the hand', 'Nobody drives who doesn’t want to'],
    optOut: 'Be the race engineer: sync and analyze another group’s g-force and heart-rate data, with their permission.',
  },
  {
    id: 'altitude',
    setting: 'Any place well above sea level, compared with a low baseline',
    calculator: 'altitude',
    title: 'Altitude: thinner air',
    question: 'With less oxygen in every breath, what does your body change first?',
    why: 'Higher up, the air pressure is lower, so each breath carries fewer oxygen molecules. Heart rate and breathing rise within minutes, long before the slower changes in the blood. Students enter their trip’s elevation to see how much less oxygen each breath holds, then track the fast response on themselves.',
    measure: ['Resting heart rate and breathing rate at the start and at the top', 'Blood oxygen saturation (SpO2)', 'Heart rate for the same short stair climb at both heights'],
    kit: {
      phone: ['Count breaths for one minute with a timer', 'Camera pulse', 'Stair-climb timing with the stopwatch', 'phyphox air pressure, on phones with a barometer, compared with the calculator'],
      wearable: ['Watch SpO2 readings, compared with the fingertip oximeter', 'Chest-strap heart rate during the stair climb'],
      lab: ['Fingertip pulse oximeter', 'Barometer or altimeter app checked against the map'],
    },
    wearableLesson: 'Pulse oximeters can read high in people with darker skin. Compare devices, and talk about why that matters when a number drives a clinical decision.',
    safety: ['Plan a gentle ascent and watch for headache, nausea or dizziness', 'Anyone who feels unwell goes down with a staff member', 'Check medical forms for heart and lung conditions'],
    sources: [
      { label: 'Sjoding MW et al. Racial bias in pulse oximetry measurement. N Engl J Med. 2020;383(25):2477–2478.', url: 'https://doi.org/10.1056/NEJMc2029240' },
    ],
    optOut: 'Use published altitude data to predict the change in SpO2, then check the prediction against the group average.',
  },
  {
    id: 'archery',
    setting: 'Any archery range with a qualified instructor',
    title: 'Precision: archery',
    question: 'Can you release the arrow between heartbeats?',
    why: 'In elite archers, heart rate slows from about five seconds before release until a second after it. Their lowest-scoring arrows showed a different pattern while aiming. Champion rifle and pistol shooters fire between heartbeats, while beginners fire at any point in the beat. Students test whether they can learn it, and whether it changes their score.',
    measure: ['Beat-to-beat heart rate (R-R intervals) around each shot', 'The moment of release', 'Score for each arrow'],
    kit: {
      phone: ['Slow-motion video of the archer and the heart-rate display in one frame, to time each release', 'Score sheet'],
      wearable: ['Chest strap that records R-R intervals', 'Audio or video timestamp lined up with the strap data'],
      lab: ['ECG with an event marker triggered at release'],
    },
    wearableLesson: 'Most watches average heart rate over seconds, so they can’t see a single beat. This is the lab where students find out why R-R data matters.',
    safety: ['Range rules and a qualified instructor', 'Nobody downrange while anyone is drawing'],
    sources: [
      { label: 'Guru CS et al. Heart rate values during shooting is a field-side performance analysis tool in archery. Int J Sport Stud Health. 2020;3(1):e99687.', url: 'https://doi.org/10.5812/intjssh.99687' },
      { label: 'Helin P, Sihvonen T, Hänninen O. Timing of the triggering action of shooting in relation to the cardiac cycle. Br J Sports Med. 1987;21(1):33–36.' },
      { label: 'Gallicchio G et al. The influence of physical exercise on the relation between the phase of cardiac cycle and shooting accuracy in biathlon. Eur J Sport Sci. 2019;19(5):567–575.', url: 'https://doi.org/10.1080/17461391.2018.1535626' },
      { label: 'Açikada C et al. Effect of heart rate on shooting performance in elite archers. Heliyon. 2019;5:e01428. A counterpoint: a raised heart rate after running did not lower scores.', url: 'https://doi.org/10.1016/j.heliyon.2019.e01428' },
    ],
    optOut: 'Time the releases from video and score the shots for a partner, then analyze the class data set.',
  },
];

export const OPT_OUT_TEMPLATE = [
  'Taking part is a choice. Students can opt out of any measurement on themselves, at any point, without giving a reason.',
  'Opting out never costs marks. The alternative task is the same length, uses the same analysis and earns the same credit.',
  'Students who opt out can still join the activity itself. They just don’t contribute their own data.',
  'Data are labeled with codes, not names. Only the instructor holds the key, and it is deleted at the end of the course.',
  'Nothing is shared outside the class without each student’s separate written consent.',
];

export const PRIVACY_GUIDE = [
  {
    law: 'HIPAA',
    covers: 'Health information held by health plans, healthcare clearinghouses and providers who bill electronically.',
    classroom: 'A teaching lab is usually not a covered entity, so HIPAA usually does not apply. That does not make the data less sensitive.',
    link: { label: 'HHS: HIPAA for professionals', url: 'https://www.hhs.gov/hipaa/for-professionals/index.html' },
  },
  {
    law: 'FERPA',
    covers: 'Education records that a school keeps about its students.',
    classroom: 'Data a student records in class and hands in can become part of their education record. Treat it with the same care as grades.',
    link: { label: 'US Department of Education: FERPA', url: 'https://studentprivacy.ed.gov/ferpa' },
  },
  {
    law: 'Common Rule and the IRB',
    covers: 'Research with human participants that aims to produce generalizable knowledge.',
    classroom: 'A lab done only to teach is usually not research. If you might publish or present the data later, ask your IRB before you collect anything.',
    link: { label: 'HHS OHRP: 45 CFR 46', url: 'https://www.hhs.gov/ohrp/regulations-and-policy/regulations/45-cfr-46/index.html' },
  },
];
