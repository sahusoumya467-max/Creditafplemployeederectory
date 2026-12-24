import morningImg from '../assets/images/wish_morning_1798108368660.jpg';
import afternoonImg from '../assets/images/wish_afternoon_1798108370009.jpg';
import eveningImg from '../assets/images/wish_evening_1798108369188.jpg';
import nightImg from '../assets/images/wish_night_1798108370339.jpg';
import occasionImg from '../assets/images/wish_occasion_1798108368975.jpg';

export type TimePeriod = 'morning' | 'afternoon' | 'evening' | 'night';

export interface WishContent {
  period: TimePeriod;
  isOccasion: boolean;
  greeting: string;
  hindiSubtitle: string;
  wishText: string;
  shayari: string;
  occasionTitle?: string;
  imageSrc: string;
  formattedDate: string;
}

const PERIOD_IMAGES: Record<TimePeriod, string> = {
  morning: morningImg,
  afternoon: afternoonImg,
  evening: eveningImg,
  night: nightImg,
};

const OCCASION_IMAGE = occasionImg;

const PERIOD_WISHES: Record<
  TimePeriod,
  { greeting: string; hindiSubtitle: string; wishText: string; shayari: string }
> = {
  morning: {
    greeting: 'Good Morning',
    hindiSubtitle: 'सुप्रभात · एक नई ऊर्जा और सकारात्मक शुरुआत',
    wishText: 'Wishing you a bright, focused, and productive start to your day!',
    shayari:
      'Nayi subah hai, naya ujala hai, har kadam par kamyabi ka silsila naya hai.',
  },
  afternoon: {
    greeting: 'Good Afternoon',
    hindiSubtitle: 'शुभ दोपहर · निरंतर प्रयास और सफलता की कामना',
    wishText: 'Keep the momentum strong and have a smooth, successful afternoon!',
    shayari:
      'Dhoop chaahe jitni bhi tez ho, hauslon ke saaye mein manzilein aasan ho jaati hain.',
  },
  evening: {
    greeting: 'Good Evening',
    hindiSubtitle: 'शुभ संध्या · शांति और संतोष भरी शाम',
    wishText: 'Wishing you a calm, fulfilling evening as you wrap up the day!',
    shayari:
      'Shaam ki thandi hawaon sa sukoon mile aapko, har mehnat ka meetha phal mile aapko.',
  },
  night: {
    greeting: 'Good Night',
    hindiSubtitle: 'शुभ रात्रि · सुकून भरी नींद और सुनहरे कल की उम्मीद',
    wishText: 'Rest well tonight and recharge for another wonderful day tomorrow!',
    shayari:
      'Sitaron ki chhaon mein khwabon ko pankh milein, aane wali har subah nayi roshni le aaye.',
  },
};

interface OccasionEntry {
  title: string;
  hindiSubtitle: string;
  wishText: string;
  shayari: string;
}

