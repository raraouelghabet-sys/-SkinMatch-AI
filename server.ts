import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { SKINCARE_PRODUCTS, DEFAULT_DIAGNOSTICS, DEFAULT_SCAN_RESULT } from './src/data.js';
import { AnalysisResults, ProductScanResult, IngredientAnalysis } from './src/types.js';

dotenv.config();

const app = express();
const PORT = 3000;

// Set up larger limit for base64 picture upload
app.use(express.json({ limit: '15mb' }));

// Initialize Google GenAI if API key exists
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== 'MY_GEMINI_API_KEY' && API_KEY !== '') {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log('Gemini AI initialized securely on the server-side.');
  } catch (error) {
    console.warn('Failed to initialize Gemini AI SDK:', error);
  }
} else {
  console.log('Using simulated smart responses for SkinMatch AI (API Key not configured).');
}

// 1. Analyze Skin Endpoint
app.post('/api/analyze-skin', async (req, res) => {
  const { skinProfile, imageBase64, isDemoPhoto, demoTag } = req.body;

  if (!ai) {
    // If no AI, return smart customized response based on skin profile
    console.log('AI not initialized, executing smart local rules...');
    const result = customizeSmartDiagnostics(skinProfile, demoTag);
    return res.json({ result, isSimulated: true });
  }

  try {
    const profileText = `
      Âge: ${skinProfile?.age || 'N/A'},
      Genre: ${skinProfile?.gender || 'N/A'},
      Type de peau: ${skinProfile?.skinType || 'normal'},
      Problèmes cutanés: ${skinProfile?.skinConcerns?.join(', ') || 'aucun'},
      Allergies: ${skinProfile?.allergies?.join(', ') || 'aucune'},
      Budget préféré: ${skinProfile?.budget || 'medium'},
      Préférences de produits: ${skinProfile?.preferences?.join(', ') || 'aucune'}
    `;

    // Package base64 image if exists
    let contents: any[] = [];
    if (imageBase64 && imageBase64.startsWith('data:image')) {
      const base64Data = imageBase64.split(',')[1];
      const mimeType = imageBase64.split(';')[0].split(':')[1];
      contents.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    contents.push({
      text: `Analyse cette photo de peau et le profil beauté de l'utilisateur pour donner un diagnostic dermatologique haut de gamme.
      
      Profil Utilisateur:
      ${profileText}

      Instructions importantes:
      1. Donne un score de peau global (overallScore) entre 0 et 100 de manière réaliste par rapport à la photo (ou déduis du profil s'il y a des soucis).
      2. Évalue les métriques (score de 0 à 100 où 100 est l'état idéal d'une peau saine sans problème) pour: hydration, redness, texture, pores, spots, elasticity.
      3. Rédige une description textuelle élégante, premium et rassurante en français.
      4. Extrais les préoccupations cutanées majeures (par ex: "Déshydratation intense", "Pores obstrués").
      5. Fournis un ensemble de 4 à 5 conseils de soin personnalisés rédigés d'un ton digne d'un grand dermatologue.
      6. Réponds STRICTEMENT en français et respecte le schéma JSON requis.`
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: { parts: contents },
      config: {
        systemInstruction: "Tu es le dermatologue virtuel de SkinMatch AI, une application premium inspirée d'Apple et Sephora. Tu rédiges dans un style luxe, précis, bienveillant et haut de gamme. Formate ton rapport exclusivement au format JSON strict selon le schéma fourni.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            metrics: {
              type: Type.OBJECT,
              properties: {
                hydration: { type: Type.INTEGER },
                redness: { type: Type.INTEGER },
                texture: { type: Type.INTEGER },
                pores: { type: Type.INTEGER },
                spots: { type: Type.INTEGER },
                elasticity: { type: Type.INTEGER }
              },
              required: ['hydration', 'redness', 'texture', 'pores', 'spots', 'elasticity']
            },
            description: { type: Type.STRING },
            mainConcernsDetected: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['overallScore', 'metrics', 'description', 'mainConcernsDetected', 'tips']
        }
      }
    });

    const mockText = response.text || '{}';
    const jsonParsed = JSON.parse(mockText.trim());
    return res.json({ result: jsonParsed, isSimulated: false });
  } catch (err: any) {
    console.error('Gemini Skin Analysis error:', err);
    // Fallback to customized local rule
    const fallback = customizeSmartDiagnostics(skinProfile, demoTag);
    return res.json({ result: fallback, isSimulated: true, error: err.message });
  }
});

