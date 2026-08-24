import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Image as ImageIcon, RefreshCw, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { getResourceListing, saveAIAnalysis, submitAIFeedback } from '@/firebase/resources';
import { analyzeResource } from '@/utils/resourceAnalysis';
import { RESOURCE_CATEGORIES, type AIAnalysis, type ResourceCategory, type ResourceCondition, type ResourceListing } from '@/types';

const confidenceLabel = (value: number) => value >= 0.85 ? 'High confidence' : value >= 0.6 ? 'Review recommended' : 'Manual classification required';

export default function ResourceAnalysisPage() {
  const { user } = useAuth();
  const { resourceId } = useParams<{ resourceId: string }>();
  const navigate = useNavigate();
  const [listing, setListing] = useState<ResourceListing | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [correctionMode, setCorrectionMode] = useState(false);
  const [correctionCategory, setCorrectionCategory] = useState<ResourceCategory>('Other');
  const [correctionCondition, setCorrectionCondition] = useState<ResourceCondition>('good');
  const [saved, setSaved] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const runAnalysis = async (resource: ResourceListing) => {
    setAnalyzing(true);
    setError('');
    try { setAnalysis(await analyzeResource(resource)); } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to analyze this resource.'); }
    finally { setAnalyzing(false); }
  };

  useEffect(() => {
    if (!resourceId) return;
    getResourceListing(resourceId).then((resource) => {
      if (!resource || resource.providerId !== user?.id) { setError('This resource could not be found or is not yours to analyze.'); return; }
      setListing(resource);
      setCorrectionCategory(resource.category);
      setCorrectionCondition(resource.condition);
      if (resource.aiAnalysis) setAnalysis(resource.aiAnalysis);
      else void runAnalysis(resource);
    }).catch(() => setError('Unable to load this resource.')).finally(() => setLoading(false));
  }, [resourceId, user?.id]);

  const save = async (confirmed: boolean) => {
    if (!resourceId || !analysis) return;
    setSaving(true);
    const savedAnalysis = confirmed ? analysis : { ...analysis, category: correctionCategory, condition: correctionCondition };
    try { await saveAIAnalysis(user?.id || '', resourceId, savedAnalysis, confirmed, confirmed ? undefined : { category: correctionCategory, condition: correctionCondition }); if (confirmed) setSaved(true); else navigate('/provider/dashboard'); }
    catch { setError('Unable to save the analysis. Please try again.'); }
    finally { setSaving(false); }
  };

  const sendFeedback = async (correct: boolean) => {
    if (!user || !resourceId || !analysis) return;
    try {
      await submitAIFeedback(user.id, resourceId, analysis, correct, correct ? undefined : { category: correctionCategory, condition: correctionCondition });
      setFeedbackSent(true);
    } catch { setError('Unable to save your feedback. Please try again.'); }
  };

  return <DashboardLayout>
    <Link to="/provider/dashboard" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600 mb-6"><ArrowLeft className="w-4 h-4" /> Back to dashboard</Link>
    {loading ? <Card className="p-10 text-center"><Spinner size={24} className="mx-auto text-brand-600" /></Card> : !listing ? <Card className="p-8 text-center text-gray-600">{error || 'Resource unavailable.'}</Card> : <div className="max-w-4xl">
      <div className="mb-8"><div className="flex items-center gap-3 mb-2"><div className="w-11 h-11 rounded-xl bg-brand-100 flex items-center justify-center text-brand-700"><Sparkles className="w-6 h-6" /></div><h1 className="text-2xl lg:text-3xl font-bold text-gray-900">AI Resource Analysis</h1></div><p className="text-gray-600">Review the suggestion before it becomes trusted matching data.</p></div>
      {error && <div className="mb-5 flex items-center gap-2 p-4 rounded-xl bg-error-50 border border-error-200 text-error-700 text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 overflow-hidden p-0">{listing.imageUrl ? <img src={listing.imageUrl} alt={listing.title} className="w-full aspect-[4/3] object-cover" /> : <div className="aspect-[4/3] bg-brand-50 flex flex-col items-center justify-center text-brand-600"><ImageIcon className="w-12 h-12 mb-2" /><span className="text-sm">No image provided</span></div>}<div className="p-5"><h2 className="font-semibold text-gray-900">{listing.title}</h2><p className="text-sm text-gray-500 mt-1">{listing.quantity} {listing.unit} · {listing.category}</p><p className="text-sm text-gray-600 mt-4">{listing.description}</p></div></Card>
        <Card className="lg:col-span-3 p-6">{analyzing ? <div className="py-12 text-center"><Spinner size={32} className="mx-auto text-brand-600" /><h2 className="font-semibold text-gray-900 mt-4">Analyzing resource...</h2><p className="text-sm text-gray-500 mt-1">Combining your description and category with the analysis service.</p></div> : analysis ? <><div className="flex items-start justify-between gap-4 mb-6"><div><p className="text-xs uppercase tracking-wider font-semibold text-brand-600">Analysis complete</p><h2 className="text-xl font-bold text-gray-900 mt-1">Structured recommendation</h2></div><Badge variant={analysis.confidence >= 0.85 ? 'success' : 'warning'}>{Math.round(analysis.confidence * 100)}%</Badge></div><dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">{[['Detected material', analysis.material], ['Category', analysis.category], ['Condition', analysis.condition], ['Recommended action', analysis.recommendedAction]].map(([label, value]) => <div key={label} className="p-4 rounded-xl bg-gray-50"><dt className="text-xs text-gray-500 mb-1">{label}</dt><dd className="font-semibold text-gray-900 capitalize">{value}</dd></div>)}</dl><div className={`flex items-center gap-2 p-3 rounded-xl text-sm ${analysis.confidence >= 0.85 ? 'bg-success-50 text-success-700' : 'bg-warning-50 text-warning-700'}`}><CheckCircle2 className="w-4 h-4" />{confidenceLabel(analysis.confidence)}</div>{correctionMode && <div className="mt-5 p-4 rounded-xl border border-warning-200 bg-warning-50 space-y-4"><p className="text-sm font-semibold text-gray-900">Correct the provider category</p><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><Select label="Correct category" value={correctionCategory} onChange={(event) => setCorrectionCategory(event.target.value as ResourceCategory)}>{RESOURCE_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</Select><Select label="Correct condition" value={correctionCondition} onChange={(event) => setCorrectionCondition(event.target.value as ResourceCondition)}><option value="new">New</option><option value="good">Good</option><option value="usable">Usable</option><option value="damaged">Damaged</option></Select></div></div>}{saved && <div className="mt-5 p-4 rounded-xl bg-success-50 text-success-700"><p className="font-semibold">Analysis saved.</p>{feedbackSent ? <p className="text-sm mt-1">Thanks for helping improve EcoLoop.</p> : <div className="flex flex-wrap items-center gap-3 mt-3"><span className="text-sm">Was this classification correct?</span><Button variant="outline" size="sm" onClick={() => void sendFeedback(true)}><ThumbsUp className="w-4 h-4" /> Yes</Button><Button variant="ghost" size="sm" onClick={() => { setCorrectionMode(true); void sendFeedback(false); }}><ThumbsDown className="w-4 h-4" /> No</Button></div>}</div>}<div className="flex flex-wrap justify-end gap-3 mt-6">{!saved && <><Button variant="ghost" onClick={() => void runAnalysis(listing)} disabled={saving}><RefreshCw className="w-4 h-4" /> Analyze again</Button>{correctionMode ? <Button variant="outline" onClick={() => void save(false)} disabled={saving}><CheckCircle2 className="w-4 h-4" /> Save correction</Button> : <Button variant="outline" onClick={() => setCorrectionMode(true)} disabled={saving}>Correct result</Button>}<Button onClick={() => void save(true)} disabled={saving}>{saving ? <Spinner size={18} className="text-white" /> : <><CheckCircle2 className="w-4 h-4" /> Confirm analysis</>}</Button></>}</div></> : null}</Card>
      </div>
    </div>}
  </DashboardLayout>;
}