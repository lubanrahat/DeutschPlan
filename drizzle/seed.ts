import "dotenv/config";

import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";

import { db, pool } from "@/db";
import {
  account,
  dailyGoals,
  flashcardDecks,
  grammarProgress,
  grammarTopics,
  learningLessons,
  learningLevels,
  learningModules,
  learningResources,
  studySessions,
  taskCategories,
  tasks,
  user,
  userLessonProgress,
  userSettings,
  userStreaks,
  vocabulary,
  vocabularyReviews,
} from "@/db/schema";

const DEMO_EMAIL = "demo@deutschplan.app";
const DEMO_PASSWORD = "DeutschPlan123!";

const categories = [
  {
    slug: "vocabulary",
    label: "Vocabulary",
    labelDe: "Wortschatz",
    color: "#38bdf8",
    icon: "book-open",
    category: "vocabulary" as const,
    orderIndex: 1,
  },
  {
    slug: "grammar",
    label: "Grammar",
    labelDe: "Grammatik",
    color: "#a78bfa",
    icon: "graduation-cap",
    category: "grammar" as const,
    orderIndex: 2,
  },
  {
    slug: "listening",
    label: "Listening",
    labelDe: "Hören",
    color: "#f472b6",
    icon: "headphones",
    category: "listening" as const,
    orderIndex: 3,
  },
  {
    slug: "reading",
    label: "Reading",
    labelDe: "Lesen",
    color: "#fbbf24",
    icon: "book-open",
    category: "reading" as const,
    orderIndex: 4,
  },
  {
    slug: "speaking",
    label: "Speaking",
    labelDe: "Sprechen",
    color: "#34d399",
    icon: "mic",
    category: "speaking" as const,
    orderIndex: 5,
  },
  {
    slug: "writing",
    label: "Writing",
    labelDe: "Schreiben",
    color: "#fb923c",
    icon: "pen-line",
    category: "writing" as const,
    orderIndex: 6,
  },
  {
    slug: "revision",
    label: "Revision",
    labelDe: "Wiederholung",
    color: "#818cf8",
    icon: "rotate-ccw",
    category: "revision" as const,
    orderIndex: 7,
  },
  {
    slug: "assessment",
    label: "Assessment",
    labelDe: "Prüfung",
    color: "#e879f9",
    icon: "badge-check",
    category: "assessment" as const,
    orderIndex: 8,
  },
];

const levels = [
  {
    code: "A1" as const,
    name: "Beginner",
    tagline: "Build your first German sentences",
    description:
      "Greet people, introduce yourself, shop, order food, and handle everyday situations with simple language.",
    orderIndex: 1,
    estimatedHours: 80,
  },
  {
    code: "A2" as const,
    name: "Elementary",
    tagline: "Connect ideas and handle daily life",
    description:
      "Talk about the past, make plans, describe people and places, and communicate in familiar routine situations.",
    orderIndex: 2,
    estimatedHours: 90,
  },
  {
    code: "B1" as const,
    name: "Intermediate",
    tagline: "Speak with growing independence",
    description:
      "Handle most travel and work situations, express opinions, tell stories, and understand clear standard German.",
    orderIndex: 3,
    estimatedHours: 120,
  },
  {
    code: "B2" as const,
    name: "Upper intermediate",
    tagline: "Discuss complex topics with confidence",
    description:
      "Understand demanding texts, argue a position, and communicate fluently on abstract and professional topics.",
    orderIndex: 4,
    estimatedHours: 150,
  },
  {
    code: "C1" as const,
    name: "Advanced",
    tagline: "Use German with precision and nuance",
    description:
      "Understand a wide range of demanding texts, express ideas fluently, and use language flexibly in social and professional life.",
    orderIndex: 5,
    estimatedHours: 180,
  },
];

