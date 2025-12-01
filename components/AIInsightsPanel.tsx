
import React, { useEffect, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { UserService } from '../services/mockDatabase';
import { useAuth } from '../context/AuthContext';

const AIInsightsPanel: React.FC = () => {
  const { user } = useAuth();
  const [insights, setInsights] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInsights = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await UserService.generateDashboardInsights(user.companyId);
      setInsights(data);
    } catch (error) {
      console.error("Failed to load insights", error);
      setInsights(["Unable to generate insights at this time."]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [user]);

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden border-t-4 border-brand-red">
      <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-red-50 to-white">
        <h3 className="text-lg font-bold text-brand-black flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-red" />
          AI Insights
        </h3>
        <button 
          onClick={fetchInsights} 
          disabled={isLoading}
          className="text-xs text-gray-500 hover:text-brand-red flex items-center gap-1 transition-colors"
        >
          <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-gray-100 rounded w-3/4"></div>
            <div className="h-4 bg-gray-100 rounded w-1/2"></div>
            <div className="h-4 bg-gray-100 rounded w-2/3"></div>
          </div>
        ) : (
          <ul className="space-y-3">
            {insights.map((insight, idx) => (
              <li key={idx} className="flex items-start text-sm text-gray-700">
                <span className="text-brand-red mr-3 mt-1.5">•</span>
                <span className="leading-relaxed">{insight}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
