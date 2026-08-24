import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { storage } from '@/firebase/config';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type { AIAnalysis, CreateResourceListingData, ResourceListing, ResourceRequest, ResourceStatus } from '@/types';

const resourcesCollection = collection(db, 'resources');

function toListing(id: string, data: Record<string, unknown>): ResourceListing {
  const normalizeDate = (value: unknown) => {
    if (value && typeof value === 'object' && 'toDate' in value) return (value as { toDate: () => Date }).toDate().toISOString();
    return String(value || '');
  };
  return { id, ...data, createdAt: normalizeDate(data.createdAt), updatedAt: normalizeDate(data.updatedAt) } as ResourceListing;
}

export async function createResourceListing(providerId: string, providerName: string, data: CreateResourceListingData): Promise<string> {
  try {
    const { imageFile, ...resourceData } = data;
    const result = await addDoc(resourcesCollection, {
      ...resourceData,
      providerId,
      providerName,
      status: 'available' satisfies ResourceStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (imageFile) {
      const imageRef = ref(storage, `resources/${result.id}/${imageFile.name}`);
      const uploaded = await uploadBytes(imageRef, imageFile);
      await updateDoc(result, { imageUrl: await getDownloadURL(uploaded.ref) });
    }
    return result.id;
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'permission-denied') {
      throw new Error('Firestore denied this listing. Deploy firestore.rules and confirm this account has the provider role.');
    }
    if (code === 'failed-precondition') {
      throw new Error('Firestore is not ready for this project. Create the Firestore database in Firebase Console.');
    }
    throw new Error('Unable to connect to Firestore. Check your Firebase project configuration.');
  }
}

export async function getProviderResourceListings(providerId: string): Promise<ResourceListing[]> {
  const result = await getDocs(query(resourcesCollection, where('providerId', '==', providerId)));
  return result.docs
    .map((item) => toListing(item.id, item.data() as Record<string, unknown>))
    .sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)));
}

export async function updateResourceStatus(id: string, status: ResourceStatus): Promise<void> {
  await updateDoc(doc(db, 'resources', id), { status, updatedAt: serverTimestamp() });
}

export async function deleteResourceListing(id: string): Promise<void> {
  await deleteDoc(doc(db, 'resources', id));
}

export async function getAvailableResourceListings(): Promise<ResourceListing[]> {
  const result = await getDocs(query(resourcesCollection, where('status', '==', 'available')));
  return result.docs.map((item) => toListing(item.id, item.data() as Record<string, unknown>));
}

export async function getResourceListing(id: string): Promise<ResourceListing | null> {
  const result = await getDoc(doc(db, 'resources', id));
  return result.exists() ? toListing(result.id, result.data() as Record<string, unknown>) : null;
}

export async function updateResourceListing(id: string, updates: CreateResourceListingData): Promise<void> {
  const { imageFile, ...resourceData } = updates;
  const resourceRef = doc(db, 'resources', id);
  await updateDoc(resourceRef, { ...resourceData, updatedAt: serverTimestamp() });
  if (imageFile) {
    const imageRef = ref(storage, `resources/${id}/${imageFile.name}`);
    const uploaded = await uploadBytes(imageRef, imageFile);
    await updateDoc(resourceRef, { imageUrl: await getDownloadURL(uploaded.ref) });
  }
}

export async function createResourceRequest(resourceId: string, providerId: string, receiverId: string, receiverName: string, message: string): Promise<void> {
  await addDoc(collection(db, 'resourceRequests'), {
    resourceId, providerId, receiverId, receiverName, message, status: 'pending', createdAt: serverTimestamp(),
  });
}

function toRequest(id: string, data: Record<string, unknown>): ResourceRequest {
  const createdAt = data.createdAt && typeof data.createdAt === 'object' && 'toDate' in data.createdAt
    ? (data.createdAt as { toDate: () => Date }).toDate().toISOString()
    : String(data.createdAt || '');
  return { id, ...data, createdAt } as ResourceRequest;
}

export async function getReceiverRequests(receiverId: string): Promise<ResourceRequest[]> {
  const result = await getDocs(query(collection(db, 'resourceRequests'), where('receiverId', '==', receiverId)));
  return result.docs.map((item) => toRequest(item.id, item.data() as Record<string, unknown>));
}

export async function getProviderRequests(providerId: string): Promise<ResourceRequest[]> {
  const result = await getDocs(query(collection(db, 'resourceRequests'), where('providerId', '==', providerId)));
  return result.docs.map((item) => toRequest(item.id, item.data() as Record<string, unknown>));
}

export async function updateResourceRequest(requestId: string, status: ResourceRequest['status'], resourceId: string): Promise<void> {
  await updateDoc(doc(db, 'resourceRequests', requestId), { status });
  if (status === 'approved') await updateResourceStatus(resourceId, 'claimed');
}

export async function saveAIAnalysis(providerId: string, id: string, analysis: AIAnalysis, confirmed: boolean, correction?: Partial<AIAnalysis>): Promise<void> {
  await updateDoc(doc(db, 'resources', id), {
    aiAnalysis: analysis,
    aiConfirmed: confirmed,
    ...(correction ? { aiCorrection: { ...correction, correctedAt: new Date().toISOString() } } : {}),
    updatedAt: serverTimestamp(),
  });
  try {
    await addDoc(collection(db, 'resourceAnalyses'), {
      resourceId: id,
      providerId,
      analysis,
      confirmed,
      correction: correction || null,
      analyzedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Analysis history is unavailable until the latest Firestore rules are deployed.', error);
  }
}

export async function submitAIFeedback(providerId: string, resourceId: string, analysis: AIAnalysis, correct: boolean, correction?: { category: string; condition: string }): Promise<void> {
  await addDoc(collection(db, 'aiFeedback'), {
    providerId,
    resourceId,
    analysis,
    correct,
    correction: correction || null,
    submittedAt: serverTimestamp(),
  });
}