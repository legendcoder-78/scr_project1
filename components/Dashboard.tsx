import React, { useEffect, useState } from 'react';
import { User, Tree, ClimateReport, CareRequest, CareLogEntry, ForumPost } from '../types';
import { getClimateInsights } from '../services/geminiService';
import { TreeCard } from './TreeCard';
import { CareTimeline } from './CareTimeline';
import { Forum } from './Forum';
import { Button } from './Button';
import { PlusCircle, AlertCircle, Leaf, Wind, ThermometerSun, Map, Newspaper, Award, Trophy, Star, Sprout } from 'lucide-react';

interface DashboardProps {
  user: User;
  userTree?: Tree;
  careLogs: CareLogEntry[];
  forumPosts: ForumPost[];
  availableRequests: CareRequest[];
  onTagTree: () => void;
  onRequestHelp: () => void;
  onCareTree: () => void; // Legacy simple care
  onAddCareLog: (action: CareLogEntry['action'], notes: string, hasPhoto: boolean) => void;
  onAddForumPost: (title: string, content: string, category: ForumPost['category']) => void;
  onForumReply: (postId: string, content: string) => void;
  onFulfillRequest: (reqId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  user, 
  userTree, 
  careLogs,
  forumPosts,
  availableRequests,
  onTagTree, 
  onRequestHelp, 
  onCareTree,
  onAddCareLog,
  onAddForumPost,
  onForumReply,
  onFulfillRequest
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'my-tree' | 'forum'>('overview');
  const [report, setReport] = useState<ClimateReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getClimateInsights(user.location);
        if (mounted) setReport(data);
      } catch (err) {
        if (mounted) setError("Could not load local climate data.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => { mounted = false; };
  }, [user.location]);

