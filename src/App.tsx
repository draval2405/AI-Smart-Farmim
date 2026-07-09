import React, { useState, useEffect, useRef } from "react";
import Header from "./components/Header";
import { translations } from "./translations";
import { Language, DiseaseResult, SoilResult, WeatherData } from "./types";
import { 
  CloudSun, 
  Wind, 
  Droplets, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  Mic, 
  MicOff, 
  Upload, 
  Image as ImageIcon, 
  Sparkles, 
  RotateCcw,
  BookOpen,
  Volume2,
  VolumeX,
  Compass,
  ArrowRight,
  Sprout,
  CheckCircle2,
  HelpCircle,
  TrendingUp
} from "lucide-react";

// Pre-packaged high-contrast mock images for easy testing
const SAMPLE_LEAF_IMAGES = [
  {
    name: "Tomato Leaf (Early Blight)",
    id: "sample-tomato",
    icon: "🍅",
    desc: "Test early blight diagnostics",
    base64: "MOCK_TOMATO_LEAF"
  },
  {
    name: "Healthy Potato Leaf",
    id: "sample-potato",
    icon: "🥔",
    desc: "Test healthy plant validation",
    base64: "MOCK_HEALTHY_POTATO"
  },
  {
    name: "Rice Leaf (Blast Disease)",
    id: "sample-rice",
    icon: "🌾",
    desc: "Test fungal blast detection",
    base64: "MOCK_RICE_BLAST"
  }
];

const SAMPLE_SOIL_IMAGES = [
  { name: "Black Cotton Soil", id: "soil-black", icon: "🌋", key: "black" },
  { name: "Alluvial Agri Soil", id: "soil-alluvial", icon: "🌾", key: "alluvial" },
  { name: "Sandy Field Soil", id: "soil-sandy", icon: "🏜️", key: "sandy" },
  { name: "Red Acidic Soil", id: "soil-red", icon: "🧱", key: "red" }
];

