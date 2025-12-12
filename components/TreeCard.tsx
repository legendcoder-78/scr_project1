import React from 'react';
import { Tree } from '../types';
import { MapPin, Droplets, Heart } from 'lucide-react';

interface TreeCardProps {
  tree: Tree;
  isOwner: boolean;
  onRequestHelp?: () => void;
  onCare?: () => void;
}

export const TreeCard: React.FC<TreeCardProps> = ({ tree, isOwner, onRequestHelp, onCare }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
      <div className="relative h-48">
        <img 
          src={tree.imageUrl} 
          alt={tree.nickname} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-emerald-800 uppercase tracking-wide">
          {tree.status.replace('_', ' ')}
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-serif font-bold text-stone-900">{tree.nickname}</h3>
            <p className="text-stone-500 text-sm flex items-center mt-1">
              <MapPin className="w-4 h-4 mr-1" />
              {tree.lat.toFixed(4)}, {tree.lng.toFixed(4)}
            </p>
          </div>
          <div className="bg-emerald-50 p-2 rounded-lg">
            <Heart className="w-6 h-6 text-emerald-600 fill-current" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center text-sm text-stone-600">
            <span className="font-medium mr-2">Species:</span> {tree.species || 'Unknown Species'}
          </div>
          <div className="flex items-center text-sm text-stone-600">
            <span className="font-medium mr-2">Last Care:</span> {new Date(tree.lastCareDate).toLocaleDateString()}
          </div>
        </div>

        {isOwner && (
          <div className="mt-6 flex gap-3">
             <button 
              onClick={onCare}
              className="flex-1 flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              <Droplets className="w-4 h-4 mr-2" />
              Water / Care
            </button>
            <button 
              onClick={onRequestHelp}
              className="flex-1 flex items-center justify-center px-4 py-2 border border-stone-300 rounded-lg shadow-sm text-sm font-medium text-stone-700 bg-white hover:bg-stone-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stone-500"
            >
              Request Help
            </button>
          </div>
        )}
      </div>
    </div>
  );
};