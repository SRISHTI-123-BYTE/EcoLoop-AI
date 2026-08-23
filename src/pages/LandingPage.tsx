import {
  Recycle, Brain, Truck, BarChart3, Leaf, ArrowRight, Shield, Zap,
  Users, Package, TrendingDown, Globe, CheckCircle2, Sparkles, ClipboardList,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

const features = [
  {
    icon: <Brain className="w-6 h-6" />,
    title: 'AI-Powered Matching',
    description: 'Our intelligent engine matches surplus resources with the right receivers in real time, minimizing waste and maximizing impact.',
  },
  {
    icon: <Truck className="w-6 h-6" />,
    title: 'Smart Logistics',
    description: 'Coordinate pickups and deliveries with optimized routing, reducing transportation costs and carbon footprint.',
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: 'Impact Analytics',
    description: 'Track your sustainability metrics with detailed dashboards showing waste diverted, CO2 saved, and resources recovered.',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Verified Network',
    description: 'Every provider and receiver is verified, ensuring trust and compliance across the entire circular supply chain.',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Real-Time Tracking',
    description: 'Monitor every transaction from listing to delivery with live status updates and automated notifications.',
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: 'Scalable Ecosystem',
    description: 'From local communities to global enterprises, EcoLoop AI scales to support circular economies of any size.',
  },
];

const steps = [
  {
    icon: <Package className="w-6 h-6" />,
    title: 'List Resources',
    description: 'Providers list surplus materials, food, or byproducts on the platform with details and availability.',
  },
  {
    icon: <Brain className="w-6 h-6" />,
    title: 'AI Matching',
    description: 'Our AI engine finds the best receiver based on location, resource type, and capacity requirements.',
  },
  {
    icon: <ClipboardList className="w-5 h-5" />,
    title: 'Request & Approve',
    description: 'Receivers request resources, providers approve, and the transaction is logged for transparency.',
  },
  {
    icon: <Truck className="w-6 h-6" />,
    title: 'Pickup & Recover',
    description: 'Logistics are coordinated, resources are recovered, and impact is measured and reported.',
  },
];

const stats = [
  { value: '2.4M', label: 'Tons Recovered' },
  { value: '180K', label: 'Tons CO₂ Saved' },
  { value: '5,200+', label: 'Active Organizations' },
  { value: '98%', label: 'Match Success Rate' },
];

const orgTypes = [
  { icon: '🍽️', label: 'Restaurants' },
  { icon: '🎓', label: 'Colleges' },
  { icon: '🏢', label: 'Companies' },
  { icon: '♻️', label: 'Recyclers' },
  { icon: '🤝', label: 'NGOs' },
  { icon: '🌱', label: 'Composting' },
  { icon: '🗑️', label: 'Waste Collectors' },
  { icon: '🏭', label: 'Manufacturing' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(6,182,212,0.3) 0%, transparent 50%)',
          }}
        />
        <div className="relative section-padding py-20 lg:py-28">
          <div className="max-w-3xl mx-auto text-center text-white">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4 text-earth-300" />
              <span className="text-sm font-medium">AI-Driven Circular Economy Platform</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6 text-balance animate-fade-in-up">
              Turn Waste Into <span className="text-earth-300">Worth</span>. Build a{' '}
              <span className="text-accent-200">Circular</span> Future.
            </h1>
            <p className="text-lg lg:text-xl text-brand-100 mb-8 leading-relaxed max-w-2xl mx-auto animate-fade-in-up">
              EcoLoop AI intelligently connects resource providers with receivers, recovering and
              redistributing surplus materials to eliminate waste and power a sustainable economy.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up">
              <Button
                to="/register"
                variant="primary"
                size="lg"
                className="bg-white text-brand-700 hover:bg-brand-50 shadow-2xl"
              >
                Start Your Journey <ArrowRight className="w-5 h-5" />
              </Button>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-white border-2 border-white/30 hover:bg-white/10 transition-all duration-200"
              >
                See How It Works
              </a>
            </div>
          </div>
        </div>

        <Leaf className="absolute top-20 left-10 w-12 h-12 text-white/10 animate-float" />
        <Leaf className="absolute bottom-10 right-20 w-16 h-16 text-white/10 animate-float" />
      </section>

      {/* Stats */}
      <section className="section-padding -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-6 text-center card-hover">
              <p className="text-3xl lg:text-4xl font-bold gradient-text">{stat.value}</p>
              <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section-padding py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="brand" className="mb-4">Features</Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to <span className="gradient-text">Close the Loop</span>
          </h2>
          <p className="text-gray-600 text-lg">
            A comprehensive platform powered by AI to manage the entire lifecycle of resource recovery and redistribution.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} hover className="p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-gradient-to-b from-white to-brand-50 py-20">
        <div className="section-padding">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="accent" className="mb-4">How It Works</Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Four Steps to a <span className="gradient-text">Circular Economy</span>
            </h2>
            <p className="text-gray-600 text-lg">
              A seamless process from surplus to recovery, powered by AI at every step.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, idx) => (
              <div key={step.title} className="relative">
                <Card className="p-6 h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
                      {step.icon}
                    </div>
                    <span className="text-3xl font-bold text-brand-200">{idx + 1}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
                </Card>
                {idx < steps.length - 1 && (
                  <ArrowRight className="hidden lg:block absolute top-1/2 -right-4 w-6 h-6 text-brand-300 -translate-y-1/2" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Org Types */}
      <section className="section-padding py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="earth" className="mb-4">Who We Serve</Badge>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Built for Every <span className="gradient-text">Circular Participant</span>
          </h2>
          <p className="text-gray-600 text-lg">
            From restaurants to recyclers, EcoLoop AI supports organizations of all types in their sustainability journey.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {orgTypes.map((org) => (
            <Card key={org.label} hover className="p-6 text-center">
              <div className="text-4xl mb-2">{org.icon}</div>
              <p className="text-sm font-medium text-gray-700">{org.label}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Impact */}
      <section id="impact" className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-700 via-brand-800 to-accent-800" />
        <div className="relative section-padding">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <Badge variant="earth" className="mb-4 bg-white/15 text-earth-200 border border-white/20">
                Our Impact
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Measurable Change, <span className="text-earth-300">Real Results</span>
              </h2>
              <p className="text-brand-100 text-lg mb-8 leading-relaxed">
                Every transaction on EcoLoop AI contributes to a measurable reduction in waste and carbon emissions.
                Together, our community is building a more sustainable world, one resource at a time.
              </p>
              <div className="space-y-4">
                {[
                  'Diverted 2.4M tons of material from landfills',
                  'Saved 180K tons of CO₂ emissions',
                  'Connected 5,200+ organizations globally',
                  'Achieved 98% AI match success rate',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-earth-300 flex-shrink-0 mt-0.5" />
                    <span className="text-brand-100">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: <TrendingDown className="w-8 h-8" />, value: '42%', label: 'Waste Reduction' },
                { icon: <Leaf className="w-8 h-8" />, value: '180K', label: 'Tons CO₂ Saved' },
                { icon: <Users className="w-8 h-8" />, value: '5.2K+', label: 'Organizations' },
                { icon: <Recycle className="w-8 h-8" />, value: '2.4M', label: 'Tons Recovered' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
                >
                  <div className="text-earth-300 mb-3">{item.icon}</div>
                  <p className="text-3xl font-bold text-white">{item.value}</p>
                  <p className="text-sm text-brand-200 mt-1">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About / CTA */}
      <section id="about" className="section-padding py-20">
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-8 lg:p-12">
              <Badge variant="brand" className="mb-4">About EcoLoop AI</Badge>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Join the <span className="gradient-text">Circular Revolution</span>
              </h2>
              <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                EcoLoop AI is more than a platform — it's a movement. We're building the infrastructure
                for a world where resources are never wasted, where every surplus finds a purpose, and where
                sustainability is not just a goal but a reality.
              </p>
              <p className="text-gray-600 mb-8">
                Whether you're a restaurant with surplus food, a manufacturer with byproducts, or an NGO
                serving communities in need, EcoLoop AI connects you with the right partners to close the loop.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button to="/register" variant="primary" size="lg">
                  Create Account <ArrowRight className="w-5 h-5" />
                </Button>
                <Button to="/login" variant="outline" size="lg">
                  Login
                </Button>
              </div>
            </div>
            <div className="relative bg-gradient-to-br from-brand-600 to-accent-600 p-8 lg:p-12 flex items-center justify-center">
              <div className="text-center text-white">
                <Recycle className="w-20 h-20 mx-auto mb-4 animate-float" />
                <p className="text-2xl font-display font-bold mb-2">Zero Waste. Full Impact.</p>
                <p className="text-brand-100">Be part of the solution.</p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <Footer />
    </div>
  );
}
