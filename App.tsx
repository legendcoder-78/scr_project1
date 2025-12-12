import React, { useState, useEffect } from 'react';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { User, Tree, CareRequest, CareLogEntry, ForumPost } from './types';
import { Sprout, LogOut } from 'lucide-react';

// Mock Data / Storage Helper
const STORAGE_KEY = 'roots_app_data_v2'; // Bumped version

interface AppState {
  user: User | null;
  trees: Tree[];
  requests: CareRequest[];
  careLogs: CareLogEntry[];
  forumPosts: ForumPost[];
}

const getInitialState = (): AppState => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored);
    // Migration helper for old data if needed, ensure new fields exist
    if (parsed.user && !parsed.user.points) {
      parsed.user.points = 0;
      parsed.user.badges = [];
    }
    return parsed;
  }
  return { 
    user: null, 
    trees: [], 
    requests: [],
    careLogs: [],
    forumPosts: []
  };
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(getInitialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const handleLogin = (user: User) => {
    // Ensure new user has points initialized
    const userWithPoints = { ...user, points: 0, badges: ['Seedling'] };
    setState(prev => ({ ...prev, user: userWithPoints }));
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, user: null }));
  };

  const checkBadges = (currentPoints: number, currentBadges: string[]): string[] => {
    const newBadges = [...currentBadges];
    if (currentPoints >= 50 && !newBadges.includes('Sapling')) newBadges.push('Sapling');
    if (currentPoints >= 200 && !newBadges.includes('Guardian')) newBadges.push('Guardian');
    return newBadges;
  };

  const handleTagTree = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newTree: Tree = {
          id: crypto.randomUUID(),
          ownerId: state.user!.id,
          lat: latitude,
          lng: longitude,
          nickname: `${state.user!.name}'s Tree`,
          status: 'healthy',
          lastCareDate: new Date().toISOString(),
          // Placeholder image based on ID
          imageUrl: `https://picsum.photos/seed/${Date.now()}/400/300` 
        };

        setState(prev => ({
          ...prev,
          trees: [...prev.trees, newTree]
        }));
      },
      (error) => {
        alert("Unable to retrieve your location to tag a tree.");
        console.error(error);
      }
    );
  };

  const handleRequestHelp = () => {
    const userTree = state.trees.find(t => t.ownerId === state.user?.id);
    if (!userTree) return;

    const message = prompt("Why do you need help? (e.g., Going on vacation)");
    if (!message) return;

    const newRequest: CareRequest = {
      id: crypto.randomUUID(),
      treeId: userTree.id,
      ownerId: state.user!.id,
      ownerName: state.user!.name,
      location: state.user!.location,
      requestDate: new Date().toISOString(),
      status: 'open',
      message
    };

    // +5 Points for responsible communication
    const newPoints = (state.user?.points || 0) + 5;
    const newBadges = checkBadges(newPoints, state.user?.badges || []);

    setState(prev => ({
      ...prev,
      requests: [...prev.requests, newRequest],
      user: prev.user ? { ...prev.user, points: newPoints, badges: newBadges } : null
    }));
  };

  // Legacy handler kept for compatibility, now routed through logs usually
  const handleCareTree = () => {
    // Just refresh date
    if (!state.user) return;
    setState(prev => ({
      ...prev,
      trees: prev.trees.map(t => 
        t.ownerId === state.user!.id 
          ? { ...t, lastCareDate: new Date().toISOString(), status: 'healthy' }
          : t
      )
    }));
  };

  const handleAddCareLog = (action: CareLogEntry['action'], notes: string, hasPhoto: boolean) => {
     if (!state.user) return;
     const userTree = state.trees.find(t => t.ownerId === state.user?.id);
     if (!userTree) return;

     const newLog: CareLogEntry = {
       id: crypto.randomUUID(),
       treeId: userTree.id,
       action,
       date: new Date().toISOString(),
       notes,
       photoUrl: hasPhoto ? `https://picsum.photos/seed/${Date.now()}/200/200` : undefined
     };

     // Gamification: +10 points for care
     const newPoints = (state.user.points || 0) + 10;
     const newBadges = checkBadges(newPoints, state.user.badges);

     setState(prev => ({
       ...prev,
       careLogs: [...prev.careLogs, newLog],
       trees: prev.trees.map(t => 
         t.id === userTree.id ? { ...t, lastCareDate: new Date().toISOString(), status: 'healthy' } : t
       ),
       user: prev.user ? { ...prev.user, points: newPoints, badges: newBadges } : null
     }));
  };

  const handleAddForumPost = (title: string, content: string, category: ForumPost['category']) => {
    if (!state.user) return;
    
    const newPost: ForumPost = {
      id: crypto.randomUUID(),
      authorId: state.user.id,
      authorName: state.user.name,
      location: state.user.location,
      category,
      title,
      content,
      timestamp: new Date().toISOString(),
      replies: []
    };

    // Gamification: +5 points for community engagement
    const newPoints = (state.user.points || 0) + 5;
    let newBadges = checkBadges(newPoints, state.user.badges);
    
    // Check specific community badge
    const userPostCount = state.forumPosts.filter(p => p.authorId === state.user?.id).length + 1;
    if (userPostCount >= 5 && !newBadges.includes('Community Voice')) {
      newBadges.push('Community Voice');
    }

    setState(prev => ({
      ...prev,
      forumPosts: [...prev.forumPosts, newPost],
      user: prev.user ? { ...prev.user, points: newPoints, badges: newBadges } : null
    }));
  };

  const handleForumReply = (postId: string, content: string) => {
    if (!state.user) return;

    const newReply = {
      id: crypto.randomUUID(),
      authorId: state.user.id,
      authorName: state.user.name,
      content,
      timestamp: new Date().toISOString()
    };

    setState(prev => ({
      ...prev,
      forumPosts: prev.forumPosts.map(p => 
        p.id === postId ? { ...p, replies: [...p.replies, newReply] } : p
      ),
      // +2 points for replying
      user: prev.user ? { ...prev.user, points: prev.user.points + 2 } : null
    }));
  };

  const handleFulfillRequest = (reqId: string) => {
    alert("Thank you for volunteering! +15 Points awarded.");
    
    // +15 points for helping others
    const newPoints = (state.user?.points || 0) + 15;
    const newBadges = checkBadges(newPoints, state.user?.badges || []);

    setState(prev => ({
      ...prev,
      requests: prev.requests.filter(r => r.id !== reqId),
      user: prev.user ? { ...prev.user, points: newPoints, badges: newBadges } : null
    }));
  };

  if (!state.user) {
    return <Onboarding onComplete={handleLogin} />;
  }

  const userTree = state.trees.find(t => t.ownerId === state.user?.id);
  const otherRequests = state.requests.filter(r => r.ownerId !== state.user?.id);

  return (
    <div className="min-h-screen bg-[#fafaf9]">
      {/* Navigation Bar */}
      <nav className="bg-emerald-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Sprout className="h-8 w-8 text-emerald-300" />
              <span className="ml-2 text-xl font-serif font-bold tracking-tight">Roots of Responsibility</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center bg-emerald-800 rounded-full px-3 py-1 text-xs">
                <span className="font-bold text-emerald-100 mr-2">{state.user.points} pts</span>
                <span className="w-px h-3 bg-emerald-600 mx-1"></span>
                <span className="text-emerald-200">{state.user.location}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 rounded-full hover:bg-emerald-800 transition-colors text-emerald-200 hover:text-white"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Dashboard 
          user={state.user}
          userTree={userTree}
          careLogs={state.careLogs}
          forumPosts={state.forumPosts}
          availableRequests={otherRequests}
          onTagTree={handleTagTree}
          onRequestHelp={handleRequestHelp}
          onCareTree={handleCareTree}
          onAddCareLog={handleAddCareLog}
          onAddForumPost={handleAddForumPost}
          onForumReply={handleForumReply}
          onFulfillRequest={handleFulfillRequest}
        />
      </main>
      
      {/* Footer */}
      <footer className="bg-stone-100 border-t border-stone-200 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-stone-500 text-sm">
          <p>© {new Date().getFullYear()} Roots of Responsibility.</p>
          <p className="mt-2">Climate data provided by Gemini. Maps data © Google.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;