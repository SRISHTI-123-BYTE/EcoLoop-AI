import { Link } from 'react-router-dom';
import { Recycle, Mail, Phone, MapPin, Github, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100 mt-20">
      <div className="section-padding py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center">
                <Recycle className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                EcoLoop<span className="text-brand-400"> AI</span>
              </span>
            </Link>
            <p className="text-sm text-brand-200 leading-relaxed">
              Intelligent circular resource recovery and redistribution for a sustainable future.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/#features" className="text-brand-200 hover:text-white transition-colors">Features</a></li>
              <li><a href="/#how-it-works" className="text-brand-200 hover:text-white transition-colors">How It Works</a></li>
              <li><a href="/#impact" className="text-brand-200 hover:text-white transition-colors">Impact</a></li>
              <li><Link to="/register" className="text-brand-200 hover:text-white transition-colors">Get Started</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/#about" className="text-brand-200 hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="text-brand-200 hover:text-white transition-colors">Documentation</a></li>
              <li><a href="#" className="text-brand-200 hover:text-white transition-colors">API Reference</a></li>
              <li><a href="#" className="text-brand-200 hover:text-white transition-colors">Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Connect</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-brand-200"><Mail className="w-4 h-4" /> hello@ecoloop.ai</li>
              <li className="flex items-center gap-2 text-brand-200"><Phone className="w-4 h-4" /> +1 (555) 123-4567</li>
              <li className="flex items-center gap-2 text-brand-200"><MapPin className="w-4 h-4" /> San Francisco, CA</li>
              <li className="flex items-center gap-3 mt-3">
                <a href="#" className="w-8 h-8 rounded-lg bg-brand-800 hover:bg-brand-700 flex items-center justify-center transition-colors" aria-label="GitHub"><Github className="w-4 h-4" /></a>
                <a href="#" className="w-8 h-8 rounded-lg bg-brand-800 hover:bg-brand-700 flex items-center justify-center transition-colors" aria-label="Twitter"><Twitter className="w-4 h-4" /></a>
                <a href="#" className="w-8 h-8 rounded-lg bg-brand-800 hover:bg-brand-700 flex items-center justify-center transition-colors" aria-label="LinkedIn"><Linkedin className="w-4 h-4" /></a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-brand-300">© 2026 EcoLoop AI. All rights reserved.</p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-brand-300 hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="text-brand-300 hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="text-brand-300 hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
