import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { defineSecret } from 'firebase-functions/params';
import { onRequest } from 'firebase-functions/v2/https';

initializeApp();
const geminiApiKey = defineSecret('GEMINI_API_KEY');
const db = getFirestore();
const materials = ['Plastic', 'Cardboard', 'Paper', 'Glass', 'Metal', 'Food Waste', 'E-Waste', 'Textile', 'Furniture', 'Other'] as const;
const categories = ['Food', 'Plastic', 'Paper', 'Metal', 'Glass', 'Textile', 'Wood', 'Electronic', 'Other'] as const;
const conditions = ['new', 'good', 'usable', 'damaged'] as const;
const actions = ['Reuse', 'Recycle', 'Compost', 'Donate', 'Specialized Disposal'] as const;

function jsonResponse(response: { status: (code: number) => { json: (body: unknown) => void } }, code: number, body: unknown) {
  response.status(code).json(body);
}

function parseAnalysis(text: string) {
  const parsed = JSON.parse(text.replace(/^```json\s*|\s*```$/g, '').trim()) as Record<string, unknown>;
  if (!materials.includes(parsed.material as typeof materials[number])
    || !categories.includes(parsed.category as typeof categories[number])
    || !conditions.includes(parsed.condition as typeof conditions[number])
    || !actions.includes(parsed.recommendedAction as typeof actions[number])) throw new Error('AI returned an unsupported classification.');
  const confidence = Number(parsed.confidence);
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1) throw new Error('AI returned an invalid confidence score.');
  return { material: parsed.material, category: parsed.category, condition: parsed.condition, recommendedAction: parsed.recommendedAction, confidence };
}

export const analyzeResource = onRequest({ region: 'us-central1', secrets: [geminiApiKey], cors: true, timeoutSeconds: 60 }, async (request, response) => {
  if (request.method !== 'POST') return jsonResponse(response, 405, { error: 'POST required.' });
  try {
    const authorization = request.headers.authorization || '';
    if (!authorization.startsWith('Bearer ')) return jsonResponse(response, 401, { error: 'Authentication required.' });
    const user = await getAuth().verifyIdToken(authorization.slice(7));
    const { resourceId, imageUrl, title, description, category } = request.body as Record<string, unknown>;
    if (typeof resourceId !== 'string' || typeof title !== 'string' || typeof description !== 'string' || typeof category !== 'string') return jsonResponse(response, 400, { error: 'Incomplete resource data.' });
    const resource = await db.collection('resources').doc(resourceId).get();
    if (!resource.exists || resource.data()?.providerId !== user.uid) return jsonResponse(response, 403, { error: 'You cannot analyze this resource.' });

    const imagePart = typeof imageUrl === 'string' && imageUrl ? [{ inline_data: { mime_type: 'image/jpeg', data: Buffer.from(await (await fetch(imageUrl)).arrayBuffer()).toString('base64') } }] : [];
    const prompt = `Classify this EcoLoop resource using the image and text. Return JSON only with exactly these keys: material, category, condition, recommendedAction, confidence. material must be one of ${materials.join(', ')}. category must be one of ${categories.join(', ')}. condition must be one of ${conditions.join(', ')}. recommendedAction must be one of ${actions.join(', ')}. confidence must be a number from 0 to 1. Listing title: ${title}. Description: ${description}. Provider category: ${category}.`;
    const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey.value()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [...imagePart, { text: prompt }] }], generationConfig: { temperature: 0.1, responseMimeType: 'application/json' } }) });
    if (!geminiResponse.ok) return jsonResponse(response, 502, { error: 'The AI service is unavailable.' });
    const result = await geminiResponse.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('AI returned no analysis.');
    return jsonResponse(response, 200, parseAnalysis(text));
  } catch (error) {
    console.error('Resource analysis failed', error);
    return jsonResponse(response, 500, { error: error instanceof Error ? error.message : 'Unable to analyze resource.' });
  }
});