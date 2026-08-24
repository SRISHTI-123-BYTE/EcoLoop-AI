import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, MapPin, Package, Send } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { createResourceRequest, getResourceListing } from '@/firebase/resources';
import type { ResourceListing } from '@/types';

export default function ResourceDetailPage() {
  const { user } = useAuth();
  const { resourceId } = useParams<{ resourceId: string }>();
  const navigate = useNavigate();
  const [resource, setResource] = useState<ResourceListing | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!resourceId) return;
    getResourceListing(resourceId).then(setResource).catch(() => setError('Unable to load this resource.')).finally(() => setLoading(false));
  }, [resourceId]);

  const request = async (event: FormEvent) => {
    event.preventDefault();
    if (!resource || !resourceId || !user) return;
    if (resource.status !== 'available') {
      setError('This resource is no longer available.');
      return;
    }
    setSending(true);
    try {
      await createResourceRequest(resourceId, resource.providerId, user.id, user.fullName, message.trim());
      setSent(true);
    } catch {
      setError('Unable to send your request. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return <DashboardLayout>
    <Link to="/receiver/dashboard" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600 mb-6"><ArrowLeft className="w-4 h-4" /> Back to resources</Link>
    {loading ? <Card className="p-8 text-center text-gray-500">Loading resource...</Card> : !resource ? <Card className="p-8 text-center text-gray-600">{error || 'Resource not found.'}</Card> : <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 overflow-hidden">
        {resource.imageUrl ? <img src={resource.imageUrl} alt={resource.title} className="w-full max-h-80 object-cover" /> : <div className="h-40 bg-brand-50 flex items-center justify-center text-brand-600"><Package className="w-16 h-16" /></div>}
        <div className="p-6 space-y-4"><div><span className="text-sm text-brand-700 font-medium">{resource.category}</span><h1 className="text-2xl font-bold text-gray-900 mt-1">{resource.title}</h1><p className="text-gray-500">Listed by {resource.providerName}</p></div><p className="text-gray-700 leading-relaxed">{resource.description}</p><div className="grid grid-cols-2 gap-4 text-sm"><div><span className="text-gray-500">Quantity</span><p className="font-semibold">{resource.quantity} {resource.unit}</p></div><div><span className="text-gray-500">Condition</span><p className="font-semibold capitalize">{resource.condition}</p></div><div className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 text-brand-600" /><div><span className="text-gray-500">Pickup location</span><p className="font-semibold">{resource.city}</p><p>{resource.pickupAddress}</p></div></div></div></div>
      </Card>
      <Card className="p-6 h-fit"><h2 className="text-lg font-semibold mb-2">Request this resource</h2>{sent ? <div className="space-y-4 text-success-700"><p>Your request was sent to the provider.</p><Button variant="outline" onClick={() => navigate('/receiver/dashboard')}>Back to resources</Button></div> : <form onSubmit={request} className="space-y-4"><Textarea label="Message (optional)" rows={5} placeholder="Tell the provider how you will use or collect this resource." value={message} onChange={(event) => setMessage(event.target.value)} />{error && <p className="text-sm text-error-700">{error}</p>}<Button type="submit" className="w-full" disabled={sending}>{sending ? <Spinner size={18} className="text-white" /> : <><Send className="w-4 h-4" /> Send request</>}</Button></form>}</Card>
    </div>}
  </DashboardLayout>;
}