// Lab content. Every lab is written for a kind of environment, not a named venue.

export const TIERS = [
  { id: 'phone', label: 'Basic kit' },
  { id: 'wearable', label: 'Wearables', intro: 'Everything in the basic kit, plus:' },
  { id: 'lab', label: 'Premium kit', intro: 'Everything in the wearables kit, plus:' },
];

/** Approximate US retail prices, December 2026. The bowl and water thermometer are estimates. */
export const GEAR = {
  h10: { name: 'Polar H10', price: 105 },
  scale: { name: 'bathroom scale', price: 30 },
  bowl: { name: 'large bowl', price: 10 },
  oximeter: { name: 'fingertip oximeter', price: 30 },
  skinThermometer: { name: 'infrared thermometer', price: 40 },
  waterThermometer: { name: 'water thermometer', price: 15 },
  weatherMeter: { name: 'weather meter', price: 180 },
};

export const GROUP_SIZE = 4;

/** Gear the basic kit needs, and what the premium kit adds to it, each item counted once. */
export const basicGear = (labs) => [...new Set(labs.flatMap((lab) => lab.buy.basic))];
export const premiumGear = (labs) => [...new Set(labs.flatMap((lab) => lab.buy.lab))].filter((id) => basicGear(labs).includes(id) === false);

/** Cost per student: a group splits one set of shared gear, and each student has a Polar H10 unless `h10s` says otherwise. */
export function costPerStudent(labs, tierId, h10s = GROUP_SIZE) {
  const shared = [...basicGear(labs), ...(tierId === 'lab' ? premiumGear(labs) : [])].reduce((sum, id) => sum + GEAR[id].price, 0);
  return Math.round((shared + (tierId === 'phone' ? 0 : h10s * GEAR.h10.price)) / GROUP_SIZE);
}

export const DEFAULT_HOURS = 2;