const a1Modules = [
  {
    title: "First steps",
    titleDe: "Erste Schritte",
    description:
      "Greetings, the alphabet, numbers, and your first introductions.",
    icon: "sparkles",
    estimatedMinutes: 180,
    lessons: [
      {
        title: "Hallo! Greetings and farewells",
        titleDe: "Begrüßungen",
        summary: "Say hello and goodbye at different times of day.",
        type: "lesson" as const,
        estimatedMinutes: 20,
        objectives: [
          "Use formal and informal greetings",
          "Choose the right farewell for the time of day",
        ],
      },
      {
        title: "The German alphabet and sounds",
        titleDe: "Das Alphabet",
        summary:
          "Recognise the alphabet and practise the sounds ä, ö, ü and ß.",
        type: "lesson" as const,
        estimatedMinutes: 25,
        objectives: ["Spell your name", "Pronounce umlauts confidently"],
      },
      {
        title: "Numbers from 0 to 100",
        titleDe: "Die Zahlen",
        summary: "Count, share a phone number, and ask for prices.",
        type: "lesson" as const,
        estimatedMinutes: 20,
        objectives: ["Count to 100", "Understand prices"],
      },
      {
        title: "Introducing yourself",
        titleDe: "Sich vorstellen",
        summary: "Say your name, where you come from, and where you live.",
        type: "speaking" as const,
        estimatedMinutes: 25,
        objectives: ["Introduce yourself", "Ask someone's name"],
      },
      {
        title: "First conversation",
        titleDe: "Erstes Gespräch",
        summary:
          "Put greetings and introductions together in a short dialogue.",
        type: "revision" as const,
        estimatedMinutes: 25,
        objectives: [
          "Complete a first conversation",
          "Respond naturally to introductions",
        ],
      },
    ],
  },
  {
    title: "Everyday objects",
    titleDe: "Alltagsgegenstände",
    description: "Articles, plurals, colours, and the things around you.",
    icon: "package",
    estimatedMinutes: 210,
    lessons: [
      {
        title: "der, die, das: German articles",
        titleDe: "Die Artikel",
        summary:
          "Meet the three genders and learn how to learn nouns properly.",
        type: "grammar" as const,
        estimatedMinutes: 25,
        objectives: [
          "Name the three articles",
          "Store nouns with their article",
        ],
      },
      {
        title: "Plural forms",
        titleDe: "Der Plural",
        summary: "Recognise the most common plural endings.",
        type: "lesson" as const,
        estimatedMinutes: 25,
        objectives: [
          "Form common plurals",
          "Use plural nouns in short sentences",
        ],
      },
      {
        title: "Rooms and furniture",
        titleDe: "Zimmer und Möbel",
        summary: "Describe your home with basic nouns and prepositions.",
        type: "vocabulary" as const,
        estimatedMinutes: 20,
        objectives: ["Name rooms at home", "Say where an object is"],
      },
      {
        title: "Colours and sizes",
        titleDe: "Farben und Größen",
        summary: "Describe everyday objects with simple adjectives.",
        type: "lesson" as const,
        estimatedMinutes: 20,
        objectives: ["Name common colours", "Describe an object"],
      },
      {
        title: "Listening: In my flat",
        titleDe: "Hören: In meiner Wohnung",
        summary: "Understand a short description of a flat.",
        type: "listening" as const,
        estimatedMinutes: 20,
        objectives: ["Identify rooms", "Catch key nouns"],
      },
    ],
  },
  {
    title: "People and family",
    titleDe: "Menschen und Familie",
    description: "Talk about the people in your life using sein and haben.",
    icon: "users",
    estimatedMinutes: 210,
    lessons: [
      {
        title: "The verbs sein and haben",
        titleDe: "sein und haben",
        summary: "Master the two most useful verbs in German.",
        type: "grammar" as const,
        estimatedMinutes: 25,
        objectives: ["Conjugate sein", "Conjugate haben"],
      },
      {
        title: "Family members",
        titleDe: "Die Familie",
        summary: "Name relatives and talk about your family.",
        type: "vocabulary" as const,
        estimatedMinutes: 20,
        objectives: ["Name close family members", "Give simple family details"],
      },
      {
        title: "Possessive articles",
        titleDe: "Possessivartikel",
        summary: "Say my, your, his and her.",
        type: "grammar" as const,
        estimatedMinutes: 25,
        objectives: ["Use mein and dein", "Match possessives to gender"],
      },
      {
        title: "Reading: A family portrait",
        titleDe: "Lesen: Ein Familienfoto",
        summary: "Read a short portrait and answer questions.",
        type: "reading" as const,
        estimatedMinutes: 20,
        objectives: ["Find key information", "Infer family relationships"],
      },
      {
        title: "Speaking: This is my family",
        titleDe: "Sprechen: Das ist meine Familie",
        summary: "Present two or three people from your family.",
        type: "speaking" as const,
        estimatedMinutes: 25,
        objectives: [
          "Introduce family members",
          "Use possessives while speaking",
        ],
      },
    ],
  },
  {
    title: "Food and drink",
    titleDe: "Essen und Trinken",
    description: "Shop for groceries, order food, and use the accusative case.",
    icon: "utensils",
    estimatedMinutes: 240,
    lessons: [
      {
        title: "The accusative case",
        titleDe: "Der Akkusativ",
        summary: "Understand direct objects and der → den changes.",
        type: "grammar" as const,
        estimatedMinutes: 30,
        objectives: ["Identify the direct object", "Use den in sentences"],
      },
      {
        title: "Food vocabulary",
        titleDe: "Lebensmittel",
        summary: "Learn everyday food and drink words.",
        type: "vocabulary" as const,
        estimatedMinutes: 20,
        objectives: ["Name 20 foods", "Say what you like and dislike"],
      },
      {
        title: "At the supermarket",
        titleDe: "Im Supermarkt",
        summary: "Ask for quantities and understand prices.",
        type: "lesson" as const,
        estimatedMinutes: 20,
        objectives: ["Ask for an item", "Understand a price"],
      },
      {
        title: "Ordering in a café",
        titleDe: "Im Café bestellen",
        summary: "Order drinks and food politely.",
        type: "speaking" as const,
        estimatedMinutes: 25,
        objectives: ["Order with ich möchte", "Ask for the bill"],
      },
      {
        title: "Listening: Breakfast order",
        titleDe: "Hören: Frühstück",
        summary: "Listen to a café order and note the items.",
        type: "listening" as const,
        estimatedMinutes: 20,
        objectives: ["Identify ordered items", "Understand polite requests"],
      },
      {
        title: "Writing: My favourite meal",
        titleDe: "Schreiben: Mein Lieblingsessen",
        summary: "Write five sentences about a meal you enjoy.",
        type: "writing" as const,
        estimatedMinutes: 25,
        objectives: ["Write simple food sentences", "Use accusative objects"],
      },
    ],
  },
  {
    title: "City and transport",
    titleDe: "Stadt und Verkehr",
    description: "Find your way around town with dative prepositions.",
    icon: "map-pin",
    estimatedMinutes: 220,
    lessons: [
      {
        title: "Places in the city",
        titleDe: "Orte in der Stadt",
        summary: "Name common places and ask where they are.",
        type: "vocabulary" as const,
        estimatedMinutes: 20,
        objectives: ["Name city places", "Ask wo ist ...?"],
      },
      {
        title: "Dative prepositions with places",
        titleDe: "Präpositionen mit Dativ",
        summary: "Use in, an, auf and bei with the dative case.",
        type: "grammar" as const,
        estimatedMinutes: 30,
        objectives: ["Apply dative after in/an/auf", "Describe a location"],
      },
      {
        title: "Buying a ticket",
        titleDe: "Eine Fahrkarte kaufen",
        summary: "Ask for a ticket and understand departure information.",
        type: "lesson" as const,
        estimatedMinutes: 20,
        objectives: ["Buy a train ticket", "Ask about departure time"],
      },
      {
        title: "Asking for directions",
        titleDe: "Nach dem Weg fragen",
        summary: "Ask for and follow simple directions.",
        type: "speaking" as const,
        estimatedMinutes: 25,
        objectives: ["Ask for directions", "Understand left and right"],
      },
      {
        title: "Reading: A city map",
        titleDe: "Lesen: Ein Stadtplan",
        summary: "Use a short text to locate places on a map.",
        type: "reading" as const,
        estimatedMinutes: 20,
        objectives: ["Locate places", "Understand spatial language"],
      },
    ],
  },
  {
    title: "Daily routine",
    titleDe: "Tagesablauf",
    description: "Describe your day with separable verbs and time expressions.",
    icon: "sun",
    estimatedMinutes: 230,
    lessons: [
      {
        title: "Present tense verbs",
        titleDe: "Präsens",
        summary: "Conjugate regular verbs and talk about routines.",
        type: "grammar" as const,
        estimatedMinutes: 30,
        objectives: [
          "Conjugate regular verbs",
          "Build present-tense sentences",
        ],
      },
      {
        title: "Telling the time",
        titleDe: "Die Uhrzeit",
        summary: "Tell the time formally and informally.",
        type: "lesson" as const,
        estimatedMinutes: 25,
        objectives: ["Ask for the time", "Tell the time"],
      },
      {
        title: "Separable verbs",
        titleDe: "Trennbare Verben",
        summary: "Use aufstehen, einkaufen and anfangen correctly.",
        type: "grammar" as const,
        estimatedMinutes: 25,
        objectives: ["Recognise separable verbs", "Place the prefix correctly"],
      },
      {
        title: "A day in my life",
        titleDe: "Mein Tag",
        summary: "Build a connected description of your daily routine.",
        type: "writing" as const,
        estimatedMinutes: 25,
        objectives: ["Use time expressions", "Write a short routine"],
      },
      {
        title: "Revision and checkpoint",
        titleDe: "Wiederholung",
        summary: "Consolidate the A1 foundations with a mixed review.",
        type: "assessment" as const,
        estimatedMinutes: 30,
        objectives: ["Check A1 foundations", "Identify weak areas"],
      },
    ],
  },
];