// 2. Scan Product Endpoint
app.post('/api/scan-product', async (req, res) => {
  const { query, isIngredientList, imageBase64 } = req.body;

  if (!ai) {
    console.log('AI not initialized, executing smart fallback scan...');
    const result = generateSmartLocalScan(query || 'Produit Mystère');
    return res.json({ result, isSimulated: true });
  }

  try {
    let contents: any[] = [];
    if (imageBase64 && imageBase64.startsWith('data:image')) {
      const base64Data = imageBase64.split(',')[1];
      const mimeType = imageBase64.split(';')[0].split(':')[1];
      contents.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    contents.push({
      text: `Analyse l'étiquette de ce produit de beauté de soin ou sa liste d'ingrédients à partir de l'entrée suivante: "${query || 'Image fournie'}".
      
      Instructions:
      1. Détermine le nom précis du produit (productName) et sa marque (brand). Si impossible, invente de manière réaliste et de gamme.
      2. Calcule un score global de sécurité d'utilisation (safetyScore) de 1 à 100 (où 100 est 100% sûr et sans aucun irritant ou toxique).
      3. Sélectionne le niveau général (safetyClassification) : "excellent" (score >= 90), "good" (70-89), "moderate" (50-69), "hazard" (<50).
      4. Analyse en détail 4 à 6 ingrédients représentatifs de la formule :
         - indique pour chaque ingrédient sa toxicité : 'clean', 'irritant', ou 'toxic'
         - donne une courte explication scientifique premium de son action et de son profil toxicologique (par ex: "Composant occlusif", "Tensioactif asséchant", "Antioxydant sain", "Conservateur controversé").
      5. Liste dans un tableau tous les composants litigieux ou irritants pour les peaux sensibles ou allergènes (toxicComponentsFound).
      6. Réponds exclusivement en français et respecte le schéma JSON.`
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: { parts: contents },
      config: {
        systemInstruction: "Tu es un consultant pharmacien et toxicologue cosmétique pour l'application premium SkinMatch AI. Tu analyses les listes INCI avec une rigueur scientifique absolue et rédiges de manière chic et constructive.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            productName: { type: Type.STRING },
            brand: { type: Type.STRING },
            safetyClassification: { type: Type.STRING }, // 'excellent' | 'good' | 'moderate' | 'hazard'
            safetyScore: { type: Type.INTEGER },
            toxicComponentsFound: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            ingredientsAnalyzed: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  safety: { type: Type.STRING }, // 'clean' | 'irritant' | 'toxic'
                  explanation: { type: Type.STRING }
                },
                required: ['name', 'safety', 'explanation']
              }
            }
          },
          required: ['productName', 'brand', 'safetyClassification', 'safetyScore', 'toxicComponentsFound', 'ingredientsAnalyzed']
        }
      }
    });

    const textResult = response.text || '{}';
    const jsonParsed = JSON.parse(textResult.trim());
    
    // Attach matching alternatives from our real database to make it genuinely premium!
    jsonParsed.alternativesRecommended = findLocalSafeAlternatives(jsonParsed.safetyClassification || 'moderate');
    
    return res.json({ result: jsonParsed, isSimulated: false });
  } catch (err: any) {
    console.error('Gemini Product Scan mistake:', err);
    const fallback = generateSmartLocalScan(query || 'Produit Requis');
    return res.json({ result: fallback, isSimulated: true, error: err.message });
  }
});

