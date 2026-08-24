"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeResource = void 0;
const app_1 = require("firebase-admin/app");
const auth_1 = require("firebase-admin/auth");
const firestore_1 = require("firebase-admin/firestore");
const params_1 = require("firebase-functions/params");
const https_1 = require("firebase-functions/v2/https");
(0, app_1.initializeApp)();
const geminiApiKey = (0, params_1.defineSecret)('GEMINI_API_KEY');
const db = (0, firestore_1.getFirestore)();
const materials = ['Plastic', 'Cardboard', 'Paper', 'Glass', 'Metal', 'Food Waste', 'E-Waste', 'Textile', 'Furniture', 'Other'];
const categories = ['Food', 'Plastic', 'Paper', 'Metal', 'Glass', 'Textile', 'Wood', 'Electronic', 'Other'];
const conditions = ['new', 'good', 'usable', 'damaged'];
const actions = ['Reuse', 'Recycle', 'Compost', 'Donate', 'Specialized Disposal'];
function jsonResponse(response, code, body) {
    response.status(code).json(body);
}
function parseAnalysis(text) {
    const parsed = JSON.parse(text.replace(/^```json\s*|\s*```$/g, '').trim());
    if (!materials.includes(parsed.material)
        || !categories.includes(parsed.category)
        || !conditions.includes(parsed.condition)
        || !actions.includes(parsed.recommendedAction))
        throw new Error('AI returned an unsupported classification.');
    const confidence = Number(parsed.confidence);
    if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1)
        throw new Error('AI returned an invalid confidence score.');
    return { material: parsed.material, category: parsed.category, condition: parsed.condition, recommendedAction: parsed.recommendedAction, confidence };
}
exports.analyzeResource = (0, https_1.onRequest)({ region: 'us-central1', secrets: [geminiApiKey], cors: true, timeoutSeconds: 60 }, async (request, response) => {
    if (request.method !== 'POST')
        return jsonResponse(response, 405, { error: 'POST required.' });
    try {
        const authorization = request.headers.authorization || '';
        if (!authorization.startsWith('Bearer '))
            return jsonResponse(response, 401, { error: 'Authentication required.' });
        const user = await (0, auth_1.getAuth)().verifyIdToken(authorization.slice(7));
        const { resourceId, imageUrl, title, description, category } = request.body;
        if (typeof resourceId !== 'string' || typeof title !== 'string' || typeof description !== 'string' || typeof category !== 'string')
            return jsonResponse(response, 400, { error: 'Incomplete resource data.' });
        const resource = await db.collection('resources').doc(resourceId).get();
        if (!resource.exists || resource.data()?.providerId !== user.uid)
            return jsonResponse(response, 403, { error: 'You cannot analyze this resource.' });
        const imagePart = typeof imageUrl === 'string' && imageUrl ? [{ inline_data: { mime_type: 'image/jpeg', data: Buffer.from(await (await fetch(imageUrl)).arrayBuffer()).toString('base64') } }] : [];
        const prompt = `Classify this EcoLoop resource using the image and text. Return JSON only with exactly these keys: material, category, condition, recommendedAction, confidence. material must be one of ${materials.join(', ')}. category must be one of ${categories.join(', ')}. condition must be one of ${conditions.join(', ')}. recommendedAction must be one of ${actions.join(', ')}. confidence must be a number from 0 to 1. Listing title: ${title}. Description: ${description}. Provider category: ${category}.`;
        const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey.value()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [...imagePart, { text: prompt }] }], generationConfig: { temperature: 0.1, responseMimeType: 'application/json' } }) });
        if (!geminiResponse.ok)
            return jsonResponse(response, 502, { error: 'The AI service is unavailable.' });
        const result = await geminiResponse.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text)
            throw new Error('AI returned no analysis.');
        return jsonResponse(response, 200, parseAnalysis(text));
    }
    catch (error) {
        console.error('Resource analysis failed', error);
        return jsonResponse(response, 500, { error: error instanceof Error ? error.message : 'Unable to analyze resource.' });
    }
});