const grammarSeed = [
  {
    slug: "german-articles",
    level: "A1",
    title: "German articles",
    titleDe: "Die deutschen Artikel",
    summary: "Every German noun has a gender: masculine, feminine, or neuter.",
    explanationDe:
      "Im Deutschen hat jedes Nomen ein grammatisches Geschlecht. Die bestimmten Artikel sind der (maskulin), die (feminin) und das (neutral). Lerne jedes Nomen immer zusammen mit seinem Artikel. Der Artikel hilft dir, das Geschlecht und den Fall zu erkennen.",
    explanationEn:
      "Every German noun has a grammatical gender. The definite articles are der (masculine), die (feminine), and das (neuter). Learn each noun together with its article, because the article changes with case and number. Gender is not always logical: das Mädchen (the girl) is neuter.",
    explanationBn:
      "জার্মান ভাষায় প্রতিটি বিশেষ্যের একটি ব্যাকরণগত লিঙ্গ আছে। নির্দিষ্ট আর্টিকেলগুলো হলো der (পুংলিঙ্গ), die (স্ত্রীলিঙ্গ) এবং das (ক্লীবলিঙ্গ)। প্রতিটি শব্দ তার আর্টিকেলসহ শিখুন।",
    examples: [
      {
        de: "Der Mann liest ein Buch.",
        en: "The man is reading a book.",
        note: "der = masculine noun",
      },
      {
        de: "Die Frau trinkt Kaffee.",
        en: "The woman is drinking coffee.",
        note: "die = feminine noun",
      },
      {
        de: "Das Kind spielt im Garten.",
        en: "The child is playing in the garden.",
        note: "das = neuter noun",
      },
    ],
    commonMistakes: [
      {
        wrong: "Das Mann ist groß.",
        right: "Der Mann ist groß.",
        why: "Mann is masculine.",
      },
      {
        wrong: "Die Buch ist neu.",
        right: "Das Buch ist neu.",
        why: "Buch is neuter.",
      },
    ],
    exercises: [
      {
        question: "___ Frau ist Lehrerin.",
        options: ["Der", "Die", "Das"],
        answer: 1,
        explanation: "Frau is feminine, so use die.",
      },
      {
        question: "___ Kind schläft.",
        options: ["Der", "Die", "Das"],
        answer: 2,
        explanation: "Kind is neuter, so use das.",
      },
      {
        question: "___ Tisch ist groß.",
        options: ["Der", "Die", "Das"],
        answer: 0,
        explanation: "Tisch is masculine, so use der.",
      },
    ],
  },
  {
    slug: "nominative-case",
    level: "A1",
    title: "The nominative case",
    titleDe: "Der Nominativ",
    summary: "The nominative marks the subject of a sentence.",
    explanationDe:
      "Der Nominativ ist der Kasus des Subjekts. Er antwortet auf die Frage „Wer oder was?“ Die Artikel im Nominativ sind der, die, das für Singular und die für alle Geschlechter im Plural.",
    explanationEn:
      "The nominative is the case of the subject. It answers the question “who or what is doing the action?” Articles in the nominative are der, die, das in the singular and die for all genders in the plural.",
    explanationBn:
      "Nominative হলো কর্তা কারক। বাক্যের কর্তা কোন ব্যক্তি বা বস্তু তা নির্ধারণ করে। একবচনে der, die, das এবং বহুবচনে die ব্যবহৃত হয়।",
    examples: [
      {
        de: "Der Hund bellt.",
        en: "The dog is barking.",
        note: "Der Hund is the subject.",
      },
      {
        de: "Die Kinder spielen.",
        en: "The children are playing.",
        note: "Plural die",
      },
    ],
    commonMistakes: [
      {
        wrong: "Den Hund bellt.",
        right: "Der Hund bellt.",
        why: "The subject takes the nominative, not accusative.",
      },
    ],
    exercises: [
      {
        question: "___ Lehrer erklärt die Regel.",
        options: ["Der", "Den", "Dem"],
        answer: 0,
        explanation: "Lehrer is the subject, so nominative der.",
      },
      {
        question: "___ Blumen sind schön.",
        options: ["Der", "Die", "Das"],
        answer: 1,
        explanation: "Plural nominative uses die.",
      },
    ],
  },
  {
    slug: "accusative-case",
    level: "A1",
    title: "The accusative case",
    titleDe: "Der Akkusativ",
    summary: "Use the accusative for the direct object of a sentence.",
    explanationDe:
      "Der Akkusativ ist der Kasus des direkten Objekts. Er antwortet auf „Wen oder was?“ Nur der maskuline Artikel ändert sich: der wird den. Die Formen die, das und die (Plural) bleiben gleich.",
    explanationEn:
      "The accusative marks the direct object and answers “whom or what?” Only the masculine article changes: der becomes den. Feminine die, neuter das, and plural die stay the same.",
    explanationBn:
      "Accusative সরাসরি কর্ম নির্দেশ করে। শুধু পুংলিঙ্গে der পরিবর্তিত হয়ে den হয়; die, das এবং বহুবচন die অপরিবর্তিত থাকে।",
    examples: [
      {
        de: "Ich sehe den Mann.",
        en: "I see the man.",
        note: "den = masculine accusative",
      },
      {
        de: "Wir kaufen die Äpfel.",
        en: "We are buying the apples.",
        note: "plural unchanged",
      },
    ],
    commonMistakes: [
      {
        wrong: "Ich sehe der Mann.",
        right: "Ich sehe den Mann.",
        why: "Mann is the direct object.",
      },
    ],
    exercises: [
      {
        question: "Ich trinke ___ Kaffee.",
        options: ["der", "den", "dem"],
        answer: 1,
        explanation: "Kaffee is masculine and the direct object.",
      },
      {
        question: "Sie liest ___ Buch.",
        options: ["das", "den", "dem"],
        answer: 0,
        explanation: "Buch is neuter and does not change.",
      },
    ],
  },
  {
    slug: "dative-case",
    level: "A2",
    title: "The dative case",
    titleDe: "Der Dativ",
    summary:
      "Use the dative for indirect objects and after certain prepositions.",
    explanationDe:
      "Der Dativ ist der Kasus des indirekten Objekts. Er antwortet auf „Wem?“ Die Artikel sind dem (maskulin/neutral) und der (feminin). Im Plural bekommt das Nomen ein -n, wenn es nicht schon auf -n endet. Viele Präpositionen verlangen den Dativ, zum Beispiel mit, nach, bei, seit, von, zu, aus.",
    explanationEn:
      "The dative marks the indirect object and answers “to whom?” Articles are dem for masculine and neuter, der for feminine, and den + noun -n in the plural. Prepositions such as mit, nach, bei, seit, von, zu and aus always take the dative.",
    explanationBn:
      "Dative পরোক্ষ কর্ম বোঝায়। পুংলিঙ্গ ও ক্লীবলিঙ্গে dem, স্ত্রীলিঙ্গে der এবং বহুবচনে den + শব্দের শেষে -n যোগ হয়। mit, nach, bei, seit, von, zu, aus এর পরে Dative হয়।",
    examples: [
      {
        de: "Ich gebe dem Kind ein Buch.",
        en: "I give the child a book.",
        note: "dem Kind = indirect object",
      },
      {
        de: "Wir fahren mit der Bahn.",
        en: "We travel by train.",
        note: "mit + dative",
      },
    ],
    commonMistakes: [
      {
        wrong: "Ich helfe der Mann.",
        right: "Ich helfe dem Mann.",
        why: "helfen takes the dative.",
      },
    ],
    exercises: [
      {
        question: "Ich spreche mit ___ Lehrerin.",
        options: ["die", "der", "den"],
        answer: 1,
        explanation: "mit takes the dative; Lehrerin is feminine.",
      },
      {
        question: "Er hilft ___ Kind.",
        options: ["das", "dem", "den"],
        answer: 1,
        explanation: "Kind is neuter dative: dem.",
      },
    ],
  },
  {
    slug: "genitive-case",
    level: "B1",
    title: "The genitive case",
    titleDe: "Der Genitiv",
    summary: "Express possession and belonging with the genitive.",
    explanationDe:
      "Der Genitiv zeigt Besitz oder Zugehörigkeit. Die Artikel sind des (maskulin/neutral) und der (feminin). Maskuline und neutrale Nomen bekommen oft -s oder -es: das Auto des Mannes.",
    explanationEn:
      "The genitive expresses possession or belonging. Articles are des for masculine/neuter and der for feminine. Masculine and neuter nouns often add -s or -es: das Auto des Mannes.",
    explanationBn:
      "Genitive মালিকানা বা সম্পর্ক বোঝায়। পুং/ক্লীবলিঙ্গে des এবং স্ত্রীলিঙ্গে der ব্যবহৃত হয়। পুং/ক্লীবলিঙ্গ শব্দে প্রায়ই -s বা -es যোগ হয়।",
    examples: [
      { de: "Das ist das Auto des Mannes.", en: "That is the man's car." },
      {
        de: "Die Farbe der Blume ist rot.",
        en: "The colour of the flower is red.",
      },
    ],
    commonMistakes: [
      {
        wrong: "Das Auto von der Mann.",
        right: "Das Auto des Mannes.",
        why: "Written German prefers the genitive, and Mann takes -es.",
      },
    ],
    exercises: [
      {
        question: "Das ist das Zimmer ___ Kindes.",
        options: ["des", "dem", "der"],
        answer: 0,
        explanation: "Kind is neuter genitive: des Kindes.",
      },
      {
        question: "Die Tasche ___ Frau ist neu.",
        options: ["des", "der", "den"],
        answer: 1,
        explanation: "Frau is feminine genitive: der.",
      },
    ],
  },
  {
    slug: "present-tense-verbs",
    level: "A1",
    title: "Present tense verbs",
    titleDe: "Verben im Präsens",
    summary: "Conjugate regular German verbs for everyday actions.",
    explanationDe:
      "Regelmäßige Verben bekommen im Präsens Endungen: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en. Der Verbstamm bleibt gleich: lernen → ich lerne, du lernst, er lernt.",
    explanationEn:
      "Regular verbs take the endings -e, -st, -t, -en, -t, -en in the present tense. The stem stays the same: lernen → ich lerne, du lernst, er lernt.",
    explanationBn:
      "নিয়মিত ক্রিয়ার বর্তমান কালের বিভক্তি: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en।",
    examples: [
      { de: "Ich lerne jeden Tag Deutsch.", en: "I study German every day." },
      { de: "Wir wohnen in Berlin.", en: "We live in Berlin." },
    ],
    commonMistakes: [
      {
        wrong: "Du lernen Deutsch.",
        right: "Du lernst Deutsch.",
        why: "du takes the ending -st.",
      },
    ],
    exercises: [
      {
        question: "Du ___ gut Deutsch.",
        options: ["spreche", "sprichst", "spricht"],
        answer: 1,
        explanation: "du + sprechen → sprichst.",
      },
      {
        question: "Wir ___ in Hamburg.",
        options: ["wohne", "wohnt", "wohnen"],
        answer: 2,
        explanation: "wir takes -en.",
      },
    ],
  },
  {
    slug: "sein-haben",
    level: "A1",
    title: "sein and haben",
    titleDe: "sein und haben",
    summary: "Two irregular verbs you will use in almost every conversation.",
    explanationDe:
      "sein (to be) und haben (to have) sind unregelmäßig. Ich bin, du bist, er ist, wir sind, ihr seid, sie sind. Ich habe, du hast, er hat, wir haben, ihr habt, sie haben.",
    explanationEn:
      "sein (to be) and haben (to have) are irregular and extremely common: ich bin, du bist, er ist, wir sind, ihr seid, sie sind; ich habe, du hast, er hat, wir haben, ihr habt, sie haben.",
    explanationBn:
      "sein (হওয়া) এবং haben (থাকা/আছে) অনিয়মিত কিন্তু খুব গুরুত্বপূর্ণ ক্রিয়া। এদের রূপ মুখস্থ রাখা দরকার।",
    examples: [
      { de: "Ich bin Studentin.", en: "I am a student." },
      { de: "Er hat einen Bruder.", en: "He has a brother." },
    ],
    commonMistakes: [
      {
        wrong: "Ich bin 25 Jahre.",
        right: "Ich bin 25 Jahre alt.",
        why: "German uses alt when giving age.",
      },
    ],
    exercises: [
      {
        question: "Ich ___ müde.",
        options: ["bin", "bist", "ist"],
        answer: 0,
        explanation: "ich bin.",
      },
      {
        question: "Sie ___ zwei Kinder.",
        options: ["habe", "hast", "hat"],
        answer: 2,
        explanation: "sie (she) hat.",
      },
    ],
  },
  {
    slug: "modal-verbs",
    level: "A2",
    title: "Modal verbs",
    titleDe: "Modalverben",
    summary: "Express ability, permission, obligation, and desire.",
    explanationDe:
      "Modalverben stehen an Position 2 und schicken das Hauptverb ans Satzende: Ich kann heute nicht kommen. Die wichtigsten sind können, müssen, dürfen, sollen, wollen und mögen. Im Singular ändern sie den Vokal.",
    explanationEn:
      "Modal verbs sit in position 2 and send the main verb to the end: Ich kann heute nicht kommen. The main modals are können, müssen, dürfen, sollen, wollen and mögen. Their singular forms often change the vowel.",
    explanationBn:
      "Modal verb দ্বিতীয় অবস্থানে থাকে এবং মূল verb বাক্যের শেষে চলে যায়। যেমন: Ich kann heute nicht kommen। প্রধান modal verbs: können, müssen, dürfen, sollen, wollen, mögen।",
    examples: [
      { de: "Ich kann gut schwimmen.", en: "I can swim well." },
      { de: "Wir müssen heute lernen.", en: "We have to study today." },
    ],
    commonMistakes: [
      {
        wrong: "Ich kann schwimmen gut.",
        right: "Ich kann gut schwimmen.",
        why: "The main verb goes to the end.",
      },
    ],
    exercises: [
      {
        question: "Du ___ heute früh aufstehen.",
        options: ["musst", "muss", "müssen"],
        answer: 0,
        explanation: "du musst.",
      },
      {
        question: "___ ich hier rauchen?",
        options: ["Darf", "Dürfe", "Dürfen"],
        answer: 0,
        explanation: "ich darf.",
      },
    ],
  },
  {
    slug: "separable-verbs",
    level: "A2",
    title: "Separable verbs",
    titleDe: "Trennbare Verben",
    summary: "Split verbs like aufstehen and einkaufen in main clauses.",
    explanationDe:
      "Trennbare Verben haben eine Vorsilbe, die im Hauptsatz nach hinten wandert: aufstehen → Ich stehe um sieben Uhr auf. Bei Modalverben bleibt das Verb zusammen: Ich muss früh aufstehen.",
    explanationEn:
      "Separable verbs have a prefix that moves to the end in a main clause: aufstehen → Ich stehe um sieben Uhr auf. With a modal verb, the infinitive stays together: Ich muss früh aufstehen.",
    explanationBn:
      "Trennbare verb-এর prefix মূল বাক্যে শেষে চলে যায়: aufstehen → Ich stehe um sieben Uhr auf। কিন্তু modal verb থাকলে infinitive একসাথে থাকে।",
    examples: [
      { de: "Ich stehe um sieben Uhr auf.", en: "I get up at seven." },
      {
        de: "Wir kaufen im Supermarkt ein.",
        en: "We shop at the supermarket.",
      },
    ],
    commonMistakes: [
      {
        wrong: "Ich aufstehe um sieben Uhr.",
        right: "Ich stehe um sieben Uhr auf.",
        why: "The prefix auf separates to the end.",
      },
    ],
    exercises: [
      {
        question: "Ich ___ jeden Tag um sechs Uhr ___.",
        options: ["stehe / auf", "aufstehe / —", "stehe / an"],
        answer: 0,
        explanation: "aufstehen separates into stehe ... auf.",
      },
      {
        question: "Er ___ heute nicht ___.",
        options: ["kommt / an", "ankommt / —", "kommt / auf"],
        answer: 0,
        explanation: "ankommen → kommt ... an.",
      },
    ],
  },
  {
    slug: "perfect-tense",
    level: "A2",
    title: "The perfect tense",
    titleDe: "Das Perfekt",
    summary: "Talk about the past with haben or sein plus the past participle.",
    explanationDe:
      "Das Perfekt bildet man mit haben oder sein und dem Partizip II: Ich habe gelernt. Verben der Bewegung und Zustandsänderung nehmen sein: Ich bin gefahren. Regelmäßige Partizipien beginnen mit ge- und enden auf -t; unregelmäßige enden oft auf -en.",
    explanationEn:
      "The perfect tense uses haben or sein plus the past participle: Ich habe gelernt. Verbs of movement or change of state use sein: Ich bin gefahren. Regular participles take ge- ... -t; irregular participles often end in -en.",
    explanationBn:
      "Perfekt গঠিত হয় haben/sein + past participle দিয়ে। চলাচল বা অবস্থা পরিবর্তনের verb-এ sein ব্যবহৃত হয়। নিয়মিত participle: ge-...-t; অনিয়মিত: প্রায়ই -en।",
    examples: [
      {
        de: "Ich habe gestern Deutsch gelernt.",
        en: "I studied German yesterday.",
      },
      { de: "Sie ist nach Berlin gefahren.", en: "She went to Berlin." },
    ],
    commonMistakes: [
      {
        wrong: "Ich bin Deutsch gelernt.",
        right: "Ich habe Deutsch gelernt.",
        why: "lernen takes haben.",
      },
    ],
    exercises: [
      {
        question: "Wir ___ gestern ins Kino gegangen.",
        options: ["haben", "sind", "waren"],
        answer: 1,
        explanation: "gehen is a movement verb, so sein.",
      },
      {
        question: "Ich ___ das Buch gelesen.",
        options: ["habe", "bin", "hat"],
        answer: 0,
        explanation: "lesen takes haben.",
      },
    ],
  },
  {
    slug: "praeteritum",
    level: "B1",
    title: "The simple past",
    titleDe: "Das Präteritum",
    summary: "Use the written past, especially for narratives and modal verbs.",
    explanationDe:
      "Das Präteritum wird vor allem in Erzählungen und schriftlicher Sprache verwendet. Regelmäßige Verben: lernen → lernte. Unregelmäßige Verben ändern den Stamm: gehen → ging, sehen → sah. Im gesprochenen Deutsch ist oft das Perfekt üblicher.",
    explanationEn:
      "The simple past is common in narratives and written German. Regular verbs: lernen → lernte. Irregular verbs change the stem: gehen → ging, sehen → sah. In spoken German the perfect tense is often preferred.",
    explanationBn:
      "Präteritum মূলত লিখিত গল্প বা প্রতিবেদনে ব্যবহৃত হয়। নিয়মিত: lernen → lernte; অনিয়মিত: gehen → ging। কথ্য জার্মানিতে সাধারণত Perfekt বেশি ব্যবহৃত হয়।",
    examples: [
      {
        de: "Früher wohnte sie in München.",
        en: "She used to live in Munich.",
      },
      {
        de: "Er ging jeden Morgen zur Schule.",
        en: "He went to school every morning.",
      },
    ],
    commonMistakes: [
      {
        wrong: "Er gehte zur Schule.",
        right: "Er ging zur Schule.",
        why: "gehen is irregular in the past.",
      },
    ],
    exercises: [
      {
        question: "Sie ___ früher in Wien.",
        options: ["wohnte", "wohnen", "wohnt"],
        answer: 0,
        explanation: "wohnen → wohnte.",
      },
      {
        question: "Wir ___ gestern viel.",
        options: ["sehten", "sahen", "sehen"],
        answer: 1,
        explanation: "sehen → sah, plural sahen.",
      },
    ],
  },
  {
    slug: "subordinate-clauses",
    level: "B1",
    title: "Subordinate clauses",
    titleDe: "Nebensätze",
    summary: "Send the conjugated verb to the end after weil, dass, and wenn.",
    explanationDe:
      "In Nebensätzen mit weil, dass, wenn, obwohl oder damit steht das konjugierte Verb am Ende: Ich lerne Deutsch, weil ich in Berlin arbeiten möchte. Der Nebensatz kann vor oder nach dem Hauptsatz stehen.",
    explanationEn:
      "In subordinate clauses introduced by weil, dass, wenn, obwohl or damit, the conjugated verb goes to the end: Ich lerne Deutsch, weil ich in Berlin arbeiten möchte. The clause can come before or after the main clause.",
    explanationBn:
      "weil, dass, wenn, obwohl, damit ইত্যাদি দিয়ে শুরু হওয়া subordinate clause-এ মূল verb শেষে বসে: Ich lerne Deutsch, weil ich in Berlin arbeiten möchte।",
    examples: [
      {
        de: "Ich bleibe zu Hause, weil es regnet.",
        en: "I am staying home because it is raining.",
      },
      {
        de: "Sie sagt, dass sie morgen kommt.",
        en: "She says that she is coming tomorrow.",
      },
    ],
    commonMistakes: [
      {
        wrong: "Ich bleibe zu Hause, weil es regnet stark.",
        right: "Ich bleibe zu Hause, weil es stark regnet.",
        why: "The verb must be final in the subordinate clause.",
      },
    ],
    exercises: [
      {
        question: "Ich lerne Deutsch, weil ich in Deutschland ___.",
        options: ["arbeite", "arbeiten", "arbeitet"],
        answer: 0,
        explanation: "First person singular at the end: arbeite.",
      },
      {
        question: "Er sagt, dass er keine Zeit ___.",
        options: ["hat", "haben", "habe"],
        answer: 0,
        explanation: "er hat.",
      },
    ],
  },
  {
    slug: "konjunktiv-ii",
    level: "B2",
    title: "Konjunktiv II",
    titleDe: "Der Konjunktiv II",
    summary: "Express wishes, hypothetical situations, and polite requests.",
    explanationDe:
      "Der Konjunktiv II drückt irreale Bedingungen, Wünsche und Höflichkeit aus. Wichtige Formen: wäre, hätte, würde, könnte, müsste. Beispiel: Wenn ich Zeit hätte, würde ich mehr lesen.",
    explanationEn:
      "Konjunktiv II expresses unreal conditions, wishes and politeness. Key forms: wäre, hätte, würde, könnte, müsste. Example: Wenn ich Zeit hätte, würde ich mehr lesen.",
    explanationBn:
      "Konjunktiv II অবাস্তব অবস্থা, ইচ্ছা এবং ভদ্র অনুরোধ বোঝায়। গুরুত্বপূর্ণ রূপ: wäre, hätte, würde, könnte, müsste।",
    examples: [
      {
        de: "Wenn ich reich wäre, würde ich reisen.",
        en: "If I were rich, I would travel.",
      },
      { de: "Könnten Sie mir bitte helfen?", en: "Could you please help me?" },
    ],
    commonMistakes: [
      {
        wrong: "Wenn ich Zeit habe, würde ich lesen.",
        right: "Wenn ich Zeit hätte, würde ich lesen.",
        why: "Unreal conditions need Konjunktiv II in both parts.",
      },
    ],
    exercises: [
      {
        question: "Wenn ich du ___, würde ich mitkommen.",
        options: ["wäre", "bin", "war"],
        answer: 0,
        explanation: "Unreal condition with wäre.",
      },
      {
        question: "___ Sie bitte das Fenster öffnen?",
        options: ["Könnten", "Können", "Konnten"],
        answer: 0,
        explanation: "Polite request uses könnten.",
      },
    ],
  },
  {
    slug: "passive-voice",
    level: "B2",
    title: "The passive voice",
    titleDe: "Das Passiv",
    summary: "Focus on the action rather than the person doing it.",
    explanationDe:
      "Das Passiv wird mit werden + Partizip II gebildet: Das Haus wird gebaut. Der Handelnde kann mit von + Dativ genannt werden. Im Perfekt: Das Haus ist gebaut worden.",
    explanationEn:
      "The passive is formed with werden + past participle: Das Haus wird gebaut. The agent can be added with von + dative. In the perfect: Das Haus ist gebaut worden.",
    explanationBn:
      "Passive গঠিত হয় werden + past participle দিয়ে: Das Haus wird gebaut। কর্তা বোঝাতে von + Dative ব্যবহৃত হয়। Perfekt-এ: Das Haus ist gebaut worden।",
    examples: [
      {
        de: "Die Aufgabe wird morgen erledigt.",
        en: "The task will be completed tomorrow.",
      },
      {
        de: "Das Buch wurde von ihr geschrieben.",
        en: "The book was written by her.",
      },
    ],
    commonMistakes: [
      {
        wrong: "Das Haus ist bauen.",
        right: "Das Haus wird gebaut.",
        why: "Passive needs werden and the past participle.",
      },
    ],
    exercises: [
      {
        question: "Die Briefe ___ jeden Morgen gebracht.",
        options: ["werden", "wird", "wurde"],
        answer: 0,
        explanation: "Plural subject Briefe → werden.",
      },
      {
        question: "Das Lied ___ von ihm gesungen.",
        options: ["wurde", "wurden", "wird"],
        answer: 0,
        explanation: "Singular past passive: wurde.",
      },
    ],
  },
  {
    slug: "adjective-endings",
    level: "B1",
    title: "Adjective endings",
    titleDe: "Adjektivendungen",
    summary: "Match adjectives to case, gender, and article type.",
    explanationDe:
      "Adjektive vor einem Nomen bekommen eine Endung. Nach der/die/das zeigen sie oft -e oder -en: der große Mann, den großen Mann. Nach ein/eine übernimmt das Adjektiv teilweise die Artikelinformation: ein großer Mann.",
    explanationEn:
      "Adjectives before a noun take an ending. After der/die/das they often show -e or -en: der große Mann, den großen Mann. After ein/eine the adjective can carry the article information: ein großer Mann.",
    explanationBn:
      "বিশেষ্যের আগে থাকা adjective-এ বিভক্তি যোগ হয়। der/die/das-এর পরে প্রায়ই -e বা -en; ein/eine-এর পরে adjective আর্টিকেলের তথ্য বহন করে।",
    examples: [
      {
        de: "Der kleine Junge spielt draußen.",
        en: "The little boy is playing outside.",
      },
      { de: "Ich sehe den kleinen Jungen.", en: "I see the little boy." },
    ],
    commonMistakes: [
      {
        wrong: "Ich sehe der kleine Junge.",
        right: "Ich sehe den kleinen Jungen.",
        why: "Accusative masculine requires den and -en.",
      },
    ],
    exercises: [
      {
        question: "Das ist ein ___ Buch.",
        options: ["neues", "neue", "neuen"],
        answer: 0,
        explanation: "Neuter nominative after ein: -es.",
      },
      {
        question: "Ich trinke den ___ Kaffee.",
        options: ["heiße", "heißen", "heißer"],
        answer: 1,
        explanation: "Accusative masculine weak ending: -en.",
      },
    ],
  },
  {
    slug: "relative-clauses",
    level: "B2",
    title: "Relative clauses",
    titleDe: "Relativsätze",
    summary:
      "Add information about a noun with der, die, das as a relative pronoun.",
    explanationEn:
      "Relative clauses describe a noun and are introduced by a relative pronoun. The pronoun takes its gender and number from the noun, but its case from its role in the relative clause. Example: Der Mann, den ich kenne, ist Lehrer.",
    explanationDe:
      "Relativsätze beschreiben ein Nomen. Das Relativpronomen richtet sich in Genus und Numerus nach dem Bezugswort, aber im Kasus nach seiner Funktion im Relativsatz: Der Mann, den ich kenne, ist Lehrer.",
    explanationBn:
      "Relative clause কোনো noun-কে বর্ণনা করে। Relative pronoun-এর gender ও number মূল noun থেকে, আর case তার নিজের ভূমিকা থেকে নির্ধারিত হয়।",
    examples: [
      {
        de: "Die Frau, die dort steht, ist meine Lehrerin.",
        en: "The woman who is standing there is my teacher.",
      },
      {
        de: "Das Buch, das ich lese, ist spannend.",
        en: "The book that I am reading is exciting.",
      },
    ],
    commonMistakes: [
      {
        wrong: "Der Mann, der ich sehe, ist nett.",
        right: "Der Mann, den ich sehe, ist nett.",
        why: "The relative pronoun is the direct object, so accusative den.",
      },
    ],
    exercises: [
      {
        question: "Das ist der Film, ___ ich gestern gesehen habe.",
        options: ["den", "der", "dem"],
        answer: 0,
        explanation: "The film is the direct object: den.",
      },
      {
        question: "Die Frau, ___ hier arbeitet, ist Ärztin.",
        options: ["die", "den", "der"],
        answer: 0,
        explanation: "Feminine subject: die.",
      },
    ],
  },
];