// 3. AI Skincare Consult Chat
app.post('/api/skincare-chat', async (req, res) => {
  const { messages, userProfile } = req.body;

  if (!ai) {
    // Generate automated skincare bot answer
    const userMsg = messages[messages.length - 1];
    const botReply = generateSmartLocalChatReply(userMsg.text, userProfile);
    return res.json({ reply: botReply, isSimulated: true });
  }

  try {
    const thread = messages.map((m: any) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Add profile and database grounding as context
    const profileText = userProfile ? `PROFIL DE L'UTILISATEUR: Peau ${userProfile.skinType}, concerns: ${userProfile.skinConcerns?.join(', ')}, preferences: ${userProfile.preferences?.join(', ')}.` : '';
    const productsContext = `BASE DE PRODUITS DISPONIBLES:\n${SKINCARE_PRODUCTS.map(p => `- ${p.brand} ${p.name} (catégorie: ${p.category}, peau: ${p.skinTypes.join('/')}, ingrédients clés: ${p.ingredients.slice(0,3).join(',')})`).join('\n')}`;

    const systemPrompt = `Tu es l'expert skincare en chef de l'application mobile de luxe "SkinMatch AI". Tu donnes des conseils dermatologiques comparables aux meilleurs instituts de beauté parisiens et de Séoul.
    Rédige des réponses raffinées, élégantes, constructives, claires et motivantes. Toujours en français.
    Identifie si la question se rapporte à l'un des produits de notre base ou un besoin cosmétique, et mentionne explicitement un ou deux produits de notre catalogue pour guider l'utilisateur.
    ${profileText}
    ${productsContext}`;

    const lastMessage = messages[messages.length - 1].text;

    // Send the generation content with the correct history structure
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\nQuestion de l'utilisateur: ${lastMessage}` }] }
      ],
      config: {
        temperature: 0.7,
      }
    });

    const replyText = response.text || "Nous analysons votre demande. Pourriez-vous clarifier vos récents produits ?";
    
    // Find matching products in db that could have been mentioned or fit the skin query
    const recommendedProducts = findMatchingProductsForMessage(replyText);

    return res.json({
      reply: replyText,
      products: recommendedProducts,
      isSimulated: false
    });
  } catch (err: any) {
    console.error('Gemini Chat error:', err);
    const userMsg = messages[messages.length - 1];
    const botReply = generateSmartLocalChatReply(userMsg.text, userProfile);
    return res.json({ reply: botReply, isSimulated: true, error: err.message });
  }
});

// --- HELPER ALGORITHMS FOR LOCAL RUNS ---

function findMatchingProductsForMessage(text: string) {
  const lowercase = text.toLowerCase();
  return SKINCARE_PRODUCTS.filter(p => 
    lowercase.includes(p.name.toLowerCase()) || 
    lowercase.includes(p.brand.toLowerCase()) ||
    (lowercase.includes(p.category) && Math.random() > 0.5)
  ).slice(0, 2);
}

function findLocalSafeAlternatives(hazardRating: string): any[] {
  // Recommend Korean or pharmaceutical cleansers & creams which are famously safe
  return SKINCARE_PRODUCTS.filter(p => 
    p.preferences.includes('korean') || p.preferences.includes('pharmacy')
  ).slice(0, 2);
}

