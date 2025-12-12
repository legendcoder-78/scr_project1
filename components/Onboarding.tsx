import React, { useState } from 'react';
import { Button } from './Button';
import { User } from '../types';
import { Sprout } from 'lucide-react';

interface OnboardingProps {
  onComplete: (user: User) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;

    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      location,
      joinedDate: new Date().toISOString(),
      points: 0,
      badges: ['Seedling']
    };
    onComplete(newUser);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafaf9] p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-stone-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
            <Sprout className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-stone-900 mb-2">Roots of Responsibility</h1>
          <p className="text-stone-600">Join the movement. Care for a tree, care for your community.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-stone-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              placeholder="Jane Doe"
              required
            />
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-stone-700 mb-1">
              City, State/Province
            </label>
            <input
              type="text"
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              placeholder="e.g. Portland, Oregon"
              required
            />
            <p className="text-xs text-stone-500 mt-1">
              Used to fetch accurate air quality and climate reports for your region.
            </p>
          </div>

          <Button type="submit" className="w-full" size="lg">
            Start Stewardship
          </Button>
        </form>
      </div>
    </div>
  );
};