const vocabularySeed = [
  {
    german: "Hallo",
    english: "Hello",
    bengali: "হ্যালো",
    wordType: "phrase" as const,
    level: "A1" as const,
    topic: "Greetings",
    pronunciation: "HAH-loh",
  },
  {
    german: "Guten Morgen",
    english: "Good morning",
    bengali: "শুভ সকাল",
    wordType: "phrase" as const,
    level: "A1" as const,
    topic: "Greetings",
    pronunciation: "GOO-ten MOR-gen",
  },
  {
    german: "Tschüss",
    english: "Bye",
    bengali: "বিদায়",
    wordType: "phrase" as const,
    level: "A1" as const,
    topic: "Greetings",
    pronunciation: "CHUESS",
  },
  {
    german: "bitte",
    english: "Please / you're welcome",
    bengali: "দয়া করে",
    wordType: "adverb" as const,
    level: "A1" as const,
    topic: "Greetings",
    pronunciation: "BIT-tuh",
  },
  {
    german: "danke",
    english: "Thank you",
    bengali: "ধন্যবাদ",
    wordType: "phrase" as const,
    level: "A1" as const,
    topic: "Greetings",
    pronunciation: "DAN-kuh",
  },
  {
    german: "der Mann",
    english: "the man",
    bengali: "পুরুষ",
    article: "der" as const,
    plural: "die Männer",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "People",
    pronunciation: "dair mahn",
  },
  {
    german: "die Frau",
    english: "the woman",
    bengali: "মহিলা",
    article: "die" as const,
    plural: "die Frauen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "People",
    pronunciation: "dee frow",
  },
  {
    german: "das Kind",
    english: "the child",
    bengali: "শিশু",
    article: "das" as const,
    plural: "die Kinder",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "People",
    pronunciation: "dahs kint",
  },
  {
    german: "die Familie",
    english: "the family",
    bengali: "পরিবার",
    article: "die" as const,
    plural: "die Familien",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Family",
    pronunciation: "dee fah-MEE-lee-uh",
  },
  {
    german: "der Bruder",
    english: "the brother",
    bengali: "ভাই",
    article: "der" as const,
    plural: "die Brüder",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Family",
    pronunciation: "dair BROO-der",
  },
  {
    german: "die Schwester",
    english: "the sister",
    bengali: "বোন",
    article: "die" as const,
    plural: "die Schwestern",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Family",
    pronunciation: "dee SHVES-ter",
  },
  {
    german: "das Haus",
    english: "the house",
    bengali: "বাড়ি",
    article: "das" as const,
    plural: "die Häuser",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Home",
    pronunciation: "dahs howss",
  },
  {
    german: "die Wohnung",
    english: "the flat / apartment",
    bengali: "অ্যাপার্টমেন্ট",
    article: "die" as const,
    plural: "die Wohnungen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Home",
    pronunciation: "dee VOH-noong",
  },
  {
    german: "das Zimmer",
    english: "the room",
    bengali: "ঘর",
    article: "das" as const,
    plural: "die Zimmer",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Home",
    pronunciation: "dahs TSIM-mer",
  },
  {
    german: "der Tisch",
    english: "the table",
    bengali: "টেবিল",
    article: "der" as const,
    plural: "die Tische",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Home",
    pronunciation: "dair tish",
  },
  {
    german: "der Stuhl",
    english: "the chair",
    bengali: "চেয়ার",
    article: "der" as const,
    plural: "die Stühle",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Home",
    pronunciation: "dair shtool",
  },
  {
    german: "das Fenster",
    english: "the window",
    bengali: "জানালা",
    article: "das" as const,
    plural: "die Fenster",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Home",
    pronunciation: "dahs FEN-ster",
  },
  {
    german: "die Tür",
    english: "the door",
    bengali: "দরজা",
    article: "die" as const,
    plural: "die Türen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Home",
    pronunciation: "dee tuer",
  },
  {
    german: "das Buch",
    english: "the book",
    bengali: "বই",
    article: "das" as const,
    plural: "die Bücher",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Study",
    pronunciation: "dahs bookh",
  },
  {
    german: "der Stift",
    english: "the pen",
    bengali: "কলম",
    article: "der" as const,
    plural: "die Stifte",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Study",
    pronunciation: "dair shtift",
  },
  {
    german: "die Tasche",
    english: "the bag",
    bengali: "ব্যাগ",
    article: "die" as const,
    plural: "die Taschen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Everyday life",
    pronunciation: "dee TAH-shuh",
  },
  {
    german: "das Wasser",
    english: "the water",
    bengali: "পানি",
    article: "das" as const,
    plural: "die Wasser",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dahs VAH-ser",
  },
  {
    german: "das Brot",
    english: "the bread",
    bengali: "রুটি",
    article: "das" as const,
    plural: "die Brote",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dahs broht",
  },
  {
    german: "der Apfel",
    english: "the apple",
    bengali: "আপেল",
    article: "der" as const,
    plural: "die Äpfel",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dair AHP-fel",
  },
  {
    german: "die Milch",
    english: "the milk",
    bengali: "দুধ",
    article: "die" as const,
    plural: "die Milch",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dee milkh",
  },
  {
    german: "der Kaffee",
    english: "the coffee",
    bengali: "কফি",
    article: "der" as const,
    plural: "die Kaffees",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dair kah-FAY",
  },
  {
    german: "der Tee",
    english: "the tea",
    bengali: "চা",
    article: "der" as const,
    plural: "die Tees",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dair tay",
  },
  {
    german: "das Frühstück",
    english: "breakfast",
    bengali: "সকালের নাস্তা",
    article: "das" as const,
    plural: "die Frühstücke",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dahs FRUE-shtuek",
  },
  {
    german: "das Mittagessen",
    english: "lunch",
    bengali: "দুপুরের খাবার",
    article: "das" as const,
    plural: "die Mittagessen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dahs MIT-tahk-es-en",
  },
  {
    german: "das Abendessen",
    english: "dinner",
    bengali: "রাতের খাবার",
    article: "das" as const,
    plural: "die Abendessen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Food",
    pronunciation: "dahs AH-bent-es-en",
  },
  {
    german: "der Zug",
    english: "the train",
    bengali: "ট্রেন",
    article: "der" as const,
    plural: "die Züge",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Travel",
    pronunciation: "dair tsook",
  },
  {
    german: "der Bus",
    english: "the bus",
    bengali: "বাস",
    article: "der" as const,
    plural: "die Busse",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Travel",
    pronunciation: "dair booss",
  },
  {
    german: "die Straße",
    english: "the street",
    bengali: "রাস্তা",
    article: "die" as const,
    plural: "die Straßen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Travel",
    pronunciation: "dee SHTRAH-suh",
  },
  {
    german: "die Stadt",
    english: "the city",
    bengali: "শহর",
    article: "die" as const,
    plural: "die Städte",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Travel",
    pronunciation: "dee shtaht",
  },
  {
    german: "der Bahnhof",
    english: "the train station",
    bengali: "রেলস্টেশন",
    article: "der" as const,
    plural: "die Bahnhöfe",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Travel",
    pronunciation: "dair BAHN-hohf",
  },
  {
    german: "die Schule",
    english: "the school",
    bengali: "স্কুল",
    article: "die" as const,
    plural: "die Schulen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Study",
    pronunciation: "dee SHOO-luh",
  },
  {
    german: "die Arbeit",
    english: "the work",
    bengali: "কাজ",
    article: "die" as const,
    plural: "die Arbeiten",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Work",
    pronunciation: "dee AR-byte",
  },
  {
    german: "der Tag",
    english: "the day",
    bengali: "দিন",
    article: "der" as const,
    plural: "die Tage",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "dair tahk",
  },
  {
    german: "die Woche",
    english: "the week",
    bengali: "সপ্তাহ",
    article: "die" as const,
    plural: "die Wochen",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "dee VOH-khuh",
  },
  {
    german: "der Monat",
    english: "the month",
    bengali: "মাস",
    article: "der" as const,
    plural: "die Monate",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "dair MOH-naht",
  },
  {
    german: "das Jahr",
    english: "the year",
    bengali: "বছর",
    article: "das" as const,
    plural: "die Jahre",
    wordType: "noun" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "dahs yahr",
  },
  {
    german: "heute",
    english: "today",
    bengali: "আজ",
    wordType: "adverb" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "HOY-tuh",
  },
  {
    german: "morgen",
    english: "tomorrow",
    bengali: "আগামীকাল",
    wordType: "adverb" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "MOR-gen",
  },
  {
    german: "gestern",
    english: "yesterday",
    bengali: "গতকাল",
    wordType: "adverb" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "GES-tern",
  },
  {
    german: "immer",
    english: "always",
    bengali: "সবসময়",
    wordType: "adverb" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "IM-mer",
  },
  {
    german: "oft",
    english: "often",
    bengali: "প্রায়ই",
    wordType: "adverb" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "awft",
  },
  {
    german: "manchmal",
    english: "sometimes",
    bengali: "মাঝে মাঝে",
    wordType: "adverb" as const,
    level: "A1" as const,
    topic: "Time",
    pronunciation: "MAHNKH-mahl",
  },
  {
    german: "sprechen",
    english: "to speak",
    bengali: "কথা বলা",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "SHPREH-khen",
  },
  {
    german: "lernen",
    english: "to learn / study",
    bengali: "শেখা",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "LAIR-nen",
  },
  {
    german: "wohnen",
    english: "to live / reside",
    bengali: "বাস করা",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "VOH-nen",
  },
  {
    german: "arbeiten",
    english: "to work",
    bengali: "কাজ করা",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "AR-by-ten",
  },
  {
    german: "essen",
    english: "to eat",
    bengali: "খাওয়া",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "ES-en",
  },
  {
    german: "trinken",
    english: "to drink",
    bengali: "পান করা",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "TRIN-ken",
  },
  {
    german: "gehen",
    english: "to go",
    bengali: "যাওয়া",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "GAY-en",
  },
  {
    german: "kommen",
    english: "to come",
    bengali: "আসা",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "KOM-en",
  },
  {
    german: "machen",
    english: "to make / do",
    bengali: "করা",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "MAH-khen",
  },
  {
    german: "haben",
    english: "to have",
    bengali: "থাকা / আছে",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "HAH-ben",
  },
  {
    german: "sein",
    english: "to be",
    bengali: "হওয়া",
    wordType: "verb" as const,
    level: "A1" as const,
    topic: "Verbs",
    pronunciation: "zine",
  },
];

