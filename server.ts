import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

// Initialize Gemini SDK with telemetry User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const app = express();
const PORT = 3000;

// Use high limits for base64 uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Dynamic Indian farming regions weather simulator
const REGION_WEATHER: Record<string, { temp: number; condition: string; humidity: number; rainWarning: boolean; windSpeed: number }> = {
  punjab: { temp: 34, condition: "Sunny", humidity: 45, rainWarning: false, windSpeed: 10 },
  gujarat: { temp: 36, condition: "Partly Cloudy", humidity: 55, rainWarning: false, windSpeed: 15 },
  uttar_pradesh: { temp: 29, condition: "Light Rain Coming", humidity: 82, rainWarning: true, windSpeed: 8 },
  maharashtra: { temp: 28, condition: "Heavy Rain Warning", humidity: 95, rainWarning: true, windSpeed: 25 },
  karnataka: { temp: 30, condition: "Clear Sky", humidity: 60, rainWarning: false, windSpeed: 12 },
};

// GET /api/weather
app.get("/api/weather", (req, res) => {
  const region = (req.query.region as string) || "gujarat";
  const weather = REGION_WEATHER[region] || REGION_WEATHER.gujarat;

  let canSpray = true;
  let canFertilize = true;
  let reasonEn = "Conditions are highly favorable for crop spraying and fertilizer application.";
  let reasonHi = "फसल पर छिड़काव और उर्वरक डालने के लिए स्थितियां अत्यधिक अनुकूल हैं।";
  let reasonGu = "પાક ઉપર છંટકાવ અને ખાતર નાખવા માટે હવામાન અનુકૂળ છે.";

  if (weather.rainWarning && weather.condition.includes("Heavy")) {
    canSpray = false;
    canFertilize = false;
    reasonEn = "Heavy rain and strong winds are expected. Do NOT spray pesticides or apply fertilizers as they will wash away!";
    reasonHi = "भारी बारिश और तेज हवाओं की संभावना है। कीटनाशकों का छिड़काव या उर्वरक न डालें क्योंकि वे बह जाएंगे!";
    reasonGu = "ભારે વરસાદ અને તેજ પવનની સંભાવના છે. જંતુનાશકોનો ચંટકાવ કરશો નહીં નહિતર તે ધોવાઈ જશે!";
  } else if (weather.rainWarning) {
    canSpray = false; // Spraying is risky
    canFertilize = true; // Perfect for top-dressing nitrogen!
    reasonEn = "Light rain is expected. Ideal for urea/fertilizer top-dressing. Avoid liquid pesticide spraying as it might get diluted.";
    reasonHi = "हल्की बारिश की उम्मीद है। यूरिया डालने के लिए उपयुक्त। तरल कीटनाशक के छिड़काव से बचें क्योंकि यह धुल सकता है।";
    reasonGu = "હળવા વરસાદની સંભાવના છે. યુરિયા તેમજ ખાતર નાખવા માટે ઉત્તમ સમય. પ્રવાહી જંતુનાશક છંટકાવ ટાળો કારણ કે તે ધોવાઈ શકે છે.";
  } else if (weather.temp > 35) {
    canSpray = false; // Too hot, pesticides can burn crop leaves
    reasonEn = "Temperature exceeds 35°C. Avoid spraying midday to prevent leaf burn; spray during early morning or evening hours.";
    reasonHi = "तापमान 35°C से अधिक है। पत्तियों के जलने से बचाने के लिए दोपहर में छिड़काव से बचें; सुबह या शाम को छिड़काव करें।";
    reasonGu = "તાપમાન ૩૫ ડિગ્રીથી વધુ છે. બપોરે છંટકાવ કરવાનું ટાળો જેથી પાન બળી ન જાય; વહેલી સવારે અથવા સાંજે છંટકાવ કરો.";
  }

  res.json({
    temp: weather.temp,
    condition: weather.condition,
    humidity: weather.humidity,
    rainWarning: weather.rainWarning,
    canSpray,
    canFertilize,
    reasonEn,
    reasonHi,
    reasonGu,
  });
});