function customizeSmartDiagnostics(profile: any, demoTag?: string): AnalysisResults {
  const skinType = profile?.skinType || 'combination';
  const concerns = profile?.skinConcerns || [];
  
  let overallScore = 78;
  let metrics = { hydration: 72, redness: 80, texture: 75, pores: 78, spots: 84, elasticity: 81 };
  let mainConcernsDetected = ['Perte d\'éclat temporaire'];
  let description = "Analyse clinique : Votre barrière cutanée est globalement saine, mais montre des déséquilibres locaux.";
  let tips = [
    "Pratiquez le double nettoyage le soir avec un lait doux.",
    "Intégrez des soins d'hydratation concentrés.",
    "Bannissez les gommages physiques à grains rudes."
  ];

  if (demoTag === 'acne_oily' || skinType === 'oily' || concerns.includes('acne')) {
    overallScore = 64;
    metrics = { hydration: 58, redness: 62, texture: 55, pores: 48, spots: 74, elasticity: 85 };
    mainConcernsDetected = ["Excès de sébum", "Pores dilatés", "Inflammations d'acné"];
    description = "Analyse clinique : Épiderme à tendance grasse avec surproduction de sébum sur la zone médiane (front, nez) et pores congestionnés. Présence d'inflammations cutanées actives réclamant un apaisement ciblé.";
    tips = [
      "Nettoyez votre peau matin et soir à l'aide d'un gel doux purifiant comme le CeraVe Foaming Cleanser.",
      "Appliquez l'exfoliant liquide 2% BHA de Paula's Choice le soir, 2 à 3 fois par semaine maximum pour déboucher les pores.",
      "Hydratez impérativement ! Les peaux grasses déshydratées produisent encore plus de sébum. Privilégiez des textures gels fluides (ex: Plum Plump)."
    ];
  } else if (demoTag === 'dry_dehydrated' || skinType === 'dry' || concerns.includes('dehydration')) {
    overallScore = 69;
    metrics = { hydration: 42, redness: 75, texture: 68, pores: 85, spots: 82, elasticity: 70 };
    mainConcernsDetected = ["Déshydratation profonde des tissus", "Grain de peau rugueux", "Légères ridules de déshydratation"];
    description = "Analyse clinique : Sécheresse de surface évidente avec manque de lipides protecteurs. La barrière hydrolipidique montre des signes de fatigue se traduisant par un toucher rugueux et des tiraillements importants.";
    tips = [
      "Bannissez les nettoyants moussants décapants. Adoptez un baume de lavage nourrissant.",
      "Superposez l'essence culte d'escargot COSRX Mucin à un sérum de d'acide hyaluronique sur peau humide.",
      "Massez une crème de scellage plus riche matin et soir pour réparer la barrière (ex: Embryolisse Lait-Crème)."
    ];
  } else if (demoTag === 'redness_sensitive' || skinType === 'sensitive' || concerns.includes('redness')) {
    overallScore = 72;
    metrics = { hydration: 65, redness: 45, texture: 78, pores: 82, spots: 88, elasticity: 80 };
    mainConcernsDetected = ["Érythème et rougeurs diffuses", "Hyper-réactivité cutanée", "Sensibilité aux écarts thermiques"];
    description = "Analyse clinique : Peau à réactivité exacerbée. Les vaisseaux superficiels sont dilatés au niveau des pommettes, indiquant des rougeurs d'origine inflammatoire. Formulez de toute urgence des barrières protectrices.";
    tips = [
      "N'utilisez aucun produit contenant des parfums synthétiques ou huiles essentielles volatiles.",
      "Misez sur la Centella Asiatica pure (Madagascar SKIN1004 Ampoule) pour éteindre le feu des rougeurs.",
      "Portez quotidiennement un soin SPF50+ minéral ou ultra-doux (par ex: Beauty of Joseon Relief Sun)."
    ];
  }

  return { overallScore, metrics, description, mainConcernsDetected, tips };
}