  return (
    <div className="space-y-8">
      {/* Welcome & Gamification Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-stone-900">
              Welcome back, {user.name}
            </h1>
            <p className="text-stone-600 mt-1">
              Roots of Responsibility in {user.location}
            </p>
          </div>
          
          <div className="flex items-center gap-6 bg-emerald-50 px-6 py-4 rounded-xl border border-emerald-100">
             <div className="text-center">
               <span className="block text-2xl font-bold text-emerald-700">{user.points}</span>
               <span className="text-xs uppercase tracking-wider text-emerald-800 font-semibold">Points</span>
             </div>
             <div className="h-10 w-px bg-emerald-200"></div>
             <div>
               <div className="flex gap-2">
                 {user.badges.length > 0 ? user.badges.map(badge => (
                   <div key={badge} className="flex flex-col items-center" title={badge}>
                      <div className="bg-white p-2 rounded-full shadow-sm border border-emerald-100">
                        {badge === 'Seedling' && <Leaf className="w-5 h-5 text-green-500" />}
                        {badge === 'Sapling' && <Sprout className="w-5 h-5 text-emerald-600" />}
                        {badge === 'Guardian' && <Trophy className="w-5 h-5 text-amber-500" />}
                        {badge === 'Community Voice' && <Star className="w-5 h-5 text-blue-500" />}
                      </div>
                   </div>
                 )) : (
                   <span className="text-sm text-stone-500 italic">No badges yet</span>
                 )}
               </div>
             </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mt-8 border-b border-stone-200">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'overview' 
                ? 'border-emerald-600 text-emerald-800' 
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:border-stone-300'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('my-tree')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'my-tree' 
                ? 'border-emerald-600 text-emerald-800' 
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:border-stone-300'
            }`}
          >
            My Tree Journey
          </button>
          <button
            onClick={() => setActiveTab('forum')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'forum' 
                ? 'border-emerald-600 text-emerald-800' 
                : 'border-transparent text-stone-500 hover:text-stone-700 hover:border-stone-300'
            }`}
          >
            Community Forum
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-2">
          {/* Left Column: Quick Stewardship */}
          <div className="space-y-8 lg:col-span-1">
            <section>
              <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center">
                <Leaf className="w-5 h-5 mr-2 text-emerald-600" />
                Quick Actions
              </h2>
              {userTree ? (
                <TreeCard 
                  tree={userTree} 
                  isOwner={true} 
                  onRequestHelp={onRequestHelp}
                  onCare={() => setActiveTab('my-tree')} // Redirect to detailed view
                />
              ) : (
                <div className="bg-emerald-50 border-2 border-dashed border-emerald-200 rounded-xl p-8 text-center">
                  <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                    <PlusCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-medium text-stone-900 mb-2">No Tree Adopted Yet</h3>
                  <Button onClick={onTagTree} variant="secondary">
                    Locate & Adopt Tree
                  </Button>
                </div>
              )}
            </section>

            <section>
               <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center">
                <AlertCircle className="w-5 h-5 mr-2 text-amber-600" />
                Community Requests
              </h2>
              <div className="space-y-4">
                {availableRequests.length === 0 ? (
                  <div className="text-sm text-stone-500 italic p-4 bg-white rounded-lg border border-stone-100">
                    No active help requests in nearby areas.
                  </div>
                ) : (
                  availableRequests.map(req => (
                    <div key={req.id} className="bg-white p-4 rounded-lg shadow-sm border border-stone-200">
                      <div className="flex justify-between items-start">
                         <div>
                           <p className="text-sm font-medium text-stone-900">Help {req.ownerName}'s Tree</p>
                           <p className="text-xs text-stone-500 mt-1">{req.location}</p>
                         </div>
                         <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                          Help Needed
                         </span>
                      </div>
                      <p className="text-sm text-stone-600 mt-3 mb-3">"{req.message}"</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => onFulfillRequest(req.id)}
                        className="w-full"
                      >
                        Volunteer to Help
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Climate Report */}
          <div className="lg:col-span-2">
             <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-serif font-bold text-stone-900 flex items-center">
                    <Newspaper className="w-6 h-6 mr-3 text-stone-700" />
                    Local Environmental Intelligence
                  </h2>
                  {report && (
                    <span className="text-xs text-stone-400">
                      Updated: {new Date(report.timestamp).toLocaleTimeString()}
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-stone-100 rounded w-3/4"></div>
                    <div className="h-4 bg-stone-100 rounded w-full"></div>
                    <div className="h-4 bg-stone-100 rounded w-5/6"></div>
                    <div className="h-32 bg-stone-100 rounded w-full mt-6"></div>
                  </div>
                ) : error ? (
                  <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    {error}
                  </div>
                ) : report ? (
                  <div className="space-y-6">
                     <div className="prose prose-stone max-w-none text-stone-700 space-y-4">
                        {report.text.split('\n').map((line, i) => {
                          const trimmed = line.trim();
                          if (trimmed.startsWith('##')) return <h3 key={i} className="text-lg font-bold text-emerald-800 mt-6 mb-2">{trimmed.replace(/#/g, '')}</h3>;
                          if (trimmed.startsWith('*') || trimmed.startsWith('-')) return <li key={i} className="ml-4 list-disc">{trimmed.replace(/[*|-]/, '')}</li>;
                          if (trimmed === '') return <br key={i} />;
                          return <p key={i} className="leading-relaxed">{line}</p>;
                        })}
                     </div>

                     {report.groundingLinks.length > 0 && (
                       <div className="mt-8 pt-6 border-t border-stone-100">
                          <h4 className="text-sm font-semibold text-stone-900 mb-3 flex items-center">
                            <Map className="w-4 h-4 mr-2" />
                            Sources & Locations
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {report.groundingLinks.map((link, idx) => (
                              <a 
                                key={idx}
                                href={link.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-xs hover:bg-emerald-50 hover:text-emerald-700 transition-colors border border-stone-200"
                              >
                                {link.title}
                              </a>
                            ))}
                          </div>
                       </div>
                     )}
                  </div>
                ) : null}
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                   <div className="flex items-center mb-2">
                      <Wind className="w-5 h-5 text-blue-600 mr-2" />
                      <h3 className="font-semibold text-blue-900">Air Quality Actions</h3>
                   </div>
                   <p className="text-sm text-blue-800">
                      If AQI is high in {user.location}, consider watering trees in the evening to wash off particulate matter from leaves, aiding their photosynthesis.
                   </p>
                </div>
                <div className="bg-orange-50 p-6 rounded-xl border border-orange-100">
                   <div className="flex items-center mb-2">
                      <ThermometerSun className="w-5 h-5 text-orange-600 mr-2" />
                      <h3 className="font-semibold text-orange-900">Heat Mitigation</h3>
                   </div>
                   <p className="text-sm text-orange-800">
                      Urban heat islands are rising in {user.location}. Your stewardship helps cool the immediate microclimate by up to 5°F.
                   </p>
                </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'my-tree' && (
        <div className="animate-in fade-in slide-in-from-bottom-2">
          {userTree ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                 <TreeCard 
                    tree={userTree} 
                    isOwner={true} 
                    onRequestHelp={onRequestHelp}
                  />
                  <div className="mt-6 bg-emerald-50 p-6 rounded-xl border border-emerald-100">
                    <h3 className="font-bold text-emerald-900 mb-2 flex items-center">
                      <Award className="w-5 h-5 mr-2" />
                      Impact Stats
                    </h3>
                    <ul className="space-y-2 text-sm text-emerald-800">
                      <li className="flex justify-between">
                        <span>Care Actions:</span>
                        <span className="font-bold">{careLogs.length}</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Est. CO2 Offset:</span>
                        <span className="font-bold">~{careLogs.length * 0.5} kg</span>
                      </li>
                    </ul>
                  </div>
              </div>
              <div className="lg:col-span-2">
                <CareTimeline 
                  tree={userTree} 
                  logs={careLogs.filter(l => l.treeId === userTree.id)} 
                  onAddLog={onAddCareLog}
                />
              </div>
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-stone-300">
              <Leaf className="w-16 h-16 text-stone-300 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-stone-800 mb-2">Start Your Journey</h2>
              <p className="text-stone-500 mb-6 max-w-md mx-auto">You haven't adopted a tree yet. Locate a tree in your neighborhood to start tracking its growth and your impact.</p>
              <Button onClick={onTagTree}>Adopt a Tree</Button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'forum' && (
        <div className="animate-in fade-in slide-in-from-bottom-2 max-w-4xl mx-auto">
          <Forum 
            user={user} 
            posts={forumPosts} 
            onAddPost={onAddForumPost}
            onReply={onForumReply}
          />
        </div>
      )}
    </div>
  );
};