function dateKey(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function atDaysAgo(days: number, hour = 9) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function seed() {
  console.info("Seeding DeutschPlan…");

  for (const category of categories) {
    await db
      .insert(taskCategories)
      .values(category)
      .onConflictDoUpdate({
        target: taskCategories.slug,
        set: {
          label: category.label,
          labelDe: category.labelDe,
          color: category.color,
          icon: category.icon,
          category: category.category,
          orderIndex: category.orderIndex,
        },
      });
  }

  for (const level of levels) {
    await db
      .insert(learningLevels)
      .values(level)
      .onConflictDoUpdate({
        target: learningLevels.code,
        set: {
          name: level.name,
          tagline: level.tagline,
          description: level.description,
          orderIndex: level.orderIndex,
          estimatedHours: level.estimatedHours,
        },
      });
  }

  const existingModules = await db
    .select({ id: learningModules.id })
    .from(learningModules)
    .limit(1);
  if (existingModules.length === 0) {
    const [a1] = await db
      .select()
      .from(learningLevels)
      .where(eq(learningLevels.code, "A1"));
    if (a1) {
      for (const [moduleIndex, module] of a1Modules.entries()) {
        const [moduleRow] = await db
          .insert(learningModules)
          .values({
            levelId: a1.id,
            title: module.title,
            titleDe: module.titleDe,
            description: module.description,
            orderIndex: moduleIndex + 1,
            estimatedMinutes: module.estimatedMinutes,
            icon: module.icon,
          })
          .returning();
        await db.insert(learningLessons).values(
          module.lessons.map((lesson, lessonIndex) => ({
            moduleId: moduleRow!.id,
            title: lesson.title,
            titleDe: lesson.titleDe,
            summary: lesson.summary,
            type: lesson.type,
            orderIndex: lessonIndex + 1,
            estimatedMinutes: lesson.estimatedMinutes,
            content: { objectives: lesson.objectives },
          })),
        );
      }
    }
  }

  for (const [index, topic] of grammarSeed.entries()) {
    await db
      .insert(grammarTopics)
      .values({
        ...topic,
        level: topic.level as "A1",
        orderIndex: index + 1,
      })
      .onConflictDoUpdate({
        target: grammarTopics.slug,
        set: {
          title: topic.title,
          titleDe: topic.titleDe,
          summary: topic.summary,
          explanationDe: topic.explanationDe,
          explanationEn: topic.explanationEn,
          explanationBn: topic.explanationBn,
          examples: topic.examples,
          commonMistakes: topic.commonMistakes,
          exercises: topic.exercises,
          level: topic.level as "A1",
          orderIndex: index + 1,
        },
      });
  }

  const [existingDemo] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, DEMO_EMAIL))
    .limit(1);

  if (existingDemo) {
    console.info("Demo user already exists; content seed complete.");
    return;
  }

  const userId = randomUUID();
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await db.insert(user).values({
    id: userId,
    name: "Rahat Islam",
    email: DEMO_EMAIL,
    emailVerified: true,
    image: null,
    level: "A1",
    dailyGoalMinutes: 35,
    timezone: "Asia/Dhaka",
    preferredLanguage: "en",
    onboardingCompleted: true,
  });

  await db.insert(account).values({
    id: randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: passwordHash,
  });

  await db.insert(userSettings).values({
    userId,
    targetLevel: "B1",
    weeklyGoalMinutes: 245,
    dailyReminderTime: "19:30",
  });

  await db.insert(userStreaks).values({
    userId,
    currentStreak: 6,
    longestStreak: 12,
    lastStudyDate: dateKey(0),
  });

  const [deck] = await db
    .insert(flashcardDecks)
    .values({
      userId,
      name: "A1 essentials",
      description: "High-frequency words for everyday German",
      level: "A1",
      isDefault: true,
      color: "#38bdf8",
    })
    .returning();

  const insertedVocabulary = [];
  for (const [index, word] of vocabularySeed.entries()) {
    const dueOffset = index < 14 ? 0 : Math.min(14, index - 10);
    const dueAt = new Date(
      Date.now() - (index < 14 ? 3_600_000 : 0) + dueOffset * 86_400_000,
    );
    const [row] = await db
      .insert(vocabulary)
      .values({
        userId,
        deckId: deck?.id,
        german: word.german,
        english: word.english,
        bengali: word.bengali,
        article: word.article,
        plural: word.plural,
        wordType: word.wordType,
        exampleDe:
          word.wordType === "noun"
            ? `${word.german.charAt(0).toUpperCase() + word.german.slice(1)} ist hier.`
            : `${word.german} ist ein wichtiges Wort.`,
        exampleEn:
          word.wordType === "noun"
            ? `${word.english} is here.`
            : `${word.english} is an important word.`,
        pronunciation: word.pronunciation,
        level: word.level,
        topic: word.topic,
        difficulty: index % 2 === 0 ? 2 : 3,
        status: index < 16 ? "learning" : "new",
        timesReviewed: index < 16 ? 3 : 0,
        timesCorrect: index < 16 ? 2 : 0,
        lastReviewedAt: index < 16 ? atDaysAgo((index % 5) + 1) : null,
        nextReviewAt: dueAt,
        fsrsDue: dueAt,
        fsrsStability: index < 16 ? 2.5 : 0,
        fsrsStabilityFast: index < 16 ? 2.1 : 0,
        fsrsDifficulty: index < 16 ? 4.2 : 0,
        fsrsReps: index < 16 ? 3 : 0,
        fsrsState: index < 16 ? 2 : 0,
        fsrsScheduledDays: index < 16 ? 3 : 0,
        fsrsLastReview: index < 16 ? atDaysAgo((index % 5) + 1) : null,
      })
      .returning({ id: vocabulary.id, german: vocabulary.german });
    insertedVocabulary.push(row!);
  }

  const allGrammar = await db.select().from(grammarTopics);
  const grammarBySlug = new Map(allGrammar.map((topic) => [topic.slug, topic]));

  for (const slug of [
    "german-articles",
    "nominative-case",
    "present-tense-verbs",
    "sein-haben",
  ]) {
    const topic = grammarBySlug.get(slug);
    if (topic) {
      await db.insert(grammarProgress).values({
        userId,
        topicId: topic.id,
        status: "completed",
        mastery: slug === "sein-haben" ? 72 : 82,
        exercisesCompleted: 3,
        exercisesCorrect: slug === "sein-haben" ? 2 : 3,
        lastStudiedAt: atDaysAgo(2),
        completedAt: atDaysAgo(2),
      });
    }
  }
  for (const slug of ["accusative-case", "modal-verbs", "separable-verbs"]) {
    const topic = grammarBySlug.get(slug);
    if (topic) {
      await db.insert(grammarProgress).values({
        userId,
        topicId: topic.id,
        status: "learning",
        mastery: 45,
        exercisesCompleted: 2,
        exercisesCorrect: 1,
        lastStudiedAt: atDaysAgo(1),
      });
    }
  }

  const allLessons = await db.select().from(learningLessons);
  for (const lesson of allLessons.slice(0, 11)) {
    await db.insert(userLessonProgress).values({
      userId,
      lessonId: lesson.id,
      status: "completed",
      mastery: 60 + (lesson.orderIndex % 4) * 8,
      completedAt: atDaysAgo(10 - Math.min(9, lesson.orderIndex)),
    });
  }
  for (const lesson of allLessons.slice(11, 14)) {
    await db.insert(userLessonProgress).values({
      userId,
      lessonId: lesson.id,
      status: "in_progress",
      mastery: 35,
    });
  }

  const categoryIdBySlug = new Map(
    (await db.select().from(taskCategories)).map((category) => [
      category.slug,
      category.id,
    ]),
  );

  const taskSeed = [
    {
      title: "Review 20 flashcards",
      description: "Clear today's due vocabulary cards.",
      category: "vocabulary",
      priority: "high" as const,
      minutes: 20,
      day: 0,
      vocabularyId: insertedVocabulary[0]?.id,
    },
    {
      title: "Grammar: accusative case",
      description:
        "Read the accusative explanation and complete all exercises.",
      category: "grammar",
      priority: "urgent" as const,
      minutes: 25,
      day: 0,
      grammarTopicId: grammarBySlug.get("accusative-case")?.id,
    },
    {
      title: "Listening: Im Café",
      description: "Listen twice and note every food item you hear.",
      category: "listening",
      priority: "medium" as const,
      minutes: 15,
      day: 0,
    },
    {
      title: "Speaking practice: introduce yourself",
      description: "Record a 90-second introduction without reading.",
      category: "speaking",
      priority: "medium" as const,
      minutes: 15,
      day: 0,
    },
    {
      title: "Weekly vocabulary review",
      description: "Review words from the Home and Food topics.",
      category: "revision",
      priority: "low" as const,
      minutes: 20,
      day: 0,
    },
    {
      title: "Read: A day in Berlin",
      description: "Read the A1 text and answer the comprehension questions.",
      category: "reading",
      priority: "medium" as const,
      minutes: 20,
      day: 1,
    },
    {
      title: "Practise separable verbs",
      description: "Complete the aufstehen and einkaufen drills.",
      category: "grammar",
      priority: "high" as const,
      minutes: 25,
      day: 2,
      grammarTopicId: grammarBySlug.get("separable-verbs")?.id,
    },
    {
      title: "Write about your family",
      description: "Write 6–8 sentences using sein, haben and possessives.",
      category: "writing",
      priority: "medium" as const,
      minutes: 30,
      day: 3,
    },
    {
      title: "A1 checkpoint quiz",
      description: "Mixed review of modules 1–3.",
      category: "assessment",
      priority: "low" as const,
      minutes: 25,
      day: 5,
    },
    {
      title: "Order food in German",
      description: "Role-play ordering breakfast with a partner.",
      category: "speaking",
      priority: "medium" as const,
      minutes: 20,
      day: -1,
    },
    {
      title: "Past tense listening",
      description: "Complete the Perfekt listening exercise.",
      category: "listening",
      priority: "medium" as const,
      minutes: 20,
      day: -2,
    },
    {
      title: "Vocabulary sprint: food",
      description: "Review 25 food words in one focused session.",
      category: "vocabulary",
      priority: "high" as const,
      minutes: 15,
      day: -2,
    },
    {
      title: "Modal verbs practice",
      description: "Complete 10 sentences with können and müssen.",
      category: "grammar",
      priority: "medium" as const,
      minutes: 20,
      day: -3,
    },
  ];

  const insertedTasks = [];
  for (const [index, item] of taskSeed.entries()) {
    const completed = item.day < 0;
    const [task] = await db
      .insert(tasks)
      .values({
        userId,
        title: item.title,
        description: item.description,
        categoryId: categoryIdBySlug.get(item.category) ?? null,
        level: "A1",
        priority: item.priority,
        status: completed
          ? "completed"
          : index < 2
            ? "in_progress"
            : "not_started",
        estimatedMinutes: item.minutes,
        actualMinutes: completed ? item.minutes : 0,
        scheduledDate: dateKey(item.day),
        deadline: item.day === 0 ? new Date(`${dateKey(0)}T20:00:00`) : null,
        completedAt: completed ? atDaysAgo(Math.abs(item.day), 18) : null,
        vocabularyId: item.vocabularyId,
        grammarTopicId: item.grammarTopicId,
      })
      .returning();
    insertedTasks.push(task!);
  }

  const sessionCategories = [
    "vocabulary",
    "grammar",
    "listening",
    "speaking",
    "reading",
    "writing",
  ];
  for (let day = 13; day >= 0; day -= 1) {
    const sessionsToday = day === 0 ? 2 : day % 3 === 0 ? 2 : 1;
    for (let i = 0; i < sessionsToday; i += 1) {
      const minutes = [18, 25, 32, 40, 22, 28][(day + i) % 6];
      const startedAt = atDaysAgo(day, 8 + i * 3);
      const endedAt = new Date(startedAt.getTime() + minutes * 60_000);
      await db.insert(studySessions).values({
        userId,
        category: sessionCategories[
          (day + i) % sessionCategories.length
        ] as "vocabulary",
        status: "completed",
        startedAt,
        lastResumedAt: null,
        endedAt,
        accumulatedSeconds: minutes * 60,
        durationSeconds: minutes * 60,
        notes: i === 0 ? "Focused practice" : null,
      });
    }
  }

  for (let day = 13; day >= 0; day -= 1) {
    const target = 35;
    const completed =
      day % 5 === 0 ? 20 : day % 3 === 0 ? 42 : day % 2 === 0 ? 35 : 28;
    await db
      .insert(dailyGoals)
      .values({
        userId,
        date: dateKey(-day),
        targetMinutes: target,
        completedMinutes: completed,
        tasksCompleted: day % 2,
        reviewsCompleted: 8 + (day % 6) * 3,
        goalMet: completed >= target,
      })
      .onConflictDoNothing();
  }

  for (let i = 0; i < 18; i += 1) {
    const vocab = insertedVocabulary[i];
    if (!vocab) continue;
    await db.insert(vocabularyReviews).values({
      userId,
      vocabularyId: vocab.id,
      rating: i % 7 === 0 ? "again" : i % 3 === 0 ? "hard" : "good",
      reviewedAt: atDaysAgo(i % 6, 10 + (i % 8)),
      scheduledDays: 1 + (i % 4),
      elapsedDays: i % 3,
      stability: 2.4,
      difficulty: 4.1,
      nextReviewAt: atDaysAgo(1),
    });
  }

  const resources = [
    {
      title: "Nicos Weg — A1 video course",
      description:
        "Free Deutsche Welle video series with exercises and subtitles.",
      type: "course" as const,
      url: "https://learngerman.dw.com/en/nicos-weg/c-36519789",
      level: "A1" as const,
      category: "Video course",
      bookmarked: true,
    },
    {
      title: "Easy German — Super Easy German",
      description:
        "Street interviews with dual subtitles for listening practice.",
      type: "video" as const,
      url: "https://www.youtube.com/@EasyGerman",
      level: "A1" as const,
      category: "Listening",
      bookmarked: true,
    },
    {
      title: "Schritte plus Neu 1",
      description:
        "Coursebook and workbook for A1.1. Personal notes in chapter 3.",
      type: "book" as const,
      level: "A1" as const,
      category: "Textbook",
    },
    {
      title: "Coffee Break German",
      description: "Podcast for absolute beginners. Season 1, episodes 1–20.",
      type: "podcast" as const,
      url: "https://coffeebreaklanguages.com/coffeebreakgerman/",
      level: "A1" as const,
      category: "Podcast",
    },
    {
      title: "Goethe-Institut A1 word list",
      description: "Official vocabulary list to cross-check my deck.",
      type: "website" as const,
      url: "https://www.goethe.de/pro/ln/vi/de/prf/zd.pdf",
      level: "A1" as const,
      category: "Reference",
      completed: true,
    },
    {
      title: "My grammar notes",
      description: "Personal summary of articles, cases and verb endings.",
      type: "note" as const,
      level: "A1" as const,
      category: "Notes",
    },
  ];
  for (const resource of resources) {
    await db.insert(learningResources).values({
      userId,
      ...resource,
      completedAt: resource.completed ? atDaysAgo(4) : null,
    });
  }

  console.info(`Demo user ready: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.info("Seed complete.");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