// POST /api/analyze-plant
app.post("/api/analyze-plant", async (req, res) => {
  const { imageBase64 } = req.body;

  if (!imageBase64) {
    return res.status(400).json({ error: "Missing leaf image data." });
  }

  try {
    const isApiKeyConfigured = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";

    if (!isApiKeyConfigured) {
      // Return high-fidelity fallback Mock response for testing locally without API key
      console.log("No Gemini API key detected. Serving smart agricultural mock response.");
      return res.json({
        diseaseName: "Tomato Early Blight",
        diseaseNameHindi: "टमाटर का अगेती झुलसा (Early Blight)",
        diseaseNameGujarati: "ટમેટાનો આગોતરો ઝુલસો",
        isHealthy: false,
        confidence: 0.94,
        symptomsEn: [
          "Dark spots with concentric rings 'bullseye' pattern on older leaves.",
          "Yellowing surrounding leaf lesions.",
          "Premature defoliation resulting in sunscald on tomato fruits.",
        ],
        symptomsHi: [
          "पुरानी पत्तियों पर संकेंद्रित छल्लों 'बुलआई' पैटर्न के साथ गहरे धब्बे।",
          "घावों के चारों ओर पत्तियों का पीला पड़ना।",
          "समय से पहले पत्तियां गिरना जिससे फलों पर धूप की कालिमा लग सकती है।",
        ],
        symptomsGu: [
          "જૂના પાંદડા પર ગોળાકાર 'બુલસાઇ' ભાત વાળા ઘેરા ડાઘા દેખાવાં.",
          "સડેલા ભાગોની આજુબાજુ પાંદડા પીળા પડવા.",
          "સમય વગર પાંદડા ખરી પડવા અને ફળ ઉપર તડકાના ડાઘ પડવા."
        ],
        recommendationsEn: [
          "Apply copper-based fungicides or Mancozeb as per recommended dosage.",
          "Prune lower leaves to facilitate airflow and reduce humidity near the ground.",
          "Practice drip irrigation rather than overhead sprinkling to keep foliage dry.",
        ],
        recommendationsHi: [
          "अनुशंसित खुरप अनुसार कॉपर-आधारित कवकनाशी या मैंकोजेब का प्रयोग करें।",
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
          "Keep the farm free of weed hosts and tomato crop residues.",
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
        ],
      });
    }

    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64,
      },
    };

    const promptText = `
You are an expert plant pathologist specialized in Indian agriculture. 
Analyze this plant leaf image. Provide detailed diagnostics about any disease present, or confirm if the plant is healthy.
You MUST respond with a strictly matching JSON object representing the analysis. Provide accurate localized names and text translations in Hindi and Gujarati.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, { text: promptText }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "diseaseName",
            "diseaseNameHindi",
            "diseaseNameGujarati",
            "isHealthy",
            "confidence",
            "symptomsEn",
            "symptomsHi",
            "symptomsGu",
            "recommendationsEn",
            "recommendationsHi",
            "recommendationsGu",
            "preventionEn",
            "preventionHi",
            "preventionGu",
          ],
          properties: {
            diseaseName: { type: Type.STRING, description: "Name of the disease in English, or 'Healthy Plant' if healthy" },
            diseaseNameHindi: { type: Type.STRING, description: "Name of the disease translated beautifully into Hindi" },
            diseaseNameGujarati: { type: Type.STRING, description: "Name of the disease translated beautifully into Gujarati" },
            isHealthy: { type: Type.BOOLEAN, description: "Whether the plant is completely healthy (true) or displays a disease/deficiency (false)" },
            confidence: { type: Type.NUMBER, description: "A confidence score decimal between 0.0 and 1.0" },
            symptomsEn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of visual symptoms visible or typical of the disease in English" },
            symptomsHi: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of symptoms in Hindi" },
            symptomsGu: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of symptoms in Gujarati" },
            recommendationsEn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Treatment and cure recommendations (organic and chemical) in English" },
            recommendationsHi: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Treatment recommendations in Hindi" },
            recommendationsGu: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Treatment recommendations in Gujarati" },
            preventionEn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Disease preventative agronomic practices in English" },
            preventionHi: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Prevention tips in Hindi" },
            preventionGu: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Prevention tips in Gujarati" },
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text.trim());
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Disease Analysis Error:", error);
    res.status(500).json({ error: "Failed to analyze the leaf image. " + error.message });
  }
});

// POST /api/analyze-soil
app.post("/api/analyze-soil", async (req, res) => {
  const { imageBase64, manualSoilSelection } = req.body;

  try {
    const isApiKeyConfigured = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";

    if (!isApiKeyConfigured || (!imageBase64 && manualSoilSelection)) {
      // If no API key or purely manual soil selection is provided, return rich local database recommendations immediately!
      const mockSoilDatabase: Record<string, any> = {
        clayey: {
          soilType: "Clayey Soil",
          soilTypeHindi: "चिकनी मिट्टी (Clayey)",
          soilTypeGujarati: "ચીકણી માટી",
          confidence: 0.95,
          suitableCropsEn: ["Rice (Paddy)", "Wheat", "Sugarcane", "Gram/Chickpea"],
          suitableCropsHi: ["धान (चावल)", "गेहूं", "गन्ना", "चना"],
          suitableCropsGu: ["ડાંગર (ચોખા)", "ઘઉં", "શેરડી", "ચણા"],
          fertilizersEn: ["Ammonium Sulfate", "FYM (Farmyard Manure)", "Gypsum (to loosen structure)", "Vermicompost"],
          fertilizersHi: ["अमोनियम सल्फेट", "गोबर की सड़ांध खाद", "जिप्सम (मिट्टी ढीली करने के लिए)", "केंचुआ खाद (वर्मीकंपोस्ट)"],
          fertilizersGu: ["એમોનિયમ સલ્ફેટ", "છાણિયું ખાતર", "જીપ્સમ (માટી પોચી કરવા)", "અળસિયાનું ખાતર (વર્મીકમ્પોસ્ટ)"],
          improvementEn: [
            "Incorporate coarse organic aggregates to improve aeration.",
            "Avoid tilling or machinery operation when soil is waterlogged to prevent soil compaction.",
            "Build proper raised beds to optimize runoff and prevent root rot."
          ],
          improvementHi: [
            "वायुसंचार में सुधार के लिए मोटे जैविक तत्वों को मिलाएं।",
            "मिट्टी के जमाव को रोकने के लिए जलभराव होने पर जुताई से बचें।",
            "उठी हुई क्यारियों का निर्माण करें ताकि जल निकासी बेहतर हो सके।"
          ],
          improvementGu: [
            "હવા ઉજાસ વધારવા હેતુ સેન્દ્રિય પદાર્થો પુષ્કળ માત્રામાં ઉમેરો.",
            "માટી પણાના દબાણને રોકવા માટે ખેતરમાં પાણી ભરાયું હોય ત્યારે વાવણી/ખેડાણ ટાળો.",
            "યોગ્ય નિકાસ વાળા નીક પાળા પદ્ધતિથી વાવણી કરો."
          ],
          irrigationEn: [
            "Use alternate wetting and drying methods.",
            "Irrigate slowly to allow deep water absorption.",
            "Drain excess stagnant water promptly from flat fields."
          ],
          irrigationHi: [
            "वैकल्पिक गीला और सुखाने (AWD) की पद्धति का उपयोग करें।",
            "धीमी दर से पानी दें ताकि नीचे तक नमी पहुंच सके।",
            "समतल खेतों से अतिरिक्त रुके हुए पानी को तुरंत बाहर निकालें।"
          ],
          irrigationGu: [
            "વૈકલ્પિક ભીની અને સૂકી (AWD) પિયત પદ્ધતિ અપનાવો.",
            "પાણી આપતી વખતે ધીમેથી આપો જેથી ઊંડાણ પૂર્વક શોષણ થાય.",
            "સપાટ ખેતરોમાંથી વધારાના ભરાયેલા પાણીનો તાત્કાલિક નિકાલ કરો."
          ]
        },
        alluvial: {
          soilType: "Alluvial Soil",
          soilTypeHindi: "जलोढ़ मिट्टी (Alluvial)",
          soilTypeGujarati: "કાંપની જમીન",
          confidence: 0.98,
          suitableCropsEn: ["Wheat", "Rice", "Sugarcane", "Cotton", "Potato"],
          suitableCropsHi: ["गेहूं", "धान", "गन्ना", "कपास", "आलू"],
          suitableCropsGu: ["ઘઉં", "ચોખા", "શેરડી", "કપાસ", "બટાકા"],
          fertilizersEn: ["NPK 12:32:16", "Urea for Nitrogen", "Compost", "Neem Cake"],
          fertilizersHi: ["एनपीके 12:32:16", "नाइट्रोजन के लिए यूरिया", "कम्पोस्ट खाद", "नीम की खली"],
          fertilizersGu: ["NPK ૧૨:૩૨:૧૬", "નાઇટ્રોજન માટે યુરિયા", "સેન્દ્રિય ખાતર", "લીંબોળીનો ખોળ"],
          improvementEn: [
            "Regular cover cropping to prevent topsoil erosion.",
            "Balanced fertilizer application as per soil-test reports.",
            "Maintain soil organic carbon by incorporating crop mulches."
          ],
          improvementHi: [
            "ऊपरी मिट्टी के कटाव को रोकने के लिए नियमित आवरण फसलें उगाएं।",
            "मृदा परीक्षण रिपोर्ट के अनुसार संतुलित उर्वरक लगाएं।",
            "फसल मल्च का उपयोग करके मिट्टी के जैविक कार्बन को बनाए रखें।"
          ],
          improvementGu: [
            "જમીન ધોવાતી અટકાવવા માટે આચ્છાદન પાકો (Cover crops) વાવો.",
            "જમીન પરીક્ષણ અહેવાલ મુજબ યોગ્ય સપ્રમાણ ખાતર આપો.",
            "પાકના અવશેષો જમીનમાં ભેળવી તેના સેન્દ્રિય કાર્બનનું પ્રમાણ જાળવો."
          ],
          irrigationEn: [
            "Highly fertile with good water holding capacity. Sprinkler irrigation is ideal.",
            "Avoid over-flooding to avoid nutrient leaching.",
            "Drip irrigation works excellently for cash crops like sugarcane."
          ],
          irrigationHi: [
            "अच्छी जल धारण क्षमता। फव्वारा सिंचाई अत्यधिक उपयुक्त है।",
            "पोषक तत्वों के बह जाने से बचने के लिए अत्यधिक जलभराव से बचें।",
            "गन्ने जैसी फसलों के लिए टपक सिंचाई सबसे बेहतर है।"
          ],
          irrigationGu: [
            "જલધારણ શક્તિ ઘણી સારી છે. ફુવારા પદ્ધતિ અનુકૂળ રહે છે.",
            "પોષક તત્ત્વોના ધોવાણથી બચવા માટે વધુ પડતું પાણી ન ભરો.",
            "શેરડી જેવા રોકડીયા પાકો માટે ટપક પદ્ધતિ ઉત્તમ સાબિત થાય છે."
          ]
        },
        sandy: {
          soilType: "Sandy Soil",
          soilTypeHindi: "बलुई मिट्टी (Sandy)",
          soilTypeGujarati: "રેતાળ જમીન",
          confidence: 0.94,
          suitableCropsEn: ["Groundnut", "Chilli", "Bajra (Pearl Millet)", "Watermelon"],
          suitableCropsHi: ["मूंगफली", "मिर्च", "बाजरा", "तरबूज"],
          suitableCropsGu: ["મગફળી", "મરચી", "બાજરી", "તરબૂચ"],
          fertilizersEn: ["Organic Farm Compost", "Slow-release Nitrogen", "Green Manuring", "Potash"],
          fertilizersHi: ["जैविक कम्पोस्ट खाद", "धीरे-धीरे खुलने वाले नाइट्रोजन उर्वरक", "हरी खाद", "पोटाश"],
          fertilizersGu: ["દેશી ગળતિયું ખાતર", "ધીમી ગતિએ નાઇટ્રોજન મુક્ત કરતું ખાતર", "લીલો પડવાસ", "પોટાશ"],
          improvementEn: [
            "Apply heavy compost or clay aggregates to increase water retention.",
            "Grow green manure cover crops (e.g., Dhaincha or Sunn hemp) and plow them inward.",
            "Mulch heavily around the crops to preserve moisture and cool the soil."
          ],
          improvementHi: [
            "जल संधारण क्षमता बढ़ाने के लिए भारी खाद या केंचुआ खाद मिलाएं।",
            "हरी खाद वाली फसलें (जैसे ढैंचा) उगाएं और उन्हें मिट्टी में मिला दें।",
            "नमी बनाए रखने और मिट्टी कूल रखने के लिए फसलों के चारों ओर मल्चिंग करें।"
          ],
          improvementGu: [
            "ભેજ સંગ્રહ ક્ષમતા વધારવા માટે પુષ્કળ પ્રમાણમાં કમ્પોસ્ટ ઉમેરો.",
            "લીલા પડવાસના પાકો (જેમ કે ઇકડ (ઢેંચા) અથવા શણ) ઉગાડી તેની જમીનમાં જ ખેડ કરો.",
            "ભેજ બચાવવા અને ગરમી ઓછી કરવા માટે ફરતે આચ્છાદન (મલ્ચિંગ) કરવું."
          ],
          irrigationEn: [
            "Drip irrigation is highly recommended to provide small, frequent doses of water.",
            "Avoid flood irrigation which causes immediate water loss and fertilizer leaching.",
            "Irrigate during early morning/evening to reduce high evaporation rates."
          ],
          irrigationHi: [
            "कम मात्रा में लेकिन बार-बार पानी देने के लिए टपक सिंचाई की अत्यधिक सिफारिश की जाती है।",
            "बाढ़ सिंचाई से बचें जिससे खाद बह जाती है और पानी का नुकसान होता है।",
            "वाष्पीकरण को कम करने के लिए सुबह या शाम को सिंचाई करें।"
          ],
          irrigationGu: [
            "ટૂંકા અંતરે ટપક પિયત પદ્ધતિ દ્વારા વારંવાર પાણી આપવું ખૂબ જ હિતાવહ છે.",
            "ધોરિયા પિયત પદ્ધતિ ટાળો કારણ કે પાણી સીધું વહી જાય છે અને ખાતર ધોવાય છે.",
            "બાષ્પીભવન ઘટાડવા વહેલી સવારે અથવા સાંજે પિયત આપવું."
          ]
        },
        red: {
          soilType: "Red Soil",
          soilTypeHindi: "लाल मिट्टी (Red Soil)",
          soilTypeGujarati: "રાતી જમીન",
          confidence: 0.90,
          suitableCropsEn: ["Groundnut", "Cotton", "Potato", "Brinjal", "Pulses"],
          suitableCropsHi: ["मूंगफली", "कपास", "आलू", "बैंगन", "दालें"],
          suitableCropsGu: ["મગફળી", "કપાસ", "બટાકા", "વેંગણ", "કઠોળ"],
          fertilizersEn: ["Super Phosphate", "Ammonium Phosphate", "FYM", "Lime (to correct mild acidity)"],
          fertilizersHi: ["सुपर फॉस्फेट", "अमोनियम फॉस्फेट", "गोबर खाद", "हल्की अम्लता ठीक करने के लिए चूना"],
          fertilizersGu: ["સુપર ફોસ્ફેટ", "એમોનિયમ ફોસ્ફેટ", "છાણિયું ખાતર", "તેજાબીપણું ઘટાડવા માટે ચૂનો ઉમેરવો"],
          improvementEn: [
            "Incorporate lime to elevate pH if soil is too acidic.",
            "Add high-quality organic compost to supply trace minerals.",
            "Terrace farming or counter bundling on sloped terrains to check erosion."
          ],
          improvementHi: [
            "यदि मिट्टी बहुत अम्लीय है, तो पीएच बढ़ाने के लिए चूना मिलाएं।",
            "सूक्ष्म खनिजों की आपूर्ति के लिए उच्च गुणवत्ता वाली जैविक खाद डालें।",
            "ढलान वाले क्षेत्रों में कटाव रोकने के लिए सीढ़ीदार खेती या बांध बनाएं।"
          ],
          improvementGu: [
            "જો જમીન વધુ તેજાબી (એસિડિક) હોય તો લાઈમ (ચૂનો) ભેળવો.",
            "સૂક્ષ્મ પોષકતત્વોની પુરવઠા માટે ઉચ્ચ ગુણવત્તાવાળું કમ્પોસ્ટ ઉમેરો.",
            "ઢાળ વાળી જમીનમાં ધોવાણ અટકાવવા માટે પાળા બાંધો."
          ],
          irrigationEn: [
            "Moderately porous, absorbs water quickly but dries fairly fast.",
            "Drip or micro-sprinkler systems work best.",
            "Regular mulch applications ensure soil remains damp under the sun."
          ],
          irrigationHi: [
            "मध्यम छिद्रपूर्ण, पानी को जल्दी सोखती है लेकिन तेजी से सूख जाती है।",
            "टपक या सूक्ष्म फव्वारा प्रणालियाँ सबसे अच्छा काम करती हैं।",
            "नियमित मल्चिंग सूनिश्चित करती है कि धूप में भी मिट्टी नम रहे।"
          ],
          irrigationGu: [
            "મધ્યમ છિદ્રાળુ છે, પાણી ઝડપથી શોષે છે પણ જલદી સુકાઈ જાય છે.",
            "ટપક અથવા માઇક્રો-સ્પ્રિંકલર પદ્ધતિ સૌથી અનુકૂળ રહે છે.",
            "નિયમિત આચ્છાદન કરવાથી તડકામાં પણ જમીનમાં ભેજ બચ્યો રહે છે."
          ]
        },
        black: {
          soilType: "Black Cotton Soil",
          soilTypeHindi: "काली मिट्टी (Regur / Black Cotton)",
          soilTypeGujarati: "કાળી રેગુર જમીન",
          confidence: 0.96,
          suitableCropsEn: ["Cotton", "Sugarcane", "Wheat", "Groundnut", "Onion"],
          suitableCropsHi: ["कपास", "गन्ना", "गेहूं", "मूंगफली", "प्याज"],
          suitableCropsGu: ["કપાસ", "શેરડી", "ઘઉં", "મગફળી", "ડુંગળી"],
          fertilizersEn: ["Superphosphate", "Urea", "Gypsum", "Composted Cow Manure"],
          fertilizersHi: ["सुपरफॉस्फेट", "यूरिया", "जिप्सम", "गोबर की कम्पोस्ट खाद"],
          fertilizersGu: ["સુપરફોસ્ફેટ", "યુરિયા", "જીપ્સમ", "છાણિયું કમ્પોસ્ટ ખાતર"],
          improvementEn: [
            "Deep tilling before monsoons to break heavy crusts and improve air storage.",
            "Add organic bio-fertilizers and compost to improve drainage texture.",
            "Incorporate a light coating of river-bed sand/loam to loosen clay aggregation."
          ],
          improvementHi: [
            "मानसून से पहले गहरी जुताई ताकि कड़े टुकड़े टूटें और हवा का संचय सुधरे।",
            "जल निकासी में सुधार के लिए जैविक जैव-उर्वरक और कम्पोस्ट डालें।",
            "चिकनी मिट्टी को ढीला करने के लिए हल्की बालू नदी रेत मिलाएं।"
          ],
          improvementGu: [
            "માટી પોચી કરવા માટે ચોમાસા પહેલાં ઉંડી ખેડ કરો.",
            "નિતાર શક્તિ વધારવા માટે જૈવિક ખાતરો અને સેન્દ્રિય ખાતરો ઉમેરો.",
            "ચીકણો ભાગ ઘટાડવા માટે નદીની રેતી અથવા લોમ જેવી હળવી માટી મિક્સ કરો."
          ],
          irrigationEn: [
            "High clay content leads to swelling and cracking. Watch for water crusting.",
            "Sprinkler or controlled channel irrigation works well.",
            "Do not allow standing water as it easily induces root root rot."
          ],
          irrigationHi: [
            "उच्च चिकनी अंश के कारण सिकुड़न व फैलाव होता है। पानी के ठहराव से बचें।",
            "फव्वारा या नियंत्रित नालीदार सिंचाई अच्छा काम करती है।",
            "खेत में पानी जमा न होने दें क्योंकि इससे जड़ें सड़ सकती हैं।"
          ],
          irrigationGu: [
            "ચીકણા કણોને લીધે ભેજથી ફુલે છે અને સુકાતા તિરાડો પડે છે.",
            "સ્પ્રિંકલર અથવા નિયંત્રિત ક્યારા પદ્ધતિ યોગ્ય રહે છે.",
            "પાણી લાંબો સમય ભરાઈ ન રહે તેનું ધ્યાન રાખવું, પાકના મૂળ સડી જવાની સંભાવના રહે છે."
          ]
        },
      };

      const key = manualSoilSelection || "alluvial";
      const data = mockSoilDatabase[key] || mockSoilDatabase.alluvial;
      return res.json(data);
    }

    // Otherwise, utilize mult-modal Gemini to analyze the uploaded Soil Image!
    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64,
      },
    };

    const promptText = `
You are an Indian agronomist and soil scientist.
Analyze this soil image, and predict the soil type (e.g. Alluvial, Red, Black Cotton, Sandy, Clayey, Silt, Laterite).
If the image analysis is slightly ambiguous, use any input cues or visual textures.
Respond ONLY with a strictly conforming JSON object containing matching properties in English, Hindi, and Gujarati.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, { text: promptText }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "soilType",
            "soilTypeHindi",
            "soilTypeGujarati",
            "confidence",
            "suitableCropsEn",
            "suitableCropsHi",
            "suitableCropsGu",
            "fertilizersEn",
            "fertilizersHi",
            "fertilizersGu",
            "improvementEn",
            "improvementHi",
            "improvementGu",
            "irrigationEn",
            "irrigationHi",
            "irrigationGu",
          ],
          properties: {
            soilType: { type: Type.STRING, description: "Detailed predicted Soil Type (e.g. Black Cotton Soil) in English" },
            soilTypeHindi: { type: Type.STRING, description: "Soil Type in Hindi" },
            soilTypeGujarati: { type: Type.STRING, description: "Soil Type in Gujarati" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
            suitableCropsEn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 suitable Indian crops in English" },
            suitableCropsHi: { type: Type.ARRAY, items: { type: Type.STRING }, description: "crops in Hindi" },
            suitableCropsGu: { type: Type.ARRAY, items: { type: Type.STRING }, description: "crops in Gujarati" },
            fertilizersEn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Recommended fertilizers/supplements in English" },
            fertilizersHi: { type: Type.ARRAY, items: { type: Type.STRING }, description: "supplements in Hindi" },
            fertilizersGu: { type: Type.ARRAY, items: { type: Type.STRING }, description: "supplements in Gujarati" },
            improvementEn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Soil physical/chemical improvement techniques in English" },
            improvementHi: { type: Type.ARRAY, items: { type: Type.STRING }, description: "improvement in Hindi" },
            improvementGu: { type: Type.ARRAY, items: { type: Type.STRING }, description: "improvement in Gujarati" },
            irrigationEn: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Irrigation suggestions and scheduling in English" },
            irrigationHi: { type: Type.ARRAY, items: { type: Type.STRING }, description: "irrigation in Hindi" },
            irrigationGu: { type: Type.ARRAY, items: { type: Type.STRING }, description: "irrigation in Gujarati" },
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text.trim());
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Soil Analysis Error:", error);
    res.status(500).json({ error: "Failed to analyze soil image. " + error.message });
  }
});