const OCCASIONS: Record<string, OccasionEntry> = {
  '01-01': {
    title: 'Happy New Year',
    hindiSubtitle: 'नववर्ष की हार्दिक शुभकामनाएं',
    wishText: 'Wishing you and your family a joyful, prosperous, and healthy New Year!',
    shayari:
      'Naya saal laaye khushiyon ki bahaar, har sapna ho poora aur mile sabka pyaar.',
  },
  '01-14': {
    title: 'Happy Makar Sankranti & Pongal',
    hindiSubtitle: 'मकर संक्रांति व पोंगल की हार्दिक शुभकामनाएं',
    wishText: 'May this harvest festival bring warmth, abundance, and new heights!',
    shayari:
      'Gud aur til ki mithas ke saath, aapke jeevan mein bhi khushiyon ki patang ude aakash.',
  },
  '01-26': {
    title: 'Happy Republic Day',
    hindiSubtitle: 'गणतंत्र दिवस की हार्दिक शुभकामनाएं',
    wishText: 'Celebrating the spirit, unity, and pride of our nation!',
    shayari:
      'Tirange ki shaan aur desh ka maan, har dil mein rahe Bharat ka samman.',
  },
  '03-08': {
    title: "Happy International Women's Day",
    hindiSubtitle: 'अंतर्राष्ट्रीय महिला दिवस की हार्दिक शुभकामनाएं',
    wishText: 'Honoring strength, leadership, and inspiration across every team!',
    shayari:
      'Hausla, mamta aur hunar ki pehchan hain woh, har manzil ki roshan udaan hain woh.',
  },
  '05-01': {
    title: 'Happy Labour Day',
    hindiSubtitle: 'अंतर्राष्ट्रीय श्रमिक दिवस की शुभकामनाएं',
    wishText: 'Appreciating the dedication and hard work that drives every success!',
    shayari:
      'Mehnat se hi banti hai pehchan, har karmveer ko dil se salaam.',
  },
  '08-15': {
    title: 'Happy Independence Day',
    hindiSubtitle: 'स्वतंत्रता दिवस की हार्दिक शुभकामनाएं',
    wishText: 'Wishing everyone pride, freedom, and continued progress!',
    shayari:
      'Azaadi ka yeh jashn rahe sada abaad, hamara watan rahe hamesha khushhaal aur azaad.',
  },
  '09-05': {
    title: "Happy Teachers' Day",
    hindiSubtitle: 'शिक्षक दिवस की हार्दिक शुभकामनाएं',
    wishText: 'Grateful to every mentor who guides, inspires, and empowers!',
    shayari:
      'Jo raah dikhaye andheron mein, unhi guruon ke naam har kamyabi hoti hai.',
  },
  '10-02': {
    title: 'Gandhi Jayanti',
    hindiSubtitle: 'गांधी जयंती पर सादर नमन',
    wishText: 'Remembering the timeless values of truth, peace, and integrity!',
    shayari:
      'Sachai aur ahinsa ka path sikhaya jinhone, unke aadarshon se hi jag roshan hua hai.',
  },
  '11-14': {
    title: "Happy Children's Day",
    hindiSubtitle: 'बाल दिवस की हार्दिक शुभकामनाएं',
    wishText: 'Celebrating curiosity, joy, and bright smiles everywhere!',
    shayari:
      'Bachpan ki masoomiyat aur muskaan bani rahe, dil mein hamesha ek nayi umang jawan rahe.',
  },
  '12-24': {
    title: "Merry Christmas & Season's Greetings",
    hindiSubtitle: 'क्रिसमस व नववर्ष की हार्दिक शुभकामनाएं',
    wishText:
      'May the wonder of Christmas fill your heart with divine peace, warmth, cheerful laughter, and cherished memories with loved ones!',
    shayari:
      'Roshni se bhari yeh pyari shaam aayi hai, khushiyan, pyaar aur aman ka paigam laayi hai.',
  },
  '12-25': {
    title: 'Merry Christmas',
    hindiSubtitle: 'क्रिसमस की हार्दिक शुभकामनाएं',
    wishText:
      'May your Christmas shine with warmth, cheer, divine peace, and wonderful memories!',
    shayari:
      'Christmas ki roshni se roshan ho aapka jahan, har din mile khushiyan aur apno ka pyaar yahan.',
  },
  '12-31': {
    title: "New Year's Eve",
    hindiSubtitle: 'नववर्ष की पूर्व संध्या की शुभकामनाएं',
    wishText: 'Cheers to everything achieved this year and bright beginnings ahead!',
    shayari:
      'Beete saal ki yaadon ko muskura kar alvida kahein, aane wale kal ka dil se swagat karein.',
  },
  '2025-03-14': {
    title: 'Happy Holi',
    hindiSubtitle: 'होली की हार्दिक शुभकामनाएं',
    wishText: 'Wishing you a vibrant, joyful, and safe festival of colors!',
    shayari:
      'Rangon ki bauchar aur khushiyon ka tyohar, mubarak ho aapko yeh pyaar bhara Holi ka uphaar.',
  },
  '2026-03-04': {
    title: 'Happy Holi',
    hindiSubtitle: 'होली की हार्दिक शुभकामनाएं',
    wishText: 'Wishing you a vibrant, joyful, and safe festival of colors!',
    shayari:
      'Rangon ki bauchar aur khushiyon ka tyohar, mubarak ho aapko yeh pyaar bhara Holi ka uphaar.',
  },
  '2026-10-20': {
    title: 'Happy Dussehra',
    hindiSubtitle: 'विजयादशमी की हार्दिक शुभकामनाएं',
    wishText: 'May truth, courage, and goodness triumph in every endeavor!',
    shayari:
      'Sachai ki jeet ka yeh paavan tyohar, laaye aapke jeevan mein sukh aur samriddhi apaar.',
  },
  '2026-11-08': {
    title: 'Happy Diwali',
    hindiSubtitle: 'दीपावली की हार्दिक शुभकामनाएं',
    wishText: 'Wishing you a luminous Diwali filled with prosperity, peace, and happiness!',
    shayari:
      'Diyon ki roshni se jagmagaye har aangan, sukh, shanti aur samriddhi se bhar jaye har jeevan.',
  },
};

export function getTimePeriod(date: Date): TimePeriod {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function getCurrentWish(now: Date = new Date()): WishContent {
  const period = getTimePeriod(now);
  const base = PERIOD_WISHES[period];

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  const fullKey = `${year}-${month}-${day}`;
  const mdKey = `${month}-${day}`;
  const occasion = OCCASIONS[fullKey] || OCCASIONS[mdKey];

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  if (occasion) {
    return {
      period,
      isOccasion: true,
      greeting: occasion.title,
      hindiSubtitle: occasion.hindiSubtitle,
      occasionTitle: occasion.title,
      wishText: occasion.wishText,
      shayari: occasion.shayari,
      imageSrc: OCCASION_IMAGE,
      formattedDate,
    };
  }

  return {
    period,
    isOccasion: false,
    greeting: base.greeting,
    hindiSubtitle: base.hindiSubtitle,
    wishText: base.wishText,
    shayari: base.shayari,
    imageSrc: PERIOD_IMAGES[period],
    formattedDate,
  };
}