export default function App() {
  const [currentLang, setCurrentLang] = useState<Language>("gu"); // Default is Gujarati as requested
  const [activeTab, setActiveTab] = useState<string>("home");
  const [selectedRegion, setSelectedRegion] = useState<string>("gujarat");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);

  // Disease Detection State
  const [uploadedLeaf, setUploadedLeaf] = useState<string | null>(null);
  const [diseaseResult, setDiseaseResult] = useState<DiseaseResult | null>(null);
  const [diseaseLoading, setDiseaseLoading] = useState<boolean>(false);
  const [diseaseError, setDiseaseError] = useState<string | null>(null);

  // Fertilizer State
  const [selectedCrop, setSelectedCrop] = useState<string>("Tomato");
  const [selectedSoilForFertilizer, setSelectedSoilForFertilizer] = useState<string>("alluvial");
  const [fertilizerResult, setFertilizerResult] = useState<{
    organic: string[];
    inorganic: string[];
    quantity: string;
    timing: string;
  } | null>(null);

  // Soil Analysis State
  const [uploadedSoilImage, setUploadedSoilImage] = useState<string | null>(null);
  const [selectedSoilManual, setSelectedSoilManual] = useState<string>("alluvial");
  const [soilResult, setSoilResult] = useState<SoilResult | null>(null);
  const [soilLoading, setSoilLoading] = useState<boolean>(false);
  const [soilError, setSoilError] = useState<string | null>(null);

  // Voice Assistant State
  const [voiceQuery, setVoiceQuery] = useState<string>("");
  const [voiceReply, setVoiceReply] = useState<string>("");
  const [voiceLoading, setVoiceLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechActive, setSpeechActive] = useState<boolean>(false);

  // Audio elements & synthesis
  const t = translations[currentLang];
  const pageBackground = "#F0F7F1";

  // Quick Chat Suggestion prompts for farmers
  const chatSuggestions = {
    en: [
      "How to treat Tomato early blight?",
      "Which fertilizer is best for dry sugarcane?",
      "How ofter should I irrigate wheat in clay soil?",
      "Tell me how to make organic compost"
    ],
    hi: [
      "टमाटर के अगेती झुलसा रोग का उपचार क्या है?",
      "गन्ने के लिए कौन सा जैविक उर्वरक सबसे अच्छा है?",
      "चिकनी मिट्टी में गेहूं की सिंचाई कब करें?",
      "जैविक खाद बनाने की विधि बताइए"
    ],
    gu: [
      "ટમેટાના આગોતરા સુકારાનો ઈલાજ શું છે?",
      "શેરડી માટે કયું સેન્દ્રિય ખાતર ઉત્તમ છે?",
      "ચીકણી જમીનમાં ઘઉંને કેટલું પિયત આપવું?",
      "દેશી ગળતિયું ખાતર બનાવવાની રીત કહો"
    ]
  };

  // Fetch dynamic farmer weather
  useEffect(() => {
    async function fetchWeather() {
      setWeatherLoading(true);
      try {
        const response = await fetch(`/api/weather?region=${selectedRegion}`);
        if (response.ok) {
          const data = await response.json();
          setWeather(data);
        }
      } catch (err) {
        console.error("Failed to fetch weather:", err);
      } finally {
        setWeatherLoading(false);
      }
    }
    fetchWeather();
  }, [selectedRegion]);

  // Handle Plant Disease Upload or Demo Click
  const handleLeafAnalysis = async (base64Data: string) => {
    setUploadedLeaf(base64Data);
    setDiseaseError(null);
    setDiseaseLoading(true);
    setDiseaseResult(null);

    // If it's a mock selection, provide pre-packaged rich responsive payload immediately
    if (base64Data === "MOCK_TOMATO_LEAF") {
      setTimeout(() => {
        setDiseaseResult({
          diseaseName: "Tomato Early Blight",
          diseaseNameHindi: "टमाटर का अगेती झुलसा (Early Blight)",
          diseaseNameGujarati: "ટમેટાનો આગોતરો ઝુલસો (અર્લી બ્લાઈટ)",
          isHealthy: false,
          confidence: 0.94,
          symptomsEn: [
            "Dark spots with concentric rings 'bullseye' pattern on older leaves.",
            "Yellowing surrounding leaf lesions.",
            "Premature defoliation resulting in sunscald on tomato fruits."
          ],
          symptomsHi: [
            "पुरानी पत्तियों पर संकेंद्रीय छल्लों 'बुलआई' पैटर्न के साथ गहरे धब्बे।",
            "घावों के चारों ओर पत्तियों का पीला पड़ना।",
            "समय से पहले पत्तियां गिरना जिससे फलों पर धूप की कालिमा लग सकती है।"
          ],
          symptomsGu: [
            "જૂના પાંદડા પર ગોળાકાર 'બુલસાઇ' ભાત વાળા ઘેરા ડાઘા દેખાવાં.",
            "સડેલા ભાગોની આજુબાજુ પાંદડા પીળા પડવા.",
            "સમય વગર પાંદડા ખરી પડવા અને ફળ ઉપર તડકાના ડાઘ પડવા."
          ],
          recommendationsEn: [
            "Apply copper-based fungicides or Mancozeb as per recommended dosage.",
            "Prune lower leaves to facilitate airflow and reduce humidity near the ground.",
            "Practice drip irrigation rather than overhead sprinkling to keep foliage dry."
          ],
          recommendationsHi: [
            "अनुशंसित खुराक के अनुसार कॉपर-आधारित कवकनाशी या मैंकोजेब का प्रयोग करें।",
            "हवा के प्रवाह को बढ़ाने के लिए निचली पत्तियों की छंटाई करें।",
            "पत्तियों को सूखा रखने के लिए फव्वारा सिंचाई के बजाय टपक सिंचाई अपनाएं।"
          ],
          recommendationsGu: [
            "આગ્રહણીય માત્રામાં કોપર આધારિત ફૂગનાશક અથવા મેન્કોઝેબનો છંટકાવ કરો.",
            "હવા ઉજાસ વધારવા માટે નીચેની ડાળીઓ તેમજ પાંદડા કાપી નાખો.",
            "પાંદડા કોરા રહે તે માટે ટપક પદ્ધતિ દ્વારા જ પિયત આપો."
          ],
          preventionEn: [
            "Practice a 3-year crop rotation avoiding Solanaceous family plants (potato, eggplant).",
            "Plant certified disease-free, resistant tomato cultivars.",
            "Keep the farm free of weed hosts and tomato crop residues."
          ],
          preventionHi: [
            "आलू या बैंगन जैसे अन्य सोलानेसी परिवार की फसलों के साथ 3 साल का फसल चक्र अपनाएं।",
            "प्रमाणित रोगमुक्त और रोग-प्रतिरोधी प्रजातियों के बीज रोपें।",
            "खेत को खरपतवार और पिछली फसलों के अवशेषों से मुक्त रखें।"
          ],
          preventionGu: [
            "બટાકા અથવા વેંગણ જેવા સોલાનેસી કુળના પાકો ન વાવીને ૩ વર્ષનું પાક ચક્ર અપનાવો.",
            "પ્રમાણિત અને રોગ-પ્રતિકારક બીજની વાવણી કરો.",
            "ખેતરમાંથી નિંદામણ અને પાછલા પાકના અવશેષો દૂર કરી સ્વચ્છ રાખો."
          ]
        });
        setDiseaseLoading(false);
      }, 1000);
      return;
    }

    if (base64Data === "MOCK_HEALTHY_POTATO") {
      setTimeout(() => {
        setDiseaseResult({
          diseaseName: "Healthy Potato Leaf",
          diseaseNameHindi: "स्वस्थ आलू का पत्ता",
          diseaseNameGujarati: "તંદુરસ્ત બટાકાનું પાન",
          isHealthy: true,
          confidence: 0.98,
          symptomsEn: ["No harmful pathogen lesions or nutrient chlorosis detected.", "Foliage is turgid, showing brilliant green pigmentation."],
          symptomsHi: ["कोई हानिकारक रोगजनक घाव या पोषण की कमी नहीं पाई गई।", "पत्तियां चमकदार हरी और मजबूत हैं।"],
          symptomsGu: ["કોઈ હાનિકારક જીવાત અથવા પોષકતત્વોની ખામી જોવા મળી નથી.", "પાંદડા તેજસ્વી લીલા રંગના અને સ્વસ્થ છે."],
          recommendationsEn: ["Continue normal nitrogen-phosphorus balanced top dress.", "Ensure weeding twice during the early vegetative phase."],
          recommendationsHi: ["सामान्य नाइट्रोजन-फॉस्फोरस संतुलित खाद चालू रखें।", "शुरुआती वानस्पतिक अवस्था के दौरान दो बार निराई सुनिश्चित करें।"],
          recommendationsGu: ["સામાન્ય નાઇટ્રોજન-ફોસ્ફરસ સંતુલિત ખાતર આપવાનું ચાલુ રાખો.", "પાકની વૃદ્ધિના પ્રારંભિક તબક્કા દરમિયાન બે વાર નિંદામણ કરો."],
          preventionEn: ["Maintain optimal row spacing to maximize sunlight absorption."],
          preventionHi: ["धूप के अवशोषण को अधिकतम करने के लिए कतारों के बीच इष्टतम दूरी बनाए रखें।"],
          preventionGu: ["સૂર્યપ્રકાશનું મહત્તમ શોષણ થાય તે માટે ચાસ વચ્ચે યોગ્ય અંતર જાળવો."]
        });
        setDiseaseLoading(false);
      }, 1000);
      return;
    }

    if (base64Data === "MOCK_RICE_BLAST") {
      setTimeout(() => {
        setDiseaseResult({
          diseaseName: "Rice Blast (Fungal)",
          diseaseNameHindi: "धान का झोंका रोग (Rice Blast)",
          diseaseNameGujarati: "ડાંગરનો કરમોડી રોગ (રાઇસ બ્લાસ્ટ)",
          isHealthy: false,
          confidence: 0.91,
          symptomsEn: ["Spindle-shaped lesions with brown borders on leaves.", "Bluish-gray centers in mature lesions.", "Node rotting makes stems break easily."],
          symptomsHi: ["पत्तियों पर भूरे रंग के किनारों वाले तकली के आकार के धब्बे।", "वयस्क घावों में नीला-भूरा केंद्र होना।", "गांठों के सड़ने से तना आसानी से टूट जाता है।"],
          symptomsGu: ["પાંદડા પર કથ્થઈ કિનારીવાળા ત્રાકાકાર ડાઘા પડવા.", "પાકા ડાઘાના મધ્ય ભાગમાં રાખોડી રંગ દેખાવો.", "કાંડના સાંધા સડી જવાને લીધે છોડ સહેલાઈથી ત્યાંથી વળી જાય છે."],
          recommendationsEn: ["Spray Tricyclazole 75% WP @ 0.6g/liter of water instantly.", "Avoid excess nitrogen fertilizers which flare up fungal growth."],
          recommendationsHi: ["ट्राइसाइक्लाजोल 75% डब्लूपी @ 0.6 ग्राम/लीटर पानी का तुरंत छिड़काव करें।", "अत्यधिक नाइट्रोजन उर्वरकों से बचें जो कवक के विकास को बढ़ाते हैं।"],
          recommendationsGu: ["ટ્રાયસાયક્લાઝોલ ૭૫% WP ૧ લિટર પાણીમાં ૦.૬ ગ્રામ ભેળવી તાત્કાલિક છંટકાવ કરો.", "વધુ પડતા નાઇટ્રોજન ખાતરનો ઉપયોગ ટાળો જે ફૂગ ફેલાવે છે."],
          preventionEn: ["Burn crop residue of infested fields.", "Use certified clean blast-resistant paddy seeds (such as IR-36 or IR-64)."],
          preventionHi: ["संक्रमित खेतों के फसल अवशेषों को नष्ट कर दें।", "प्रमाणित स्वच्छ ब्लास्ट-प्रतिरोधी धान के बीजों का उपयोग करें।"],
          preventionGu: ["રોગિષ્ટ ખેતરના પાક અવશેષો બાળી નાખો.", "પ્રમાણિત અને રોગ-પ્રતિકારક ડાંગરની જાતો જ વાવો."]
        });
        setDiseaseLoading(false);
      }, 1000);
      return;
    }

    // Call server route for true AI processing
    try {
      const response = await fetch("/api/analyze-plant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64Data.split(",")[1] || base64Data })
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data = await response.json();
      setDiseaseResult(data);
    } catch (err: any) {
      console.error(err);
      setDiseaseError(err.message || "Failed to analyze leaf image properly.");
    } finally {
      setDiseaseLoading(false);
    }
  };

  // Handle Soil Analysis Upload or select
  const handleSoilAnalysis = async (base64OrKey: string, isManual = false) => {
    setSoilError(null);
    setSoilLoading(true);
    setSoilResult(null);

    const postBody: Record<string, any> = {};
    if (isManual) {
      postBody.manualSoilSelection = base64OrKey;
      setSelectedSoilManual(base64OrKey);
    } else {
      setUploadedSoilImage(base64OrKey);
      postBody.imageBase64 = base64OrKey.split(",")[1] || base64OrKey;
    }

    try {
      const response = await fetch("/api/analyze-soil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postBody)
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data = await response.json();
      setSoilResult(data);
    } catch (err: any) {
      console.error(err);
      setSoilError(err.message || "Failed to process soil analysis.");
    } finally {
      setSoilLoading(false);
    }
  };

  // Calculate local fertilizer parameters
  const calculateFertilizer = () => {
    // Database of localized fertilizer values for requested crops
    const cropDb: Record<string, Record<string, any>> = {
      Tomato: {
        alluvial: {
          organic: ["Well-rotted Cow Dung (FYM) @ 10 tons/acre", "Neem Cake powder @ 100 kg/acre to prevent root nematodes"],
          inorganic: ["Urea @ 45 kg/acre", "Single Super Phosphate (SSP) @ 120 kg/acre", "Muriate of Potash (MOP) @ 40 kg/acre"],
          quantityEn: "Apply NPK in split dosage. Add 40% organic compost during land preparation.",
          quantityHi: "एनपीके विभाजित खुराक में डालें। खेत की तैयारी के दौरान 40% जैविक खाद मिलाएं।",
          quantityGu: "NPK યોગ્ય હપ્તે આપો. જમીન તૈયાર કરતી વખતે જ ૪૦% દેશી ગળતિયું ખાતર નાખો.",
          timingEn: "Organic at sowing. Nitrogen splits at 30 days and 60 days after transplanting.",
          timingHi: "बुआई के समय जैविक। रोपाई के 30 दिन और 60 दिन बाद नाइट्रोजन का छिड़काव करें।",
          timingGu: "વાવણી સમયે દેશી ખાતર. ફેરરોપણીના ૩૦ અને ૬૦ દિવસ પછી નાઇટ્રોજન ખાતર આપવું."
        },
        clayey: {
          organic: ["Vermicompost @ 2 tons/acre to loosen clay soil", "Poultry Manure @ 1 ton/acre"],
          inorganic: ["DAP @ 50 kg/acre", "Urea @ 30 kg/acre", "Potassium Sulfate @ 35 kg/acre"],
          quantityEn: "Reduce nitrogen quantity slightly to prevent excessive vine growth in retaining clay.",
          quantityHi: "चिकनी मिट्टी में बेलों के अत्यधिक विकास को रोकने के लिए नाइट्रोजन कम करें।",
          quantityGu: "ચીકણી માટીમાં વેલાઓની વધુ પડતી વૃદ્ધિ રોકવા માટે નાઈટ્રોજન નું પ્રમાણ થોડું ઓછું રાખો.",
          timingEn: "Ensure dry sunny afternoon application. Don't apply in waterlogged state.",
          timingHi: "सूखी दोपहर में लगाएं। जलजमाव की स्थिति में न लगाएं।",
          timingGu: "સૂકા હવામાનમાં બપોરે આપો. ખેતરમાં પાણી ભરાયું હોય ત્યારે ક્યારેય ન આપવું."
        },
        default: {
          organic: ["FYM @ 8 tons/acre", "Trichoderma powder mixed compost @ 1/2 ton/acre"],
          inorganic: ["Urea @ 40 kg/acre", "SSP @ 100 kg/acre", "MOP @ 30 kg/acre"],
          quantityEn: "Standard 80:60:60 NPK ratio per hectare.",
          quantityHi: "मानक 80:60:60 एनपीके अनुपात प्रति हेक्टेयर।",
          quantityGu: "માનક ૮૦:૬૦:૬૦ NPK ગુણોત્તર પ્રતિ હેક્ટર."
        }
      },
      Cotton: {
        black: {
          organic: ["Castor cake or Neem cake @ 200 kg/acre", "Humic acid liquid solution drenching"],
          inorganic: ["DAP @ 75 kg/acre during sowing", "Urea @ 50 kg/acre at flowering stage", "MOP @ 30 kg/acre"],
          quantityEn: "High Nitrogen and Phosphorus requirement for cotton bolls growth.",
          quantityHi: "कपास के डोडों के विकास के लिए उच्च नाइट्रोजन और फास्फोरस की आवश्यकता।",
          quantityGu: "કપાસની ઝીંડવાની વૃદ્ધિ અને વિકાસ માટે નાઇટ્રોજન અને ફોસ્ફરસ વધુ જરૂરી છે.",
          timingEn: "Plow in organic during pre-monsoon. Apply chemical fertilizer after weed clearance.",
          timingHi: "मानसून से पहले जैविक खाद बिखेरें। निराई के बाद रासायनिक खाद डालें।",
          timingGu: "ચોમાસા પહેલા જ સેન્દ્રિય ખાતર ભેળવી દેવું. નિંદામણ નાશ કર્યાં બાદ જ રાસાયણિક ખાતર આપવું."
        },
        red: {
          organic: ["Compost @ 5 tons/acre", "Green manuring with Sunnhemp"],
          inorganic: ["NPK 10:26:26 @ 100 kg/acre", "Zinc Sulfate @ 10 kg/acre (prevents leaf crinkle)"],
          quantityEn: "Red soil lacks zinc. Trace elements application is crucial.",
          quantityHi: "लाल मिट्टी में जिंक की कमी होती है। सूक्ष्म पोषक तत्वों का उपयोग महत्वपूर्ण है।",
          quantityGu: "રાતી જમીનમાં જસત (ઝીંક) ની ઉણપ હોય છે. સૂક્ષ્મ તત્વો આપવું અનિવાર્ય છે."
        },
        default: {
          organic: ["FYM @ 5 tons/acre"],
          inorganic: ["Urea @ 40 kg/acre", "SSP @ 80 kg/acre"],
          quantityEn: "Average requirement based on standard soil productivity.",
          quantityHi: "सामान्य मिट्टी उत्पादकता के आधार पर औसत आवश्यकता।",
          quantityGu: "સામાન્ય જમીન ફળદ્રુપતા મુજબ સરેરાશ જરૂરિયાત."
        }
      },
      Rice: {
        alluvial: {
          organic: ["Azolla biomass culture floating @ 500 kg/acre", "Sesbania (Dhaincha) green manure incorporation"],
          inorganic: ["Urea @ 60/acre in 3 split splits", "DAP @ 50 kg/acre", "Zinc Sulfate @ 15 kg/acre (cures Khaira disease)"],
          quantityEn: "Zinc is highly recommended to ward off Khaira leaf rusting disease.",
          quantityHi: "खैरा रोग से बचाव के लिए जिंक का उपयोग अत्यधिक अनुशंसित है।",
          quantityGu: "ડાંગરના ધરુવાડિયા કે ખેતરમાં 'ખૈરા' રોગથી બચવા ઝીંક સલ્ફેટ અતિ મહત્વનું છે.",
          timingEn: "Basal application of SSP & DAP during puddling. Top-dress Urea at tillering.",
          timingHi: "कद्दू करने (कीचड़ बनाने) के समय एसएसपी और डीएपी डालें। कल्ले निकलते समय यूरिया डालें।",
          timingGu: "કાદવ કરતી વખતે જ SSP અને DAP આપો. ફૂટના સમયે ક્યારામાં યુરિયા નાખવું."
        },
        default: {
          organic: ["Dhaincha green manure plowed in 45 days before rice transplanting."],
          inorganic: ["Urea (neem coated) @ 50 kg/acre", "SSP @ 90 kg/acre"],
          quantityEn: "Requires constant water coverage for chemical absorption.",
          quantityHi: "रासायनिक अवशोषण के लिए निरंतर पानी की उपस्थिति की आवश्यकता होती है।",
          quantityGu: "ખાતર પચી જવા માટે ક્યારામાં ભેજ કે પાણી હોવું જરૂરી છે."
        }
      },
      Potato: {
        alluvial: {
          organic: ["Decomposed organic compost @ 12 tons/acre", "Poultry manure @ 1.5 tons/acre"],
          inorganic: ["NPK 12:32:16 @ 150 kg/acre", "MOP @ 60 kg/acre for robust tuber weight"],
          quantityEn: "Potatoes need high potassium for fast tuber growth.",
          quantityHi: "आलू को कंद के तेजी से विकास के लिए उच्च पोटेशियम की आवश्यकता होती है।",
          quantityGu: "બટાકાના કદ અને વજન વધારવા માટે મોટા પ્રમાણમાં પોટાશ આપવો જરૂરી છે.",
          timingEn: "Apply full Phosphorus and Potash during ridge formation. Apply Nitrogen during earthing up.",
          timingHi: "मेड़ बनाते समय पूरा फास्फोरस और पोटाश डालें। मिट्टी चढ़ाते समय नाइट्रोजन डालें।",
          timingGu: "પાળા ચડાવવા સમયે બધો જ ફોસ્ફરસ અને પોટાશ આપો. માટી ચડાવતી વખતે નાઇટ્રોજન આપો."
        },
        default: {
          organic: ["FYM @ 10 tons/acre"],
          inorganic: ["NPK 15:15:15 @ 120 kg/acre"],
          quantityEn: "Standard tuber formulation diet plan.",
          quantityHi: "मानक कंद निर्माण आहार योजना।",
          quantityGu: "સામાન્ય બટાકા બેસવાના સમયની આહાર યોજના."
        }
      }
    };

    const cropObj = cropDb[selectedCrop] || cropDb.Tomato;
    const rec = cropObj[selectedSoilForFertilizer] || cropObj.default;

    setFertilizerResult({
      organic: rec.organic || ["Well-decomposed compost @ 8 tons/acre", "Neem Cake @ 100 kg/acre"],
      inorganic: rec.inorganic || ["Urea @ 40 kg/acre", "DAP @ 50 kg/acre", "SSP @ 80 kg/acre"],
      quantity: currentLang === "gu" ? rec.quantityGu : currentLang === "hi" ? rec.quantityHi : rec.quantityEn,
      timing: currentLang === "gu" ? rec.timingGu || "વાવણીના ૩૦ દિવસ પછી." : currentLang === "hi" ? rec.timingHi || "बुवाई के 30 दिन बाद।" : rec.timingEn || "Apply 30 days post sowing."
    });
  };

  useEffect(() => {
    calculateFertilizer();
  }, [selectedCrop, selectedSoilForFertilizer, currentLang]);

  // Handle Voice Assistant query submission
  const handleVoiceSubmit = async (customText?: string) => {
    const queryToUse = customText || voiceQuery;
    if (!queryToUse.trim()) return;

    setVoiceLoading(true);
    setVoiceReply("");
    try {
      const response = await fetch("/api/voice-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: queryToUse, language: currentLang })
      });
      if (response.ok) {
        const data = await response.json();
        setVoiceReply(data.reply);
        // Trigger voice synthesis reading
        speakAloud(data.reply);
      }
    } catch (err) {
      console.error(err);
      setVoiceReply("Failed to connect with voice database. Please check key.");
    } finally {
      setVoiceLoading(false);
    }
  };

  // Convert uploaded file to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "leaf" | "soil") => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      if (type === "leaf") {
        handleLeafAnalysis(base64);
      } else {
        handleSoilAnalysis(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  // Text to speech playback
  const speakAloud = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Stop talking first
      const msg = new SpeechSynthesisUtterance(text);
      
      // Determine suitable voice locale
      if (currentLang === "gu") {
        msg.lang = "gu-IN";
      } else if (currentLang === "hi") {
        msg.lang = "hi-IN";
      } else {
        msg.lang = "en-IN";
      }
      
      msg.rate = 0.95; // Slightly slower for clear farmer understanding
      
      msg.onstart = () => setIsSpeaking(true);
      msg.onend = () => setIsSpeaking(false);
      msg.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(msg);
    } else {
      alert("Text-to-Speech not fully supported in this browser container. Please use a modern Chrome/Safari tab.");
    }
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Farmer Simulated Voice Recording (simulating mic listening with instant translation replies)
  const triggerListening = () => {
    setSpeechActive(true);
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Simulate speech detection
    setTimeout(() => {
      setSpeechActive(false);
      // Generate some farmer-centric realistic audio query depending on language
      let text = "";
      if (currentLang === "gu") {
        text = "કપાસમાં વધારે પાન પીળા પડે છે તે માટે શું કરવું?";
      } else if (currentLang === "hi") {
        text = "टमाटर के पत्ते सिकुड़ रहे हैं, कौन सी दवा डालें?";
      } else {
        text = "How to treat yellowing of cotton crop?";
      }
      setVoiceQuery(text);
      handleVoiceSubmit(text);
    }, 2800);
  };

  return (
    <div className="min-h-screen text-[#1B4332] font-sans flex flex-col pb-16 transition-colors duration-300" style={{ backgroundColor: pageBackground }}>
      {/* Dynamic Navigation Header */}
      <Header 
        currentLang={currentLang} 
        onLangChange={setCurrentLang} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full">
        
        {/* AGRICULTURAL WEATHER HUB - Dynamic Widget */}
        <div className="mb-6 bg-emerald-700 text-white rounded-3xl p-5 md:p-6 shadow-[0_10px_25px_rgba(45,106,79,0.12)] border border-emerald-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6" id="weather-hub">
          <div className="flex-1">
            <h3 className="text-emerald-200 text-xs font-bold tracking-wider uppercase mb-1 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-emerald-300" />
              {t.weatherTitle}
            </h3>
            
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl md:text-5xl font-black font-sans tracking-tight">
                {weatherLoading ? "..." : `${weather?.temp || 32}°C`}
              </span>
              <span className="text-emerald-100 font-semibold text-lg">
                {weather ? (currentLang === "gu" ? "ભાગ મધ્યમ વાદળછાયું" : currentLang === "hi" ? "आंशिक रूप से बादल छाए रहेंगे" : weather.condition) : "Loading..."}
              </span>
            </div>

            <p className="text-emerald-100/90 text-sm mt-3 md:mt-2 max-w-2xl font-sans text-stone-100">
              <strong>{currentLang === "gu" ? "હવામાન સલાહ: " : currentLang === "hi" ? "मौसम सलाह: " : "Agri Advice: "}</strong>
              {weather ? (currentLang === "gu" ? weather.reasonGu : currentLang === "hi" ? weather.reasonHi : weather.reasonEn) : "Fetching agricultural recommendations..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-emerald-800/80 p-4 rounded-2xl border border-emerald-600/50 w-full md:w-auto">
            {/* Region select dropdown */}
            <div className="flex flex-col gap-1 w-full sm:w-auto">
              <label className="text-[10px] md:text-xs text-emerald-300 uppercase font-bold">{t.regionSelect}</label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="bg-emerald-900 border border-emerald-600 text-white text-xs md:text-sm font-semibold py-1.5 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400"
                id="region-selector-dropdown"
              >
                <option value="gujarat">Gujarat (Junagadh / Mehsana)</option>
                <option value="punjab">Punjab (Ludhiana / Bathinda)</option>
                <option value="uttar_pradesh">Uttar Pradesh (Kanpur / Bareilly)</option>
                <option value="maharashtra">Maharashtra (Nashik / Nagpur)</option>
                <option value="karnataka">Karnataka (Dharwad / Mandya)</option>
              </select>
            </div>

            {/* Quick mini indicators */}
            <div className="flex items-center gap-4 justify-between w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-emerald-600/40 pt-2 sm:pt-0 sm:pl-4">
              <div className="flex items-center gap-1">
                <Wind className="w-4 h-4 text-emerald-300" />
                <div className="text-left">
                  <p className="text-[9px] text-emerald-400 font-bold uppercase leading-tight">{t.wind}</p>
                  <p className="text-xs font-semibold">12 km/h</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Droplets className="w-4 h-4 text-emerald-300" />
                <div className="text-left">
                  <p className="text-[9px] text-emerald-400 font-bold uppercase leading-tight">{t.humidity}</p>
                  <p className="text-xs font-semibold">55%</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PAGE 1: HOME TABLET / HUB */}
        {activeTab === "home" && (
          <div id="home-dashboard" className="animate-fade-in">
            {/* Welcome kisan callout */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_10px_25px_rgba(45,106,79,0.06)] border border-emerald-800/10 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-3 border border-emerald-100">
                  <Sparkles className="w-3.5 h-3.5" />
                  Kisan Swasthya Portal 2026
                </div>
                <h2 className="text-2xl md:text-4xl font-extrabold text-emerald-800 tracking-tight leading-tight">
                  {t.welcome}
                </h2>
                <p className="text-stone-600 text-sm md:text-base mt-2 max-w-xl">
                  {t.welcomeSub}
                </p>
              </div>
              <div className="flex items-center gap-4 bg-amber-50 p-4 rounded-2xl border border-amber-200/60 max-w-md w-full">
                <div className="bg-amber-100 text-amber-800 p-2.5 rounded-xl font-bold text-xl">💡</div>
                <p className="text-xs text-amber-900 leading-normal text-left">
                  <strong>{currentLang === "gu" ? "જૈવિક ટીપ:" : currentLang === "hi" ? "जैविक सुझाव:" : "Organic Tip:"}</strong>{" "}
                  {currentLang === "gu" 
                    ? "ટામેટાના પાકમાં જીવાત નિયંત્રણ માટે ૧૦ લીટર ગૌમૂત્ર અને પાનનો ઉકાળો ઉત્તમ પરિણામ આપશે." 
                    : currentLang === "hi" 
                    ? "टमाटर की फसल में कीट नियंत्रण के लिए नीम के तेल का छिड़काव सुबह के समय बहुत प्रभावी रहता है।" 
                    : "Spraying 5% Neem Seed Kernel Extract (NSKE) at early crop stage repels sucking pests naturally."}
                </p>
              </div>
            </div>

            {/* Feature Bento Grid (Vibrant Theme Layout) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="features-bento-grid">
              
              {/* Feature 1 Card - Disease Detection */}
              <div className="bg-white rounded-[32px] p-6 shadow-[0_10px_25px_rgba(45,106,79,0.08)] border border-emerald-800/15 flex flex-col justify-between hover:scale-102 transition-all duration-300 group">
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-2xl mb-4 group-hover:bg-emerald-100 transition-colors">
                    🔍
                  </div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700 mb-1 block">
                    {t.disease}
                  </span>
                  <h3 className="text-xl font-extrabold text-emerald-900 leading-tight mb-2">
                    {currentLang === "gu" ? "છોડના રોગની તપાસ" : currentLang === "hi" ? "पौधों के रोग की जांच" : "Leaf Disease Diagnostic"}
                  </h3>
                  <p className="text-stone-600 text-xs md:text-sm leading-relaxed mb-4">
                    {currentLang === "gu" 
                      ? "પાંદડાનો ફોટો લો અને તરત જ પાક વિહીન રોગો અને પ્રતિકારક ઉપાયોની સંપૂર્ણ માહિતી મેળવો." 
                      : currentLang === "hi" 
                      ? "पत्ती का फोटो लें और तुरंत बीमारी के लक्षण, रोकथाम और सही दवाओं की पूरी जानकारी प्राप्त करें।" 
                      : "Take or upload a photo of your crop leaf for instant neural disease analysis and treatment options."}
                  </p>
                </div>
                <button 
                  onClick={() => setActiveTab("disease")}
                  className="w-full mt-2 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-900/10 cursor-pointer"
                >
                  {t.uploadImage} <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Feature 2 Card - Fertilizer Advisor */}
              <div className="bg-white rounded-[32px] p-6 shadow-[0_10px_25px_rgba(45,106,79,0.08)] border border-yellow-800/10 flex flex-col justify-between hover:scale-102 transition-all duration-300 group">
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-2xl mb-4 group-hover:bg-amber-100 transition-colors">
                    🧪
                  </div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-700 mb-1 block">
                    {t.fertilizer}
                  </span>
                  <h3 className="text-xl font-extrabold text-amber-900 leading-tight mb-2">
                    {currentLang === "gu" ? "ખાતરની સલાહ" : currentLang === "hi" ? "खाद और उर्वरक" : "Nutritive Fertilizer Guide"}
                  </h3>
                  <p className="text-stone-600 text-xs md:text-sm leading-relaxed mb-4">
                    {currentLang === "gu" 
                      ? "તમારા ખેતરના અઢાર પ્રકારના પાક અને જમીન મુજબ કયું ખાતર કેટલા પ્રમાણમાં ક્યારે નાખવું તે શીખો." 
                      : currentLang === "hi" 
                      ? "अपने आलू, गन्ने या धान के खेतों के लिए मिट्टी और फसल अनुसार जैविक खाद की सटीक मात्रा चुनें।" 
                      : "Input crops & field soil type to formulate optimized split ratios of Organic FYM & NPK minerals."}
                  </p>
                </div>
                <button 
                  onClick={() => setActiveTab("fertilizer")}
                  className="w-full mt-2 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-950/10 cursor-pointer"
                >
                  {currentLang === "gu" ? "ખાતર સલાહ મેળવો" : currentLang === "hi" ? "सलाह लें" : "Get Advice"} <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Feature 3 Card - Soil Analysis */}
              <div className="bg-white rounded-[32px] p-6 shadow-[0_10px_25px_rgba(45,106,79,0.08)] border border-stone-800/10 flex flex-col justify-between hover:scale-102 transition-all duration-300 group">
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-stone-100 text-amber-900 flex items-center justify-center font-bold text-2xl mb-4 group-hover:bg-stone-200 transition-colors">
                    ⛰️
                  </div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#8D6E63] mb-1 block">
                    {t.soil}
                  </span>
                  <h3 className="text-xl font-extrabold text-stone-900 leading-tight mb-2">
                    {currentLang === "gu" ? "જમીન વિશ્લેષણ" : currentLang === "hi" ? "मिट्टी परीक्षण" : "Soil Health Classifier"}
                  </h3>
                  <p className="text-stone-600 text-xs md:text-sm leading-relaxed mb-4">
                    {currentLang === "gu" 
                      ? "કાંપવાળી, ચીકણી કે રાતી માટીનો ફોટો અપલોડ કરી કયો પાક અનુકૂળ રહેશે અને સિંચાઈ કેમ કરવી તે નક્કી કરો." 
                      : currentLang === "hi" 
                      ? "काली कपास मिट्टी या बलुई मिट्टी की गुणवत्ता परखने के लिए फोटो अपलोड कर मिट्टी सुधार तकनीकें जानें।" 
                      : "Analyze sand density & soil profiles natively via camera photos or input custom soil varieties."}
                  </p>
                </div>
                <button 
                  onClick={() => setActiveTab("soil")}
                  className="w-full mt-2 py-3 bg-stone-700 hover:bg-stone-800 text-white rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-stone-800/10 cursor-pointer"
                >
                  {currentLang === "gu" ? "માટી ટેસ્ટ કરો" : currentLang === "hi" ? "मिट्टी परखें" : "Classify Soil"} <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Feature 4 Card - Voice Assistant */}
              <div className="bg-white rounded-[32px] p-6 shadow-[0_10px_25px_rgba(45,106,79,0.08)] border border-sky-800/10 flex flex-col justify-between hover:scale-102 transition-all duration-300 group">
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-2xl mb-4 group-hover:bg-sky-100 transition-colors">
                    🗣️
                  </div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-700 mb-1 block">
                    {t.voice}
                  </span>
                  <h3 className="text-xl font-extrabold text-sky-900 leading-tight mb-2">
                    {currentLang === "gu" ? "આવાજ સહાયક" : currentLang === "hi" ? "बोलने वाला सहायक" : "Voice Assistant Kheti"}
                  </h3>
                  <p className="text-stone-600 text-xs md:text-sm leading-relaxed mb-4">
                    {currentLang === "gu" 
                      ? "ગુજરાતી અને હિન્દી ભાષામાં એગ્રિકલ્ચર પ્રશ્નો પૂછો અને આપણી માતૃભાષામાં સચોટ જવાબો સાંભળો." 
                      : currentLang === "hi" 
                      ? "अपनी क्षेत्रीय भाषा हिंदी या गुजराती में सवाल पूछें और आवाज द्वारा तत्काल कृषि उपाय सुनें।" 
                      : "Speak directly to Kheti-Seva in Indian phonetics. Perfect companion for hands-free outdoor farming guidance."}
                  </p>
                </div>
                <button 
                  onClick={() => setActiveTab("voice")}
                  className="w-full mt-2 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-sky-800/10 cursor-pointer"
                >
                  {currentLang === "gu" ? "વાતચીત શરૂ કરો" : currentLang === "hi" ? "बात करें" : "Talk with AI"} <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* QUICK PREVIEW / BOTTOM AUDIO TEASER PANEL */}
            <div className="voice-assistant-bar flex flex-wrap gap-4 justify-between items-center bg-[#1B4332] rounded-[32px] p-4 px-6 md:px-8 text-white shadow-xl mb-4 cursor-pointer" onClick={() => setActiveTab("voice")} id="teaser-voice-bar">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-emerald-800 rounded-xl">🎙️</span>
                <div className="text-left">
                  <p className="text-emerald-300 text-[10px] font-bold uppercase tracking-wider">Kheti-Seva Spark Live</p>
                  <p className="text-xs md:text-sm italic font-medium hidden sm:block">
                    {currentLang === "gu" ? '"મારે કપાસમાં કયા ખાતરનો ઉપયોગ કરવો જોઈએ?"' : currentLang === "hi" ? '"टमाटर के पत्ते पीले होने पर क्या छिड़काव करें?"' : '"How to manage fall armyworm in maize soil?"'}
                  </p>
                  <p className="text-xs md:text-sm italic font-medium sm:hidden">
                    {currentLang === "gu" ? "કૃષિ પ્રશ્નો ગુજરાતીમાં પૂછો" : currentLang === "hi" ? "सवालों के जवाब बोलकर पाएं" : "Talk in Gujarati or Hindi"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="voice-wave hidden md:flex gap-1 items-center">
                  <div className="wave-bar wave-1 bg-emerald-400 w-1 h-3 rounded-full animate-bounce" />
                  <div className="wave-bar wave-2 bg-emerald-300 w-1 h-6 rounded-full animate-pulse" />
                  <div className="wave-bar wave-3 bg-emerald-200 w-1 h-4 rounded-full animate-bounce" />
                  <div className="wave-bar wave-4 bg-emerald-400 w-1 h-7 rounded-full animate-ping" />
                  <div className="wave-bar wave-5 bg-emerald-100 w-1 h-3 rounded-full animate-bounce" />
                </div>
                <div className="px-3 py-1.5 bg-amber-500 rounded-full text-stone-950 font-bold text-xs uppercase shadow-md flex items-center gap-1 hover:scale-105 transition-transform">
                  <span>{currentLang === "gu" ? "ચાલુ કરો" : currentLang === "hi" ? "आवाज सुनें" : "Speak"}</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* PAGE 2: PLANT DISEASE DETECTION */}
        {activeTab === "disease" && (
          <div id="disease-detection-section" className="animate-fade-in max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full border border-emerald-100 uppercase tracking-widest">{t.disease}</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-emerald-900 mt-2">{currentLang === "gu" ? "છોડના રોગની સ્વયં તપાસ" : currentLang === "hi" ? "पौधों की बीमारी का तत्काल निदान" : "Plant Disease Neural Diagnostic"}</h2>
              <p className="text-stone-600 text-sm mt-1">{currentLang === "gu" ? "ટ્યુટોરિયલ સોર્સ લીફ ઇમેજ પસંદ કરો અથવા તમારો પોતાનો પાંદડાનો ફોટો અપલોડ કરો" : currentLang === "hi" ? "परीक्षण पत्ता चुनें या अपना खुद का फोटो डालें और एआई द्वारा रिपोर्ट देखें" : "Upload leaf photo or choose a disease test sample leaf below to run the prediction."}</p>
            </div>

            {/* SAMPLE SAMPLES LISTS (No file available workaround for farmers) */}
            <div className="mb-6 bg-white rounded-3xl p-4 md:p-6 shadow-md border border-emerald-100">
              <h3 className="text-xs font-extrabold text-[#2D6A4F] uppercase tracking-wider mb-3 text-left">🧪 {currentLang === "gu" ? "ઝડપી ડેમો સેમ્પલ: ખેડૂત સગવડ માટે" : currentLang === "hi" ? "त्वरित डेमो सैंपल: किसान सहायता के लिए" : "Quick Test Samples for Testing"}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SAMPLE_LEAF_IMAGES.map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => handleLeafAnalysis(sample.base64)}
                    className="flex items-center gap-3 p-3 bg-emerald-50/50 hover:bg-emerald-100/70 border border-emerald-100 rounded-2xl text-left transition-all active:scale-95 group cursor-pointer"
                    id={`test-${sample.id}`}
                  >
                    <span className="text-2xl">{sample.icon}</span>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-950 leading-tight group-hover:text-emerald-800">{sample.name}</h4>
                      <p className="text-[10px] text-stone-500 leading-none mt-1">{sample.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Drag & Drop Frame */}
            <div className="bg-white rounded-[32px] p-6 md:p-10 shadow-lg border-2 border-dashed border-emerald-300 relative flex flex-col items-center justify-center min-h-[220px]" id="leaf-uploader-container">
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => handleFileChange(e, "leaf")}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                id="leaf-file-input"
              />
              <Upload className="w-12 h-12 text-[#2D6A4F] mb-3 animate-pulse" />
              <p className="font-bold text-emerald-950 text-base md:text-lg mb-1">{t.dragDrop}</p>
              <p className="text-stone-500 text-xs text-center">{currentLang === "gu" ? "અથવા તમારા સ્માર્ટફોન કેમેરાથી સીધો ફોટો કેપ્ચર કરો" : currentLang === "hi" ? "या अपने मोबाइल कैमरे से सीधे पत्ती का फोटो खींचें" : "Supports JPEGs, PNGs, WebP files from device storage"}</p>
              
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-[#2D6A4F] rounded-full text-xs font-bold pointer-events-none">
                <ImageIcon className="w-4 h-4" />
                {t.uploadImage}
              </div>
            </div>

            {/* Error alerts */}
            {diseaseError && (
              <div className="mt-6 p-4 bg-rose-50 text-rose-800 rounded-2xl border border-rose-100 flex items-start gap-2.5 max-w-xl mx-auto text-left">
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Failed to classify crop image</h4>
                  <p className="text-xs mt-1 text-rose-700">{diseaseError}</p>
                </div>
              </div>
            )}

            {/* Loading Indicator */}
            {diseaseLoading && (
              <div className="mt-8 text-center flex flex-col items-center justify-center gap-3 bg-white py-12 rounded-3xl shadow-md">
                <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-700 rounded-full animate-spin" />
                <p className="font-bold text-emerald-950 text-sm animate-pulse">{t.loading}</p>
              </div>
            )}

            {/* Diagnostic Results Card (ResNet50 Smart Output display) */}
            {diseaseResult && (
              <div className="mt-8 bg-white rounded-[32px] overflow-hidden shadow-xl border border-emerald-900/10 text-left animate-slide-up" id="disease-results-panel">
                
                {/* Result header banner */}
                <div className={`p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  diseaseResult.isHealthy ? "bg-emerald-600" : "bg-[#2D6A4F]"
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-3 rounded-2xl">
                      {diseaseResult.isHealthy ? (
                        <CheckCircle className="w-8 h-8 text-white" />
                      ) : (
                        <ShieldAlert className="w-8 h-8 text-amber-300" />
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-100">{t.results}</span>
                      <h3 className="text-xl md:text-2xl font-black">
                        {currentLang === "gu" ? diseaseResult.diseaseNameGujarati : currentLang === "hi" ? diseaseResult.diseaseNameHindi : diseaseResult.diseaseName}
                      </h3>
                      {currentLang !== "en" && (
                        <p className="text-xs text-emerald-100 mt-1">English: {diseaseResult.diseaseName}</p>
                      )}
                    </div>
                  </div>

                  <div className="bg-white/10 px-4 py-2 rounded-2xl text-center self-stretch sm:self-auto flex sm:flex-col justify-between items-center gap-2">
                    <span className="text-xs text-emerald-100">{t.confidence}</span>
                    <span className="text-xl md:text-2xl font-black">
                      {Math.round(diseaseResult.confidence * 100)}%
                    </span>
                  </div>
                </div>

                {/* Main disease features */}
                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Visual Symptoms Column */}
                  <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200/60">
                    <h4 className="font-extrabold text-stone-900 text-sm md:text-base border-b border-stone-200 pb-2 mb-3 flex items-center gap-2">
                      <span className="text-xl">🍁</span> {t.symptoms}
                    </h4>
                    <ul className="space-y-2.5">
                      {(currentLang === "gu" ? diseaseResult.symptomsGu : currentLang === "hi" ? diseaseResult.symptomsHi : diseaseResult.symptomsEn).map((sym, idx) => (
                        <li key={idx} className="text-xs text-stone-700 leading-relaxed flex items-start gap-1.5 text-left">
                          <span className="text-[#2D6A4F] mt-1 font-bold">▪</span>
                          <span>{sym}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Immediate Cure recommendations Column */}
                  <div className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-100">
                    <h4 className="font-extrabold text-emerald-900 text-sm md:text-base border-b border-emerald-100 pb-2 mb-3 flex items-center gap-2">
                      <span className="text-xl">💊</span> {t.recommendations}
                    </h4>
                    <ul className="space-y-2.5">
                      {(currentLang === "gu" ? diseaseResult.recommendationsGu : currentLang === "hi" ? diseaseResult.recommendationsHi : diseaseResult.recommendationsEn).map((rec, idx) => (
                        <li key={idx} className="text-xs text-stone-800 leading-relaxed flex items-start gap-1.5 text-left">
                          <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] mt-0.5 flex-shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Agronomic Prevention Tips Column */}
                  <div className="bg-amber-50/40 p-5 rounded-2xl border border-amber-100">
                    <h4 className="font-extrabold text-amber-900 text-sm md:text-base border-b border-amber-100 pb-2 mb-3 flex items-center gap-2">
                      <span className="text-xl">🛡️</span> {t.prevention}
                    </h4>
                    <ul className="space-y-2.5">
                      {(currentLang === "gu" ? diseaseResult.preventionGu : currentLang === "hi" ? diseaseResult.preventionHi : diseaseResult.preventionEn).map((pre, idx) => (
                        <li key={idx} className="text-xs text-stone-800 leading-relaxed flex items-start gap-1.5 text-left">
                          <span className="text-amber-600 mt-1 font-bold">✔</span>
                          <span>{pre}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* Read aloud guide button */}
                <div className="bg-stone-50 px-6 py-4 border-t border-stone-200/60 flex flex-wrap gap-4 items-center justify-between">
                  <span className="text-xs text-stone-500 font-sans">{currentLang === "gu" ? "માહિતી ઓડિયો સાંભળવા બટન દબાવો:" : currentLang === "hi" ? "जानकारी को जोर से सुनने के लिए बटन दबाएं:" : "Want to listen to details aloud?"}</span>
                  <div className="flex gap-2">
                    {isSpeaking ? (
                      <button
                        onClick={stopSpeaking}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <VolumeX className="w-4 h-4" /> Stop Audio
                      </button>
                    ) : (
                      <button
                        onClick={() => speakAloud(currentLang === "gu" ? diseaseResult.diseaseNameGujarati + ". " + diseaseResult.recommendationsGu.join(". ") : currentLang === "hi" ? diseaseResult.diseaseNameHindi + ". " + diseaseResult.recommendationsHi.join(". ") : diseaseResult.diseaseName + ". " + diseaseResult.recommendationsEn.join(". "))}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <Volume2 className="w-4 h-4 text-emerald-300" /> Listen Aloud (ઓડિયો પ્લે)
                      </button>
                    )}
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

        {/* PAGE 3: FERTILIZER ADVISOR */}
        {activeTab === "fertilizer" && (
          <div id="fertilizer-advisor-section" className="animate-fade-in max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <span className="px-3 py-1 bg-amber-50 text-amber-800 text-xs font-bold rounded-full border border-amber-100 uppercase tracking-widest">{t.fertilizer}</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-amber-950 mt-2">{currentLang === "gu" ? "અદ્યતન રાસાયણિક અને સેન્દ્રિય ખાતર સલાહ" : currentLang === "hi" ? "उन्नत जैविक एवं रासायनिक खाद सलाहकार" : "Nutritive Plant Fertilizer Advisor"}</h2>
              <p className="text-stone-600 text-sm mt-1">{currentLang === "gu" ? "જમીનમાં ખાતર નાખતાં પહેલાં તમારા પાક અને માટીની વેરાયટી કસ્ટમાઇઝ કરો" : currentLang === "hi" ? "खेत में खाद डालने से पहले अपने फसल एवं मिट्टी प्रकार का मिलान करें" : "Input crop variety matched with land details to yield highly mineralized crops."}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              
              {/* Form Input Selector card */}
              <div className="bg-white rounded-[32px] p-6 shadow-lg border border-stone-200/60 md:col-span-1 h-fit">
                <h3 className="font-extrabold text-emerald-950 text-base mb-4 flex items-center gap-2">
                  <span>🌾</span> {currentLang === "gu" ? "પસંદગી કરો" : currentLang === "hi" ? "विकल्प चुनें" : "Select Inputs"}
                </h3>

                {/* Crop select */}
                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="text-xs font-extrabold text-stone-700 uppercase tracking-wide">{t.crop}</label>
                  <select
                    value={selectedCrop}
                    onChange={(e) => setSelectedCrop(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl py-2 px-3 text-stone-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    id="fertilizer-crop-selector"
                  >
                    {["Tomato", "Potato", "Rice", "Wheat", "Cotton", "Groundnut", "Sugarcane", "Onion", "Chilli", "Brinjal"].map((cr) => (
                      <option key={cr} value={cr}>{cr}</option>
                    ))}
                  </select>
                </div>

                {/* Soil select */}
                <div className="flex flex-col gap-1.5 mb-6">
                  <label className="text-xs font-extrabold text-stone-700 uppercase tracking-wide">{t.soilType}</label>
                  <select
                    value={selectedSoilForFertilizer}
                    onChange={(e) => setSelectedSoilForFertilizer(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl py-2 px-3 text-stone-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    id="fertilizer-soil-selector"
                  >
                    <option value="alluvial">Alluvial Soil (કાંપની જમીન)</option>
                    <option value="black">Black Cotton Soil (કાળી જમીન)</option>
                    <option value="clayey">Clayey Soil (ચીકણી માટી)</option>
                    <option value="red">Red Soil (રાતી જમીન)</option>
                    <option value="sandy">Sandy Soil (રેતાળ જમીન)</option>
                  </select>
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-[#2D6A4F] mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] text-stone-700 leading-normal">
                    {currentLang === "gu" 
                      ? "પાકના સંતુલિત વિકાસ માટે યુરિયા ઉપરાંત ફોસ્ફરસ (DAP/SSP) નું પ્રમાણ જાળવવું અગત્યનું છે." 
                      : currentLang === "hi" 
                      ? "संतुलित विकास हेतु रासायनिक उर्वरकों के साथ गोबर की कच्ची खाद के बजाय हमेशा अच्छे से सड़ी हुई खाद ही डालें।" 
                      : "Apply Phosphorus & Zinc basal doses before top dressing Nitrogens."}
                  </p>
                </div>
              </div>

              {/* Suggestions results display */}
              <div className="md:col-span-2 space-y-6">
                
                {fertilizerResult ? (
                  <div className="bg-white rounded-[32px] p-6 md:p-8 shadow-xl border border-amber-900/10 space-y-6" id="fertilizer-results">
                    
                    {/* Header showing crop and soil combo */}
                    <div className="border-b border-stone-100 pb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] bg-amber-500 text-stone-900 font-bold px-2 py-0.5 rounded uppercase">{t.fertilizer}</span>
                        <h3 className="text-xl md:text-2xl font-black text-amber-950 mt-1">
                          {selectedCrop} - {selectedSoilForFertilizer.toUpperCase()}
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-stone-500">{t.status}</span>
                        <p className="text-xs text-emerald-800 font-extrabold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> High Yield Diet Plan
                        </p>
                      </div>
                    </div>

                    {/* Split list: organic vs chemical */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      
                      {/* Organic compost suggestions */}
                      <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100/60">
                        <h4 className="font-extrabold text-emerald-950 text-sm md:text-base mb-3 flex items-center gap-1.5">
                          🪴 {t.organic}
                        </h4>
                        <ul className="space-y-2.5">
                          {fertilizerResult.organic.map((org, index) => (
                            <li key={index} className="text-xs text-stone-800 leading-relaxed flex items-start gap-1.5">
                              <span className="text-emerald-700">•</span>
                              <span>{org}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Chemical inorganic fertilizers suggestions */}
                      <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-100/60">
                        <h4 className="font-extrabold text-amber-950 text-sm md:text-base mb-3 flex items-center gap-1.5">
                          🧪 {t.inorganic}
                        </h4>
                        <ul className="space-y-2.5">
                          {fertilizerResult.inorganic.map((ino, index) => (
                            <li key={index} className="text-xs text-stone-800 leading-relaxed flex items-start gap-1.5">
                              <span className="text-amber-600 font-bold">•</span>
                              <span>{ino}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>

                    {/* Quantity split and timings description info */}
                    <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200">
                      
                      <div className="mb-4">
                        <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">{t.quantity}</p>
                        <p className="text-xs md:text-sm font-semibold text-stone-800 mt-1">{fertilizerResult.quantity}</p>
                      </div>

                      <div>
                        <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">{t.timing}</p>
                        <p className="text-xs md:text-sm font-semibold text-stone-800 mt-1">{fertilizerResult.timing}</p>
                      </div>

                    </div>

                    {/* Listen via Audio translation button */}
                    <div className="pt-2 flex flex-wrap gap-4 items-center justify-between border-t border-stone-100">
                      <span className="text-xs text-stone-500 font-sans">{currentLang === "gu" ? "ખાતરની વિગતવાર ઓડિયો સાંભળવા દબાવો:" : currentLang === "hi" ? "खाद मार्गदर्शन जोर से सुनने के लिए:" : "Play fertilizer advice voiceover:"}</span>
                      {isSpeaking ? (
                        <button
                          onClick={stopSpeaking}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <VolumeX className="w-4 h-4" /> Stop Audio
                        </button>
                      ) : (
                        <button
                          onClick={() => speakAloud(`${selectedCrop} fertilizer routine description. Quantity recommended. ${fertilizerResult.quantity}. Timing recommended: ${fertilizerResult.timing}`)}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                        >
                          <Volume2 className="w-4 h-4 text-emerald-300" /> Play Audio Advice
                        </button>
                      )}
                    </div>

                  </div>
                ) : (
                  <div className="text-center bg-white p-8 rounded-3xl border border-stone-200">
                    <p className="text-stone-500 text-sm">Loading options...</p>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* PAGE 4: SOIL ANALYSIS */}
        {activeTab === "soil" && (
          <div id="soil-analysis-section" className="animate-fade-in max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <span className="px-3 py-1 bg-amber-50 text-amber-800 text-xs font-bold rounded-full border border-amber-100 uppercase tracking-widest">{t.soil}</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#8D6E63] mt-2">{currentLang === "gu" ? "ખેતરની જમીન ગુણવત્તા વિશ્લેષણ" : currentLang === "hi" ? "खेत की मिट्टी गुणवत्ता विश्लेषण" : "Agricultural Soil Analyzer"}</h2>
              <p className="text-stone-600 text-sm mt-1">{currentLang === "gu" ? "માટીનો ફોટો અપલોડ કરી પ્રકાર અને પિયત કલાકોની માહિતી મેળવો" : currentLang === "hi" ? "मिट्टी की फोटो अपलोड करें और बुवाई हेतु श्रेष्ठ फसलों की सूची जानें" : "Upload soil sample image or select manual type below to receive treatment advice."}</p>
            </div>

            {/* Quick manual selection if soil camera is unavailable */}
            <div className="mb-6 bg-white rounded-3xl p-5 shadow-sm border border-stone-200 text-left">
              <h3 className="text-xs font-extrabold text-[#8D6E63] uppercase tracking-wider mb-2">{t.manualSelect}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50/50 p-2 rounded-2xl">
                {SAMPLE_SOIL_IMAGES.map((sl) => (
                  <button
                    key={sl.id}
                    onClick={() => handleSoilAnalysis(sl.key, true)}
                    className="flex items-center gap-2.5 p-3 rounded-xl border border-stone-200/80 bg-white hover:bg-amber-50 hover:border-amber-400 font-bold text-xs text-stone-900 transition-all cursor-pointer"
                    id={`test-${sl.id}`}
                  >
                    <span>{sl.icon}</span>
                    <span>{sl.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Soil Uploader Container */}
            <div className="bg-white rounded-[32px] p-6 md:p-10 shadow-lg border-2 border-dashed border-amber-300 relative flex flex-col items-center justify-center min-h-[220px]" id="soil-uploader-container">
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => handleFileChange(e, "soil")}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                id="soil-file-input"
              />
              <Upload className="w-12 h-12 text-[#8D6E63] mb-3 animate-pulse" />
              <p className="font-bold text-stone-950 text-base md:text-lg mb-1">{t.dragDrop}</p>
              <p className="text-stone-500 text-xs text-center">{currentLang === "gu" ? "અથવા તમારા સ્માર્ટફોન ગેલેરીમાંથી માટીનો ફોટો પસંદ કરો" : currentLang === "hi" ? "या सीधे अपने खेत की मिट्टी का फोटो लेकर क्लासिफाई करें" : "Upload JPEG or webp files representing visual texture of soil"}</p>
              
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-stone-100 text-[#8D6E63] rounded-full text-xs font-bold pointer-events-none">
                <ImageIcon className="w-4 h-4" />
                {t.uploadImage}
              </div>
            </div>

            {/* Processing state */}
            {soilLoading && (
              <div className="mt-8 text-center flex flex-col items-center justify-center gap-3 bg-white py-12 rounded-3xl shadow-md">
                <div className="w-12 h-12 border-4 border-amber-200 border-t-[#8D6E63] rounded-full animate-spin" />
                <p className="font-bold text-stone-900 text-sm animate-pulse">{t.loading}</p>
              </div>
            )}

            {/* Error alerts */}
            {soilError && (
              <div className="mt-6 p-4 bg-rose-50 text-rose-800 rounded-2xl border border-rose-100 flex items-start gap-2.5 max-w-xl mx-auto text-left">
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Failed to classify soil sample</h4>
                  <p className="text-xs mt-1 text-rose-700">{soilError}</p>
                </div>
              </div>
            )}

            {/* Soil Diagnostic scorecard */}
            {soilResult && (
              <div className="mt-8 bg-white rounded-[32px] overflow-hidden shadow-xl border border-stone-200 text-left animate-slide-up" id="soil-classification-panel">
                
                <div className="p-6 bg-[#8D6E63] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-3 rounded-2xl">
                      <TrendingUp className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-stone-200">{t.results}</span>
                      <h3 className="text-xl md:text-2xl font-black">
                        {currentLang === "gu" ? soilResult.soilTypeGujarati : currentLang === "hi" ? soilResult.soilTypeHindi : soilResult.soilType}
                      </h3>
                      {currentLang !== "en" && (
                        <p className="text-xs text-stone-100 mt-1">English: {soilResult.soilType}</p>
                      )}
                    </div>
                  </div>

                  <div className="bg-white/10 px-4 py-2 rounded-2xl text-center self-stretch sm:self-auto flex sm:flex-col justify-between items-center gap-2">
                    <span className="text-xs text-stone-200">{t.confidence}</span>
                    <span className="text-xl md:text-2xl font-black">{Math.round(soilResult.confidence * 100)}%</span>
                  </div>
                </div>

                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Suitable Crops container */}
                  <div className="bg-emerald-50/40 p-5 rounded-2xl border border-emerald-100">
                    <h4 className="font-extrabold text-emerald-900 text-sm md:text-base border-b border-emerald-100 pb-2 mb-3">
                      🌱 {t.suitableCrops}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(currentLang === "gu" ? soilResult.suitableCropsGu : currentLang === "hi" ? soilResult.suitableCropsHi : soilResult.suitableCropsEn).map((cr, i) => (
                        <span key={i} className="px-3 py-1.5 bg-white border border-emerald-200 rounded-xl text-xs text-emerald-950 font-bold">
                          {cr}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Fertilizers suggestions */}
                  <div className="bg-amber-50/40 p-5 rounded-2xl border border-amber-100">
                    <h4 className="font-extrabold text-amber-900 text-sm md:text-base border-b border-amber-100 pb-2 mb-3">
                      🧪 {currentLang === "gu" ? "ભલામણ કરેલ ખાતરો" : currentLang === "hi" ? "सुझाये गए उर्वरक" : "Target Supplements"}
                    </h4>
                    <ul className="space-y-2">
                      {(currentLang === "gu" ? soilResult.fertilizersGu : currentLang === "hi" ? soilResult.fertilizersHi : soilResult.fertilizersEn).map((fe, i) => (
                        <li key={i} className="text-xs text-stone-800 font-medium flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-amber-600 rounded-full" />
                          <span>{fe}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Physical soil improvements */}
                  <div className="bg-white p-5 rounded-2xl border border-stone-200">
                    <h4 className="font-extrabold text-stone-900 text-sm md:text-base border-b border-stone-200 pb-2 mb-3 flex items-center gap-1.5">
                      🚜 {t.improvementTech}
                    </h4>
                    <ul className="space-y-2.5">
                      {(currentLang === "gu" ? soilResult.improvementGu : currentLang === "hi" ? soilResult.improvementHi : soilResult.improvementEn).map((im, i) => (
                        <li key={i} className="text-xs text-stone-700 leading-relaxed flex items-start gap-1">
                          <span className="text-stone-800 font-bold">•</span>
                          <span>{im}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Irrigation management guidance */}
                  <div className="bg-sky-50/40 p-5 rounded-2xl border border-sky-100">
                    <h4 className="font-extrabold text-sky-900 text-sm md:text-base border-b border-sky-100 pb-2 mb-3 flex items-center gap-1.5">
                      💧 {t.irrigationGuide}
                    </h4>
                    <ul className="space-y-2.5">
                      {(currentLang === "gu" ? soilResult.irrigationGu : currentLang === "hi" ? soilResult.irrigationHi : soilResult.irrigationEn).map((ir, i) => (
                        <li key={i} className="text-xs text-stone-800 leading-relaxed flex items-start gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-sky-600 flex-shrink-0 mt-0.5" />
                          <span>{ir}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                <div className="bg-stone-50 px-6 py-4 border-t border-stone-200/60 flex flex-wrap gap-4 items-center justify-between">
                  <span className="text-xs text-stone-500 font-sans">{currentLang === "gu" ? "જમીનના ઓડિયો વાંચન માટે દબાવો:" : currentLang === "hi" ? "मिट्टी परीक्षा रिपोर्ट जोर से सुनें:" : "Listen to soil diagnostics readout:"}</span>
                  {isSpeaking ? (
                    <button
                      onClick={stopSpeaking}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <VolumeX className="w-4 h-4" /> Stop Audio
                    </button>
                  ) : (
                    <button
                      onClick={() => speakAloud(`${soilResult.soilType} classification details. Suitable crops: ${soilResult.suitableCropsEn.join(", ")}`)}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Volume2 className="w-4 h-4 text-emerald-300" /> Read Soil Details (ઓડિયો પ્લે)
                    </button>
                  )}
                </div>

              </div>
            )}

          </div>
        )}

        {/* PAGE 5: VOICE ASSISTANT */}
        {activeTab === "voice" && (
          <div id="voice-assistant-section" className="animate-fade-in max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <span className="px-3 py-1 bg-sky-50 text-sky-800 text-xs font-bold rounded-full border border-sky-100 uppercase tracking-widest">{t.voice}</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-stone-900 mt-2">🗣️ Kheti-Seva Khedut Voice Companion</h2>
              <p className="text-stone-600 text-sm mt-1">{currentLang === "gu" ? "તમારા મોબાઈલમાં ગુજરાતી કે હિન્દીમાં બોલીને દવા કે ખાતર વિશે પ્રશ્નો પૂછો" : currentLang === "hi" ? "अपने फोन माइक द्वारा कोई भी खेती संबंधित प्रश्न पूछें और तत्पर उत्तर पाएं" : "Speak hands-free utilizing localized Speech-to-Text neural feedback loops."}</p>
            </div>

            {/* Speech Wave / Mic Center Box */}
            <div className="bg-white rounded-[32px] p-6 md:p-8 shadow-xl border border-stone-200 text-center space-y-6">
              
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={triggerListening}
                  className={`w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all ${
                    speechActive 
                      ? "bg-rose-600 animate-pulse text-white scale-110 shadow-2xl shadow-rose-950/20" 
                      : "bg-[#2D6A4F] hover:bg-[#1B4332] text-white shadow-xl hover:scale-105 cursor-pointer"
                  }`}
                  id="voice-mic-main-button"
                >
                  {speechActive ? (
                    <Mic className="w-12 h-12 text-white animate-spin" />
                  ) : (
                    <Mic className="w-12 h-12 text-white" />
                  )}
                  <span className="text-[10px] font-extrabold uppercase mt-1 tracking-wider">
                    {speechActive ? "LISTENING" : t.startVoice}
                  </span>
                </button>
              </div>

              {speechActive && (
                <div className="flex justify-center gap-1.5 h-8 items-center">
                  <div className="w-1 bg-[#2D6A4F] h-4 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                  <div className="w-1 bg-amber-500 h-8 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                  <div className="w-1 bg-sky-500 h-5 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }} />
                  <div className="w-1 bg-rose-500 h-7 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }} />
                  <div className="w-1 bg-emerald-500 h-3 rounded-full animate-bounce" style={{ animationDelay: "0.5s" }} />
                </div>
              )}

              {/* Chat Input form */}
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voiceQuery}
                    onChange={(e) => setVoiceQuery(e.target.value)}
                    placeholder={t.speakGujarati}
                    className="flex-1 bg-stone-50 border border-stone-300 rounded-2xl py-3 px-4 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    onKeyDown={(e) => e.key === "Enter" && handleVoiceSubmit()}
                    id="voice-text-input-field"
                  />
                  <button
                    onClick={() => handleVoiceSubmit()}
                    disabled={voiceLoading}
                    className="py-3 px-6 bg-[#2D6A4F] text-white rounded-2xl font-bold text-sm tracking-wider hover:bg-emerald-800 transition-colors disabled:opacity-50 cursor-pointer"
                    id="voice-submit-button"
                  >
                    {voiceLoading ? "..." : t.submit}
                  </button>
                </div>

                {/* Local chat suggestions */}
                <div className="text-left">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest pl-1 mb-2">💡 Quick suggestions / ઉદાહરણો પ્રશ્ન:</p>
                  <div className="flex flex-wrap gap-2">
                    {(currentLang === "en" ? chatSuggestions.en : currentLang === "hi" ? chatSuggestions.hi : chatSuggestions.gu).map((sug, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setVoiceQuery(sug);
                          handleVoiceSubmit(sug);
                        }}
                        className="px-3 py-1.5 bg-stone-100 hover:bg-emerald-50 hover:text-emerald-900 border border-stone-200 rounded-xl text-xs text-stone-700 transition-colors cursor-pointer text-left font-medium"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Response Output Box */}
            {(voiceReply || voiceLoading) && (
              <div className="mt-8 bg-white rounded-[32px] p-6 md:p-8 shadow-xl border border-stone-200 text-left animate-slide-up" id="voice-response-panel">
                <div className="flex items-center gap-2 mb-3">
                  <span className="p-1 px-2.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded uppercase">
                    {t.voiceResponse}
                  </span>
                  {voiceLoading && (
                    <span className="text-xs text-stone-400 animate-pulse">Thinking agricultural diagnostics...</span>
                  )}
                </div>

                {voiceLoading ? (
                  <div className="space-y-2 py-2">
                    <div className="h-4 bg-stone-100 animate-pulse rounded w-3/4" />
                    <div className="h-4 bg-stone-100 animate-pulse rounded w-1/2" />
                  </div>
                ) : (
                  <div>
                    <p className="text-stone-900 font-extrabold text-base md:text-lg leading-relaxed">
                      {voiceReply}
                    </p>

                    {/* Audio controls */}
                    <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between">
                      <span className="text-xs text-stone-400">Kheti-Seva neural vocal playback</span>
                      <div className="flex gap-2">
                        {isSpeaking ? (
                          <button
                            onClick={stopSpeaking}
                            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <VolumeX className="w-3.5 h-3.5" /> Stop Voice
                          </button>
                        ) : (
                          <button
                            onClick={() => speakAloud(voiceReply)}
                            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-emerald-200" /> Play Voice (ફરી સાંભળો)
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="text-center py-8 text-stone-500 font-sans text-xs border-t border-emerald-900/5 mt-12 bg-white/40">
        <p className="font-semibold text-emerald-900/60">🌱 AI Smart Farming Assistant (India Focused) © 2026</p>
        <p className="text-[10px] text-stone-400 mt-1">Empowering local Indian smallholder farmers with ResNet50 vision & multilingual voice companions</p>
      </footer>
    </div>
  );
}
