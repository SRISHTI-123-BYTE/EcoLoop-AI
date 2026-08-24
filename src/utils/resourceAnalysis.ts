import type { AIAnalysis, ResourceCategory, ResourceCondition, ResourceListing, RecommendedAction, ResourceMaterial } from '@/types';
import { auth } from '@/firebase/config';

const materialRules: Array<{ words: string[]; material: ResourceMaterial; category: ResourceCategory }> = [
  { words: ['cardboard', 'box', 'packaging'], material: 'Cardboard', category: 'Paper' },
  { words: ['plastic', 'bottle', 'container'], material: 'Plastic', category: 'Plastic' },
  { words: ['paper', 'newspaper', 'document'], material: 'Paper', category: 'Paper' },
  { words: ['glass', 'jar'], material: 'Glass', category: 'Glass' },
  { words: ['metal', 'steel', 'aluminium', 'aluminum'], material: 'Metal', category: 'Metal' },
  { words: ['food', 'vegetable', 'organic', 'compost'], material: 'Food Waste', category: 'Food' },
  { words: ['electronic', 'electronics', 'computer', 'phone', 'battery'], material: 'E-Waste', category: 'Electronic' },
  { words: ['textile', 'cloth', 'clothes', 'fabric'], material: 'Textile', category: 'Textile' },
  { words: ['furniture', 'chair', 'table', 'wood'], material: 'Furniture', category: 'Wood' },
];

function actionFor(material: ResourceMaterial, condition: ResourceCondition): RecommendedAction {
  if (material === 'Food Waste') return 'Compost';
  if (material === 'E-Waste') return 'Specialized Disposal';
  if (material === 'Furniture' || material === 'Textile') return condition === 'damaged' ? 'Recycle' : 'Donate';
  return condition === 'new' || condition === 'good' || condition === 'usable' ? 'Reuse' : 'Recycle';
}

export function classifyResource(listing: Pick<ResourceListing, 'title' | 'description' | 'category' | 'condition'>): AIAnalysis {
  const text = `${listing.title} ${listing.description}`.toLowerCase();
  const match = materialRules.find((rule) => rule.words.some((word) => text.includes(word)));
  const material = match?.material ?? (listing.category === 'Food' ? 'Food Waste' : listing.category === 'Wood' ? 'Furniture' : listing.category === 'Electronic' ? 'E-Waste' : listing.category === 'Other' ? 'Other' : listing.category as ResourceMaterial);
  const category = match?.category ?? listing.category;
  const confidence = match ? Math.min(0.96, text.split(' ').length > 4 ? 0.91 : 0.84) : 0.48;
  return {
    material,
    category,
    condition: listing.condition,
    recommendedAction: actionFor(material, listing.condition),
    confidence,
    analyzedAt: new Date().toISOString(),
    source: 'fallback',
  };
}

export async function analyzeResource(listing: ResourceListing): Promise<AIAnalysis> {
  const endpoint = import.meta.env.VITE_AI_ANALYSIS_ENDPOINT as string | undefined;
  if (!endpoint) return classifyResource(listing);

  const token = auth.currentUser ? await (auth.currentUser as unknown as { getIdToken: () => Promise<string> }).getIdToken() : undefined;
  if (!token) throw new Error('Please sign in again before analyzing this resource.');
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ resourceId: listing.id, imageUrl: listing.imageUrl, title: listing.title, description: listing.description, category: listing.category }),
    });
    if (!response.ok) throw new Error('The AI service could not analyze this resource.');
    const result = await response.json() as Omit<AIAnalysis, 'analyzedAt' | 'source'>;
    return { ...result, analyzedAt: new Date().toISOString(), source: 'ai' };
  } catch (error) {
    if (error instanceof TypeError) return classifyResource(listing);
    throw error;
  }
}