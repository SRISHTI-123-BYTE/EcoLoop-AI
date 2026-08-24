import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Package, Save } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { createResourceListing, getResourceListing, updateResourceListing } from '@/firebase/resources';
import { RESOURCE_CATEGORIES, type CreateResourceListingData, type ResourceCategory, type ResourceCondition } from '@/types';
import { validateResourceListing } from '@/utils/resourceValidation';

const initialForm: CreateResourceListingData = {
  title: '',
  category: 'Other',
  description: '',
  quantity: 1,
  unit: 'kg',
  condition: 'good',
  availableFrom: '',
  availableUntil: '',
  pickupAddress: '',
  city: '',
};

export default function ResourceListingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { resourceId } = useParams<{ resourceId?: string }>();
  const editing = Boolean(resourceId);
  const [form, setForm] = useState<CreateResourceListingData>(initialForm);
  const [loadingResource, setLoadingResource] = useState(editing);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateResourceListingData, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!resourceId) return;
    getResourceListing(resourceId).then((listing) => {
      if (!listing || listing.providerId !== user?.id) {
        setSubmitError('This resource could not be found or is not yours to edit.');
      } else {
        setForm({
          title: listing.title,
          category: listing.category,
          description: listing.description,
          quantity: listing.quantity,
          unit: listing.unit,
          condition: listing.condition,
          availableFrom: listing.availableFrom,
          availableUntil: listing.availableUntil || '',
          pickupAddress: listing.pickupAddress,
          city: listing.city,
        });
      }
    }).catch(() => setSubmitError('Unable to load this resource.')).finally(() => setLoadingResource(false));
  }, [resourceId, user?.id]);

  const update = <Key extends keyof CreateResourceListingData>(key: Key, value: CreateResourceListingData[Key]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError('');
    const validationErrors = validateResourceListing(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length || !user) return;

    setLoading(true);
    try {
      let savedResourceId = resourceId;
      if (editing && resourceId) await updateResourceListing(resourceId, form);
      else savedResourceId = await createResourceListing(user.id, user.fullName, form);
      setSaved(true);
      setTimeout(() => navigate(`/provider/resources/${savedResourceId}/analyze`), 900);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to save this resource. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <Link to="/provider/dashboard" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </Link>
      <div className="max-w-3xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-brand-100 flex items-center justify-center text-brand-700">
              <Package className="w-6 h-6" />
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{editing ? 'Edit Resource' : 'List a Resource'}</h1>
          </div>
          <p className="text-gray-600">Add enough detail for EcoLoop partners to understand, match, and collect your resource.</p>
        </div>

        {saved && (
          <div className="mb-6 flex items-center gap-2 p-4 rounded-xl bg-success-50 border border-success-200 text-success-700">
            <CheckCircle2 className="w-5 h-5" /> Resource listed successfully. Returning to your dashboard...
          </div>
        )}
        {submitError && <div className="mb-6 p-4 rounded-xl bg-error-50 border border-error-200 text-error-700 text-sm">{submitError}</div>}

        {loadingResource ? <Card className="p-8 text-center text-gray-500">Loading resource...</Card> : <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-900">Resource details</h2>
            <Input label="Resource name" placeholder="e.g. Clean cardboard boxes" value={form.title} onChange={(event) => update('title', event.target.value)} error={errors.title} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Category" value={form.category} onChange={(event) => update('category', event.target.value as ResourceCategory)}>
                {RESOURCE_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </Select>
              <Select label="Condition" value={form.condition} onChange={(event) => update('condition', event.target.value as ResourceCondition)}>
                <option value="new">New</option>
                <option value="good">Good</option>
                <option value="usable">Usable</option>
                <option value="damaged">Damaged</option>
              </Select>
            </div>
            <Textarea label="Description" placeholder="Describe the material, cleanliness, packaging, or handling requirements." rows={4} value={form.description} onChange={(event) => update('description', event.target.value)} error={errors.description} />
            <Input label="Resource image (optional)" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => update('imageFile', event.target.files?.[0])} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Quantity" type="number" min="0.01" step="0.01" value={form.quantity} onChange={(event) => update('quantity', Number(event.target.value))} error={errors.quantity} />
              <Select label="Unit" value={form.unit} onChange={(event) => update('unit', event.target.value)}>
                <option value="kg">Kilograms (kg)</option>
                <option value="tonnes">Tonnes</option>
                <option value="litres">Litres (L)</option>
                <option value="units">Units</option>
                <option value="bags">Bags</option>
                <option value="boxes">Boxes</option>
              </Select>
            </div>
          </Card>

          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-900">Availability and pickup</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Available from" type="datetime-local" value={form.availableFrom} onChange={(event) => update('availableFrom', event.target.value)} error={errors.availableFrom} />
              <Input label="Available until (optional)" type="datetime-local" value={form.availableUntil} onChange={(event) => update('availableUntil', event.target.value)} error={errors.availableUntil} />
            </div>
            <Textarea label="Pickup address" placeholder="Building, street, landmark, and access instructions" rows={3} value={form.pickupAddress} onChange={(event) => update('pickupAddress', event.target.value)} error={errors.pickupAddress} />
            <Input label="City" placeholder="Vellore" value={form.city} onChange={(event) => update('city', event.target.value)} error={errors.city} />
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/provider/dashboard')}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={loading || saved}>
              {loading ? <Spinner size={18} className="text-white" /> : <><Save className="w-4 h-4" /> {editing ? 'Save changes' : 'Publish resource'}</>}
            </Button>
          </div>
        </form>}
      </div>
    </DashboardLayout>
  );
}