function generateSmartLocalScan(query: string): ProductScanResult {
  const name = query.trim();
  const lowercase = name.toLowerCase();

  let productName = name;
  let brand = 'Marque Inconnue';
  let safetyClassification: 'excellent' | 'good' | 'moderate' | 'hazard' = 'good';
  let safetyScore = 85;
  let toxicComponentsFound: string[] = [];
  let ingredientsAnalyzed: IngredientAnalysis[] = [
    { name: 'Glycérine', safety: 'clean' as const, explanation: 'Agent d\'hydratation d\'origine végétale sain et universel.' },
    { name: 'Acide Hyaluronique', safety: 'clean' as const, explanation: 'Humectant captant jusqu\'à 1000 fois son poids en eau.' },
    { name: 'Niacinamide (Vitamine B3)', safety: 'clean' as const, explanation: 'Répare la barrière, estompe rougeurs et imperfections.' }
  ];

  if (lowercase.includes('spf') || lowercase.includes('solaire')) {
    productName = name;
    brand = 'Protection Pro UV';
    safetyClassification = 'excellent';
    safetyScore = 95;
    ingredientsAnalyzed.push({ name: 'Filtre UV Eco-friendly', safety: 'clean', explanation: 'Nouveaux filtres organiques assurant une haute protection cutanée et marine.' });
  } else if (lowercase.includes('parfum') || lowercase.includes('luxe') || lowercase.includes('fragrance')) {
    productName = name;
    brand = 'Fragrance Care Inc';
    safetyClassification = 'moderate';
    safetyScore = 65;
    toxicComponentsFound = ['Parfum Synthétique (Linalool, Geraniol)'];
    ingredientsAnalyzed.push({ name: 'Linalool & Geraniol', safety: 'irritant', explanation: 'Allergènes de parfum susceptibles de provoquer de la dermatite de contact sur peau sensible.' });
  } else if (lowercase.includes('sulfate') || lowercase.includes('savon') || lowercase.includes('shampooing')) {
    productName = name;
    brand = 'Nettoyage Intense';
    safetyClassification = 'hazard';
    safetyScore = 42;
    toxicComponentsFound = ['Sodium Lauryl Sulfate', 'Methylisothiazolinone'];
    ingredientsAnalyzed.push(
      { name: 'Sodium Lauryl Sulfate (SLS)', safety: 'toxic', explanation: 'Tensioactif sulfaté très irritant qui détruit complètement le film hydrolipidique protecteur.' },
      { name: 'Methylisothiazolinone', safety: 'irritant', explanation: 'Conservateur hautement allergène banni de la plupart des cosmétiques sans rinçage.' }
    );
  }

  return {
    productName,
    brand,
    safetyClassification,
    safetyScore,
    ingredientsAnalyzed,
    toxicComponentsFound,
    alternativesRecommended: [SKINCARE_PRODUCTS[0], SKINCARE_PRODUCTS[1]]
  };
}

function generateSmartLocalChatReply(userMessage: string, profile: any): string {
  const msg = userMessage.toLowerCase();
  
  if (msg.includes('acné') || msg.includes('bouton')) {
    return `Pour l'acné, il est capital d'adopter une routine réparatrice et non agressive. Je vous conseille le gommage chimique au BHA, comme le **Paula's Choice Skin Perfecting 2% BHA**, car il s'infiltre dans les pores pour déloger le sébum. Nettoyez avec un produit très doux tel que **CeraVe Foaming Facial Cleanser** pour éviter l'effet rebond !`;
  }
  if (msg.includes('sec') || msg.includes('sèche') || msg.includes('tiraille')) {
    return `Votre barrière hydrolipidique a besoin de lipides et d'humectants. Misez sur la superposition : appliquez d'abord l'essence de mucine d'escargot **COSRX Advanced Snail 96 Mucin Power Essence** sur peau humide, puis emprisonnez l'eau avec la crème de luxe **Glow Recipe Plum Plump Cream** riche en acide hyaluronique.`;
  }
  if (msg.includes('rouge') || msg.includes('rougeur') || msg.includes('sensible')) {
    return `Les peaux à tendance rouge réclament calme et réconfort. Utilisez l'ampoule 100% Centella Asiatica de **SKIN1004 Centella Ampoule** pour apaiser l'inflammation et réparer les capillaires abîmés. N'oubliez pas une crème solaire protectrice comme **Beauty of Joseon Relief Sun SPF50+** !`;
  }
  if (msg.includes('coréen') || msg.includes('korean')) {
    return `La K-Beauty excelle dans l'hydratation et le respect de la barrière cutanée. Je vous recommande chaudement le sérum hydratant repulpant **COSRX Advanced Snail 96** suivi de la légendaire crème solaire **Beauty of Joseon Relief Sun SPF50+** qui préserve l'éclat sans fini gras.`;
  }
  
  return `Bonjour ! En tant que conseiller virtuel SkinMatch AI, je vous suggère de réaliser votre diagnostic en téléchargeant une photo dans l'onglet **Analyse IA**. Cela permettra d'évaluer vos besoins de manière experte. Que puis-je faire de plus pour sublimer votre peau aujourd'hui ?`;
}

// Vite Setup Integration for Development VS Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SkinMatch AI Server] active on port ${PORT}`);
  });
}

startServer();
