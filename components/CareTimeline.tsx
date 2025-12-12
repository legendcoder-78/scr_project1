import React, { useState } from 'react';
import { CareLogEntry, Tree } from '../types';
import { Button } from './Button';
import { Droplets, Scissors, Sprout, CheckCircle, Camera, Calendar } from 'lucide-react';

interface CareTimelineProps {
  tree: Tree;
  logs: CareLogEntry[];
  onAddLog: (action: CareLogEntry['action'], notes: string, hasPhoto: boolean) => void;
}

export const CareTimeline: React.FC<CareTimelineProps> = ({ tree, logs, onAddLog }) => {
  const [isLogging, setIsLogging] = useState(false);
  const [selectedAction, setSelectedAction] = useState<CareLogEntry['action']>('watered');
  const [notes, setNotes] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog(selectedAction, notes, hasPhoto);
    setIsLogging(false);
    setNotes('');
    setHasPhoto(false);
    setSelectedAction('watered');
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'watered': return <Droplets className="w-4 h-4 text-blue-500" />;
      case 'pruned': return <Scissors className="w-4 h-4 text-orange-500" />;
      case 'fertilized': return <Sprout className="w-4 h-4 text-emerald-500" />;
      default: return <CheckCircle className="w-4 h-4 text-stone-500" />;
    }
  };

  const getActionLabel = (action: string) => {
    return action.charAt(0).toUpperCase() + action.slice(1);
  };

  // Sort logs newest first
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-serif font-bold text-stone-900">Tree Progress Tracker</h2>
        <Button onClick={() => setIsLogging(!isLogging)} size="sm">
          {isLogging ? 'Cancel' : 'Log Care Activity'}
        </Button>
      </div>

      {isLogging && (
        <form onSubmit={handleSubmit} className="mb-8 bg-stone-50 p-4 rounded-lg border border-stone-200 animate-in fade-in slide-in-from-top-2">
          <h3 className="text-sm font-semibold text-stone-800 mb-3">Record New Activity</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            {['watered', 'fertilized', 'pruned', 'check-in'].map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => setSelectedAction(action as any)}
                className={`p-2 rounded-md text-sm font-medium border flex items-center justify-center gap-2 transition-colors ${
                  selectedAction === action
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                    : 'bg-white border-stone-300 text-stone-600 hover:bg-stone-50'
                }`}
              >
                {getActionIcon(action)}
                {getActionLabel(action)}
              </button>
            ))}
          </div>

          <div className="mb-4">
            <textarea
              className="w-full p-2 border border-stone-300 rounded-md text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="Add notes about the tree's condition..."
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setHasPhoto(!hasPhoto)}
              className={`flex items-center text-sm ${hasPhoto ? 'text-emerald-600 font-medium' : 'text-stone-500 hover:text-stone-700'}`}
            >
              <Camera className="w-4 h-4 mr-1.5" />
              {hasPhoto ? 'Photo Attached' : 'Add Photo'}
            </button>
            <Button type="submit" size="sm">Save Entry</Button>
          </div>
        </form>
      )}

      <div className="relative border-l-2 border-stone-100 ml-3 space-y-8">
        {sortedLogs.length === 0 ? (
          <div className="pl-8 py-4 text-stone-500 text-sm italic">
            No care activities logged yet. Start caring for your tree today!
          </div>
        ) : (
          sortedLogs.map((log) => (
            <div key={log.id} className="relative pl-8">
              <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-emerald-200 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                    {getActionIcon(log.action)}
                    {getActionLabel(log.action)}
                  </span>
                </div>
                <span className="text-xs text-stone-400 flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(log.date).toLocaleDateString()} at {new Date(log.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>

              {log.notes && (
                <p className="text-stone-600 text-sm mt-1 bg-stone-50 p-2 rounded border border-stone-100 inline-block">
                  {log.notes}
                </p>
              )}

              {log.photoUrl && (
                <div className="mt-2">
                  <img 
                    src={log.photoUrl} 
                    alt="Tree progress" 
                    className="w-24 h-24 object-cover rounded-lg border border-stone-200 hover:scale-105 transition-transform cursor-pointer" 
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};