export const LABS = [
  {
    id: 'heat',
    setting: 'Any hot room: a steam room, sauna or heated chamber',
    title: 'Heat: a hot room',
    question: 'When the room is hotter than your skin, how does your body still get rid of heat?',
    why: 'Once the air is hotter than the skin, radiation and convection add heat instead of removing it. Evaporating sweat is the only way left to lose heat. In a steam room the air is nearly saturated, so even that works poorly. Students feel the switch happen, then measure what it costs.',
    measure: ['Heart rate at rest, before and during', 'Body mass before and after, as a proxy for sweat loss', 'Skin temperature and thermal comfort scale ratings'],
    sessions: {
      1: {
        note: 'One visit to the hot room.',
        steps: [[10, 'Safety check and baseline: resting pulse, body mass and thermal comfort'], [10, 'Hot room: pulse and comfort rating every 2 minutes'], [15, 'Recovery: pulse every 2 minutes, then drink, dry off and reweigh'], [15, 'Plot heart rate against time and estimate sweat loss'], [10, 'Compare groups with the opt-out predictions']],
      },
      2: {
        note: 'Adds a control session at normal temperature, so students can separate heat from sitting still.',
        steps: [[20, 'Safety check and baseline: resting pulse, body mass and thermal comfort'], [15, 'Control: sit in a room at normal temperature and take the same measurements'], [10, 'Hot room: pulse and comfort rating every 2 minutes'], [20, 'Recovery: pulse every 2 minutes, then drink, dry off and reweigh'], [35, 'Compare hot and control sessions, estimate sweat loss, and check the watch against the Polar H10'], [20, 'Discussion']],
      },
      3: {
        note: 'Adds a second room, to test how humidity changes the strain. Run it only where a steam room and a dry sauna are both available.',
        steps: [[20, 'Safety check and baseline: resting pulse, body mass and thermal comfort'], [15, 'Control: sit in a room at normal temperature and take the same measurements'], [10, 'Steam room: pulse and comfort rating every 2 minutes'], [30, 'Full recovery and drinks. Anyone whose pulse is not back near baseline stops here'], [10, 'Dry sauna: the same measurements'], [25, 'Recovery: pulse every 2 minutes, then drink, dry off and reweigh'], [45, 'Compare the three sessions, and check the watch against a hand-counted pulse'], [25, 'Discussion: why a cooler, wetter room can feel harder']],
      },
    },
    ownDevice: true,
    buy: { basic: ['scale'], lab: ['skinThermometer'] },
    kit: {
      phone: ['Pulse counted by hand at the wrist for 30 seconds, because phones stay outside the hot room', 'A bathroom scale that reads to 0.1 kg, for body mass', 'Thermal comfort and effort ratings on a shared form'],
      wearable: ['Polar H10 heart rate, recorded the whole session in rooms up to 50 °C', 'A watch worn alongside it, if the maker rates it for the heat', 'Overnight heart rate variability, the night before and the night after'],
      lab: ['Infrared skin thermometer', 'Urine color chart for hydration'],
    },
    limits: {
      phone: 'Skin temperature needs the infrared thermometer from the premium kit.',
      wearable: 'The Polar H10 is rated to 50 °C. In a hotter room, leave it outside and count pulse by hand.',
    },
    wearableLesson: 'Watch how optical heart rate behaves when the skin is wet and hot. The Polar H10 is the reference.',
    safety: [
      'Some students do not go in unless a clinician has cleared them. That covers anyone with heart disease, high blood pressure, diabetes, a seizure disorder or significant obesity. It also covers anyone who is pregnant or over 65.',
      'The same rule covers anyone taking medication that causes drowsiness or affects how the body controls its temperature.',
      'Send this list to everyone in advance, so a student can choose the alternative without saying why.',
      'Healthy adults stay in no longer than 10 to 15 minutes at a time, with a clock in view. For some people even 10 minutes is too long.',
      'No alcohol beforehand. Alcohol and heart disease are the main risk factors in reported sauna deaths. In Swedish and Finnish studies, at least half of the deaths involved drinking and bathing alone.',
      'Nobody goes in alone, and anyone can leave at any time. Leave at once for dizziness, nausea, headache or a pounding heart.',
      'Drink water before, during and after.',
      'Check the temperature first. Recommended upper limits are 50 to 60 °C for steam rooms and 80 to 85 °C for dry saunas.',
    ],
    sources: [
      { label: 'Chen T. Rapid review: environmental health risks and safety considerations in saunas. National Collaborating Centre for Environmental Health, 2026.', url: 'https://ncceh.ca/sites/default/files/2026-01/Sauna%20rapid%20review%20final_EN.pdf' },
    ],
    optOut: 'Predict sweat loss from an example heart-rate file the instructor supplies, then check the prediction against the class average.',
  },
  {
    id: 'terrain',
    setting: 'Any walking route with a climb: a trail, a gorge or city hills',
    title: 'Metabolism: a walk with a climb',
    question: 'When you burn fuel on a long walk, how does it leave your body?',
    why: 'Most people answer sweat. In fact, most of the fuel you burn leaves through your lungs. When you burn fat, about 84% of its mass leaves as exhaled CO2, and the other 16% becomes water. Take 1,500 kcal of pure fat, which is about 160 g. You breathe out roughly 135 g of it as CO2. The energy itself leaves mostly as heat, and sweat helps you shed that heat. But sweat carries away water, not burned fuel. So most of the weight you lose on a walk is water, and it returns when you drink.',
    measure: ['Heart rate across the walk and wearable energy expenditure (kcal)', 'Pace, distance and elevation gained and lost', 'Breathing rate and effort ratings at rest and after climbs', 'Estimated share of fat, carbohydrate and protein burned, and how it shifts on the climb', 'Estimated mass of fuel breathed out as CO2, assuming at first that all of it was fat'],
    sessions: {
      1: {
        note: 'A short walk with one climb.',
        steps: [[10, 'Baseline: resting heart rate and breathing rate'], [30, 'Walk with one climb, stopping at the bottom and the top to measure'], [10, 'Convert kcal to fuel burned, then to fuel breathed out as CO2'], [10, 'Discussion']],
      },
      2: {
        note: 'Compares flat, uphill and downhill walking, and how the fuel mix shifts between them.',
        steps: [[15, 'Baseline: resting heart rate and breathing rate'], [60, 'Walk a flat, an uphill and a downhill section, stopping after each to measure'], [25, 'Compare kcal and fuel mix by section, then estimate fuel breathed out as CO2'], [20, 'Discussion']],
      },
      3: {
        note: 'Repeats the same climb early and late. Heart-rate drift takes time to appear, so the longer walk shows something the 2-hour version can’t.',
        steps: [[15, 'Baseline: resting heart rate and breathing rate'], [110, 'Walk with the same climb near the start and near the end, stopping to measure'], [35, 'Compare the two climbs: did heart rate, kcal and fuel mix change when the work did not?'], [20, 'Discussion']],
      },
    },
    ownDevice: true,
    buy: { basic: [], lab: ['weatherMeter'] },
    kit: {
      phone: ['GPS tracking app for pace, distance and elevation', 'phyphox pressure log on barometer-equipped phones to see each climb as falling air pressure', 'Camera pulse, breathing count and effort rating at each stop'],
      wearable: ['Polar H10 heart rate and watch-predicted kcal, recorded for the whole walk', 'The energy sources breakdown in Polar Flow, which needs only the Polar H10', 'Polar H10 breathing rate at each stop, checked against a one-minute count', 'Watch barometric elevation compared with phone GPS'],
      lab: ['Handheld weather meter for air temperature and humidity'],
    },
    limits: {
      phone: 'A phone can’t estimate the fuel mix. Assume all fat, then all carbohydrate, and compare the two answers.',
    },
    wearableLesson: 'Consumer watches convert heart rate and accelerometry into kcal using population VO2 assumptions. Polar Flow goes a step further and splits those kcal into fat, carbohydrate and protein. That split is also estimated from heart rate and personal settings, not measured from breath. So when heat pushes heart rate up, both numbers can shift even if the work has not changed.',
    safety: ['Follow local trail guidance and pace the walk for the group', 'Start early, carry water, and schedule shade stops during peak heat', 'Staff walk at the rear so anyone who wants to pause can stop comfortably', 'Students who can’t walk the route, or part of it, ride to the meeting points. Arrange accessible transport before the day.'],
    sources: [
      { label: 'Meerman R, Brown AJ. When somebody loses weight, where does the fat go? BMJ. 2014;349:g7257.', url: 'https://doi.org/10.1136/bmj.g7257' },
      { label: 'Polar Research Center. Energy sources and FuelWise white paper. 2020. Explains the estimate and its limits.', url: 'https://www.polar.com/img/static/whitepapers/pdf/polar-energy-sources-and-fuelwise-white-paper.pdf' },
    ],
    optOut: 'Walk without recording, or ride to the meeting points. Then use the group’s coded heart-rate and elevation files to estimate how much fuel left as CO2.',
  },
  {
    id: 'snorkel',
    setting: 'A classroom bench with a cool-water bowl, or shallow water with a lifeguard on duty',
    title: 'Breath-hold: the diving reflex',
    question: 'How much of the heart-rate slowdown comes from holding your breath, and how much comes from cool water on your face?',
    why: 'Holding a normal, unhurried breath triggers mild autonomic shifts, while immersing the face in cool water stimulates trigeminal cold receptors and recruits vagal bradycardia. This is the mammalian dive reflex. Students compare one hold with the face dry and one with the face in cool water. That separates simple apnea from the cold-receptor vagal reflex. In a pool, they stand in the same water for both holds, so only the face changes.',
    measure: ['Resting heart rate and breathing rate', 'Heart rate during a breath-hold with the face dry', 'Heart rate during a second breath-hold with the face in cool water, compared at the same number of seconds', 'Blood oxygen saturation (SpO2) and hold duration in both conditions'],
    sessions: {
      1: {
        note: 'One dry hold and one cool-water hold for two students in each group.',
        steps: [[10, 'Safety briefing, and choose the breath-holder and two supervisors'], [5, 'Baseline: seated resting heart rate'], [25, 'One dry hold and one cool-water hold for each breath-holder, with full recovery between'], [10, 'Compare the two holds'], [10, 'Discussion']],
      },
      2: {
        note: 'Everyone who wants to take part repeats both holds in alternating order.',
        steps: [[15, 'Safety briefing, and practice the supervising roles'], [10, 'Baseline: seated resting heart rate'], [45, 'Two dry and two cool-water holds each, in alternating order, with full recovery between'], [30, 'Pair each student’s holds and work out the average difference for the class'], [20, 'Discussion']],
      },
      3: {
        note: 'Adds lukewarm water as a third condition, to separate a wet face from a cold one.',
        steps: [[15, 'Safety briefing, and practice the supervising roles'], [10, 'Baseline: seated resting heart rate'], [75, 'Two dry, two lukewarm and two cool-water holds each, in rotating order, with full recovery between'], [50, 'Compare the three conditions and rank what slows the heart most'], [30, 'Discussion']],
      },
    },
    buy: { basic: ['bowl'], lab: ['oximeter', 'waterThermometer'] },
    kit: {
      phone: ['Stopwatch to time the paired dry and cool-water holds', 'Camera pulse at the bench, with a fingertip on the lens for the whole hold and a classmate keeping the phone dry'],
      wearable: ['Polar H10 streaming R-R intervals to a phone at the bench, where the strap stays out of the water', 'Polar H10 saving R-R intervals to its own memory during in-water holds or an optional surface snorkel, downloaded afterward'],
      lab: ['Fingertip pulse oximeter', '1-lead ECG across the bench trials, which the Polar H10 can stream to a compatible app', 'Thermometer for the cool-water bowl (10–15 °C)'],
    },
    limits: {
      phone: 'Camera apps average over several seconds, so they can miss the deepest slowing. SpO2 needs the oximeter from the premium kit.',
      wearable: 'SpO2 needs the oximeter from the premium kit.',
    },
    wearableLesson: 'Bluetooth does not carry through water, so a live display drops out once the strap goes under. The Polar H10 keeps recording to its onboard memory and sends the session to the phone afterward. Each saved session holds either heart rate once per second or R-R intervals in milliseconds, depending on how the app starts it. Choose R-R intervals to see the heart slow beat by beat.',
    safety: [
      'Two classmates supervise every hold, on land or in water. One stays within arm’s reach and watches the student. The other runs the clock and calls time.',
      'Take one normal breath in. Never hyperventilate first, because it hides the urge to breathe and can lead to a blackout.',
      'Hold only until you feel the need to breathe or any discomfort, then breathe. That is the default for every hold, however short it is. Nobody goes past 30 seconds, even if they feel fine.',
      'No contests, and no pushing on to match an earlier hold. Recover fully before the next one.',
      'In water, stand no deeper than chest height, with a lifeguard on duty as well as the two classmates. Stay at the surface, with no underwater swimming.',
      'Students with a history of fainting, seizures or heart rhythm problems take the alternative unless a clinician has cleared them.',
    ],
    sources: [
      { label: 'Lindholm P, Lundgren CEG. The physiology and pathophysiology of human breath-hold diving. J Appl Physiol. 2009;106(1):284–292.', url: 'https://doi.org/10.1152/japplphysiol.90991.2008' },
      { label: 'American Red Cross, USA Swimming and YMCA of the USA. Joint statement on hypoxic blackout. 2022.', url: 'https://www.redcross.org/content/dam/redcross/training-services/scientific-advisory-council/2022%20Hypoxic%20Blackout%20-%20Joint%20Statement%20-%20Red%20Cross%20Y%20USA%20Swimming%2010-31-2022.pdf' },
      { label: 'Polar. H10 exercise recording: heart rate or R-R data in device memory.', url: 'https://polarofficial.github.io/polar-ble-sdk/polar-sdk-android/com/polar/sdk/api/PolarH10OfflineExerciseApi.html' },
    ],
    optOut: 'Run the clock and log the dry and cool-water holds for a group, then analyze the class paired comparison.',
  },
  {
    id: 'karting',
    setting: 'Any karting track',
    title: 'G-forces: go-karting',
    question: 'How much of your racing heart rate is physical work, and how much is arousal?',
    why: 'Driving a kart is physical work. You turn the steering wheel, press the pedals, and brace against every corner. Competition raises heart rate too. In a small field study of three amateur drivers, heart rate averaged 141 beats per minute driving alone and 169 beats per minute racing. Students drive alone and then race on the same track. The physical work is similar but not identical, so the gap is a rough window onto arousal.',
    measure: ['Lateral g-force in the corners', 'Heart rate at rest, driving alone and racing', 'Effort rating (RPE) after each drive', 'Lap times'],
    sessions: {
      1: {
        note: 'One solo drive, then one race.',
        steps: [[10, 'Track briefing, resting heart rate and phone mounting'], [15, 'Drive alone'], [15, 'Race on the same track'], [20, 'Compare the two drives and discuss']],
      },
      2: {
        note: 'Half the groups race first. That way, the order of the drives can’t explain the gap.',
        steps: [[20, 'Track briefing, resting heart rate and phone mounting'], [40, 'Drive alone and race, with half the groups in each order'], [40, 'Line up heart rate with g-force and lap times, then compare solo and race'], [20, 'Discussion']],
      },
      3: null,
    },
    noThree: 'There is no 3-hour version. Two hours answers the question, and a third would only add laps.',
    buy: { basic: [], lab: [] },
    kit: {
      phone: ['phyphox acceleration log (without g), phone strapped flat in a chest pocket or mount; divide by 9.81 m/s² to get g', 'Camera pulse at rest and as soon as the kart stops', 'Lap times from the track display'],
      wearable: ['Polar H10 heart rate during the solo laps and the race', 'Heart rate variability before and after'],
      lab: ['ECG and acceleration streamed together from the Polar H10 to a compatible app'],
    },
    limits: {
      phone: 'Heart rate falls quickly once the kart stops, so a pulse taken in the pits reads lower than heart rate on the track.',
    },
    wearableLesson: 'Vibration and grip shake an optical sensor. Compare the watch with the Polar H10, corner by corner.',
    safety: ['Follow the track operator’s rules and briefing', 'Phones mounted securely or carried in a zipped pocket, never in the hand', 'Nobody drives who doesn’t want to'],
    sources: [
      { label: 'Matsumura K et al. The effect of competition on heart rate during kart driving: a field study. BMC Res Notes. 2011;4:342.', url: 'https://doi.org/10.1186/1756-0500-4-342' },
    ],
    optOut: 'Be the race engineer: sync and analyze another group’s g-force and heart-rate data, with their permission.',
  },
  {
    id: 'altitude',
    setting: 'Any place well above sea level, compared with a low baseline',
    calculator: 'altitude',
    title: 'Altitude: barometric pressure and oxygen',
    question: 'With 20.93% oxygen at every altitude, why does blood oxygen saturation fall?',
    why: 'Air at altitude is still 20.93% oxygen. There is just less of it. Lower barometric pressure spaces all gas molecules farther apart, which lowers the inspired partial pressure of oxygen (PIO2) driving oxygen from the lungs into the blood. Heart rate and breathing rise within minutes, long before slower blood adaptations begin. Students enter an elevation below to calculate barometric pressure and PIO2, then track the acute ventilatory and SpO2 response.',
    measure: ['Resting heart rate and breathing rate at low baseline and at altitude', 'Blood oxygen saturation (SpO2)', 'Heart rate for the same short stair climb at both heights'],
    before: 'Record the low baseline on an earlier day. It takes about 20 minutes.',
    sessions: {
      1: {
        note: 'Resting measurements at altitude, compared with the low baseline.',
        steps: [[5, 'Use the calculator to predict the change'], [25, 'Resting heart rate, breathing rate and SpO2'], [15, 'Compare with the low baseline'], [15, 'Discussion']],
      },
      2: {
        note: 'Adds a short stair climb and a comparison between devices.',
        steps: [[10, 'Use the calculator to predict the change'], [30, 'Resting heart rate, breathing rate and SpO2'], [25, 'The same short stair climb used at the low baseline'], [35, 'Compare both heights, and compare the watch with the fingertip oximeter'], [20, 'Discussion']],
      },
      3: {
        note: 'Adds a second elevation on the route, so students can test the shape of the curve and not only its direction.',
        steps: [[10, 'Use the calculator to predict the change at both heights'], [30, 'First height: resting heart rate, breathing rate and SpO2'], [25, 'The same short stair climb used at the low baseline'], [30, 'Second height: repeat the resting measurements'], [55, 'Plot SpO2 against PIO2 for all three heights, and compare devices'], [30, 'Discussion']],
      },
    },
    ownDevice: true,
    buy: { basic: ['oximeter'], lab: [] },
    kit: {
      phone: ['Fingertip pulse oximeter for SpO2, shared by the group', 'Count breaths for one minute with a timer', 'Camera pulse', 'Stair-climb timing with the stopwatch', 'phyphox air pressure on barometer-equipped phones, compared with the calculator'],
      wearable: ['Watch SpO2 readings, compared with the fingertip oximeter', 'Polar H10 heart rate during the stair climb', 'Polar H10 breathing rate at rest, checked against a one-minute count'],
      lab: ['Barometer or altimeter app checked against elevation'],
    },
    wearableLesson: 'Pulse oximeters can read high in people with darker skin. Compare devices, and talk about why that matters when a number drives a clinical decision.',
    safety: ['Plan a gentle ascent and watch for headache, nausea or dizziness', 'Anyone who feels unwell descends with a staff member', 'Check medical forms for heart and lung conditions'],
    sources: [
      { label: 'Sjoding MW et al. Racial bias in pulse oximetry measurement. N Engl J Med. 2020;383(25):2477–2478.', url: 'https://doi.org/10.1056/NEJMc2029240' },
      { label: 'Rogers B, Schaffarczyk M, Gronwald T. Estimation of respiratory frequency in women and men by Kubios HRV software using the Polar H10 or Movesense Medical ECG sensor during an exercise ramp. Sensors. 2022;22(19):7156.', url: 'https://doi.org/10.3390/s22197156' },
    ],
    optOut: 'Use published altitude data to predict the change in SpO2, then check the prediction against the group average.',
  },
  {
    id: 'archery',
    setting: 'Any archery range with a qualified instructor',
    title: 'Precision: archery',
    question: 'Can you release the arrow between heartbeats?',
    why: 'In a study of seven elite archers, heart rate slowed from about five seconds before release until a second after it. It ran higher before their lowest-scoring arrows. Champion rifle and pistol shooters fire between heartbeats, while beginners fire at any point in the beat. Students test whether they can learn it, and whether it changes their score.',
    measure: ['Beat-to-beat heart rate (R-R intervals) around each shot', 'The moment of release', 'Score for each arrow'],
    sessions: {
      1: {
        note: 'Compares score with heart rate, without timing single beats.',
        steps: [[15, 'Range briefing and resting heart rate'], [25, 'Two sets of arrows, recording heart rate and score'], [10, 'Compare score with heart rate'], [10, 'Discussion']],
      },
      2: {
        note: 'Adds beat-by-beat timing of each release.',
        steps: [[20, 'Range briefing, strap check and resting heart rate'], [35, 'Shoot with the Polar H10 and slow-motion video running'], [45, 'Match each release to its place in the heartbeat, then compare scores'], [20, 'Discussion']],
      },
      3: {
        note: 'Adds practice and a retest, to find out whether the skill can be learned.',
        steps: [[20, 'Range briefing, strap check and resting heart rate'], [35, 'First test: shoot with the Polar H10 and slow-motion video running'], [30, 'Match each release to its place in the heartbeat'], [20, 'Practice releasing between beats'], [30, 'Second test: the same number of arrows'], [30, 'Compare release timing and score before and after practice'], [15, 'Discussion']],
      },
    },
    buy: { basic: [], lab: [] },
    kit: {
      phone: ['Slow-motion video to time each release', 'Camera pulse before and after each set of arrows', 'Score sheet'],
      wearable: ['Polar H10 streaming R-R intervals to a phone', 'Audio or video timestamp lined up with the strap data'],
      lab: ['ECG streamed from the Polar H10, lined up with a clap or tap at the start of the video'],
    },
    limits: {
      phone: 'A phone can’t show whether an arrow left between heartbeats. Compare score with average heart rate instead.',
    },
    wearableLesson: 'Most watches average heart rate over seconds, so they can’t see a single beat. This is the lab where students find out why R-R data matters.',
    safety: ['Range rules and a qualified instructor', 'Nobody downrange while anyone is drawing'],
    sources: [
      { label: 'Gilgen-Ammann R, Schweizer T, Wyss T. RR interval signal quality of a heart rate monitor and an ECG Holter at rest and during exercise. Eur J Appl Physiol. 2019;119(7):1525–1532. Tests the Polar H10.', url: 'https://doi.org/10.1007/s00421-019-04142-5' },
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
  'Students who opt out can still join the activity without recording. The alternative task never depends on doing the physical activity.',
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
