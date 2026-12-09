// Lab content. Every lab is written for a kind of environment, not a named venue.

export const TIERS = [
  { id: 'phone', label: 'Smartphone only', note: 'Every student already has one: camera PPG, stopwatch, and free sensor apps such as phyphox.' },
  { id: 'wearable', label: 'Consumer wearable', note: 'A chest strap or watch the program lends out, roughly the cost of a textbook each.' },
  { id: 'lab', label: 'Lab rig', note: 'Research-grade sensors brought by the instructor, shared as one kit per group.' },
];

export const LABS = [
  {
    id: 'heat',
    setting: 'Any hot room: a steam room, sauna or heated chamber',
    title: 'Heat: a hot room',
    question: 'When the room is hotter than your skin, how does your body still get rid of heat?',
    why: 'Once the air is hotter than the skin, radiation and convection add heat instead of removing it. Evaporating sweat is the only way left to lose heat. In a steam room the air is nearly saturated, so even that works poorly. Students feel the switch happen, then measure what it costs.',
    measure: ['Heart rate at rest, before and during', 'Body mass before and after, as a proxy for sweat loss', 'Skin temperature and thermal comfort scale ratings'],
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
      'Screen medical forms beforehand, and review heat limits with program staff.',
    ],
    sources: [
      { label: 'Chen T. Rapid review: environmental health risks and safety considerations in saunas. National Collaborating Centre for Environmental Health, 2026.', url: 'https://ncceh.ca/sites/default/files/2026-01/Sauna%20rapid%20review%20final_EN.pdf' },
    ],
    optOut: 'Analyze an anonymized heart-rate file from a prior cohort and predict sweat loss from it.',
  },
  {
    id: 'terrain',
    setting: 'Any long day on foot: a hike, gorge walk or urban walking loop',
    title: 'Metabolism & terrain: a day on foot',
    question: 'When you burn 1,500 kcal on a long walk, where does the lost mass actually leave the body?',
    why: 'A full day on foot adds up through climbs, heat and hours of standing. Most people assume burned calories leave as heat, sweat or solid waste. In reality, oxidized fat and carbohydrate leave the body primarily through respiration as exhaled CO2 (~84% of oxidized fat mass leaves via the lungs as CO2, ~16% as water). Wearable calorie estimates rely on heart rate and movement as indirect proxies for oxygen uptake (VO2) and CO2 production (VCO2).',
    measure: ['Heart rate across the day and wearable energy expenditure (kcal)', 'Pace, distance and elevation gained and lost', 'Breathing rate and effort ratings at rest and after climbs', 'Estimated mass exhaled as CO2 from total kcal expended'],
    kit: {
      phone: ['GPS tracking app for pace, distance and elevation', 'phyphox pressure log on barometer-equipped phones to see each climb as falling air pressure', 'Camera pulse, breathing count and effort rating at each stop'],
      wearable: ['Chest-strap or watch heart rate and predicted kcal recorded all day', 'Watch barometric elevation compared with phone GPS'],
      lab: ['Research-grade GPS unit and heart-rate logger', 'Handheld weather meter for air temperature and humidity'],
    },
    wearableLesson: 'Consumer watches convert heart rate and accelerometry into kcal using population VO2 assumptions. Students compare watch kcal against climb work and check why thermal heart-rate drift inflates predicted energy expenditure without raising actual O2 uptake.',
    safety: ['Follow local trail guidance and pace the day for the group', 'Start early, carry water, and schedule shade stops during peak heat', 'Staff walk at the rear so anyone who wants to pause can stop comfortably'],
    sources: [
      { label: 'Meerman R, Brown AJ. When somebody loses weight, where does the fat go? BMJ. 2014;349:g7257.', url: 'https://doi.org/10.1136/bmj.g7257' },
    ],
    optOut: 'Walk without recording, then analyze anonymized group heart-rate and elevation files to estimate total CO2 mass exhaled.',
  },
  {
    id: 'snorkel',
    setting: 'Any classroom bench with a cool-water bowl, or safe water with a lifeguard',
    title: 'Breath-hold: the diving reflex',
    question: 'How much of the heart-rate slowdown comes from holding your breath, and how much comes from cool water on your face?',
    why: 'Holding a normal, unhurried breath triggers mild autonomic shifts, while immersing the face in cool water stimulates trigeminal cold receptors and recruits vagal bradycardia — the mammalian dive reflex. Comparing a seated dry breath-hold (face out of water) against a paired cool-water face immersion lets students separate simple apnea from the cold-receptor vagal reflex. Both trials use a comfortable, non-hyperventilated breath-hold and end at the first clear urge to breathe.',
    measure: ['Resting heart rate and breathing rate while seated', 'Heart rate (R-R intervals) during a seated dry breath-hold (face out of water)', 'Heart rate (R-R intervals) during a paired seated breath-hold with face in cool water', 'Blood oxygen saturation (SpO2) and hold duration across both conditions'],
    kit: {
      phone: ['Stopwatch to time paired dry vs. cool-water holds', 'Camera pulse before and immediately after each comfortable hold'],
      wearable: ['Chest strap recording R-R intervals across both dry and face-immersion holds', 'Onboard-memory chest strap or waterproof watch during an optional surface snorkel, synced afterward'],
      lab: ['Fingertip pulse oximeter', '1-lead ECG across dry vs. face-immersion trials', 'Thermometer for the cool-water bowl (10–15 °C)'],
    },
    wearableLesson: 'Bluetooth and ANT+ radio signals do not transmit live through water, so a live phone display drops out as soon as you submerge. However, chest straps with onboard memory (such as the Polar H10 or Garmin HRM-Pro/Swim) record beat-to-beat heart rate underwater directly on the strap and sync to the phone afterward.',
    safety: [
      'Seated, comfortable breath-holds on land only. Take a normal breath in, with no prior hyperventilation.',
      'Resume breathing at the first clear urge. Keep holds short and relaxed rather than competitive.',
      'Work in pairs so one student times and observes, and screen medical forms for fainting or cardiac rhythm conditions.',
    ],
    sources: [
      { label: 'Lindholm P, Lundgren CEG. The physiology and pathophysiology of human breath-hold diving. J Appl Physiol. 2009;106(1):284–292.', url: 'https://doi.org/10.1152/japplphysiol.90991.2008' },
    ],
    optOut: 'Run the timer and log a partner’s dry vs. cool-water hold data, then analyze the class paired comparison.',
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
    title: 'Altitude: barometric pressure and oxygen',
    question: 'With 20.93% oxygen at every altitude, why does blood oxygen saturation fall?',
    why: 'Air at altitude is still 20.93% oxygen — there is simply less air. Lower barometric pressure spaces all gas molecules farther apart, which lowers the inspired partial pressure of oxygen (PIO2) driving oxygen from the lungs into the blood. Heart rate and breathing rise within minutes, long before slower blood adaptations begin. Students enter an elevation below to calculate barometric pressure and PIO2, then track the acute ventilatory and SpO2 response.',
    measure: ['Resting heart rate and breathing rate at low baseline and at altitude', 'Blood oxygen saturation (SpO2)', 'Heart rate for the same short stair climb at both heights'],
    kit: {
      phone: ['Count breaths for one minute with a timer', 'Camera pulse', 'Stair-climb timing with the stopwatch', 'phyphox air pressure on barometer-equipped phones, compared with the calculator'],
      wearable: ['Watch SpO2 readings, compared with the fingertip oximeter', 'Chest-strap heart rate during the stair climb'],
      lab: ['Fingertip pulse oximeter', 'Barometer or altimeter app checked against elevation'],
    },
    wearableLesson: 'Pulse oximeters can read high in people with darker skin. Compare devices, and talk about why that matters when a number drives a clinical decision.',
    safety: ['Plan a gentle ascent and watch for headache, nausea or dizziness', 'Anyone who feels unwell descends with a staff member', 'Check medical forms for heart and lung conditions'],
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