// POST /api/voice-assistant
app.post("/api/voice-assistant", async (req, res) => {
  const { message, language } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Missing message text." });
  }

  try {
    const isApiKeyConfigured = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";

    if (!isApiKeyConfigured) {
      // Local fallback for offline mode/missing key
      let reply = "";
      if (language === "gu") {
        reply = `મેં તમારો પ્રશ્ન સાંભળ્યો: "${message}". કૃષિ સહાયક તરીકે, હું તમને પાકની માવજત અને ખાતરની વ્યવસ્થામાં મદદ કરીશ. કૃપા કરીને ખાતરી કરો કે તમે યોગ્ય સમયે ખાતરનો છંટકાવ કરો છો.`;
      } else if (language === "hi") {
        reply = `मैंने आपका प्रश्न सुना: "${message}"। एक कृषि सहायक के रूप में, मैं आपको फसल की देखभाल और उर्वरक प्रबंधन में मदद करूँगा। कृपया सही समय पर खाद का छिड़काव करें।`;
      } else {
        reply = `I heard your query: "${message}". As your smart farming assistant, I am here to help. For tomato diseases, please upload a leaf photo in the disease section. For fertilizers, consult the Fertilizer Advisor screen.`;
      }
      return res.json({ reply });
    }

    const systemPrompt = `
You are Kheti-Seva, a knowledgeable, empathetic, and friendly AI Smart Farming Assistant built specifically for Indian farmers.
The farmer is talking to you directly. Focus on rural friendliness, using everyday metaphors, simplicity, and practical advice.
Understand that farmers have small holdings and limited budget, so recommend pocket-friendly solutions, organic FYM (Farmyard Manure), neem-oil, and standard NPK.
Your response MUST be focused on the user's selected language: ${language === "gu" ? "Gujarati" : language === "hi" ? "Hindi" : "English"}.
Respond with a compact, conversational reply of 2-4 sentences max. Keep it speech-friendly so they can listen to it nicely via Text-to-Speech synthesis in the browser.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini Voice Chat Error:", error);
    res.status(500).json({ error: "Failed to process chat query." });
  }
});

// Start server or load Vite dev middleware
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Smart Farming server running on http://localhost:${PORT}`);
  });
}

start();
