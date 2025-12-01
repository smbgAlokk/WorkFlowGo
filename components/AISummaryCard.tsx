import React, { useState } from 'react';
import { Bot, RefreshCw, Sparkles, AlertCircle } from 'lucide-react';
import { Request, UserService } from '../services/mockDatabase';

interface AISummaryCardProps {
  request: Request;
  onRefresh: () => Promise<void>;
}

const AISummaryCard: React.FC<AISummaryCardProps> = ({ request, onRefresh }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleRefresh = async () => {
    setIsGenerating(true);
    try {
      await UserService.generateRequestSummary(request.id);
      await onRefresh();
    } catch (error) {
      console.error("Failed to generate summary", error);
      alert("Failed to generate AI Summary.");
    } finally {
      setIsGenerating(false);
    }
  };

  // If no summary exists yet, and we are not generating, show a prompt or auto-generate
  // However, according to requirements, we should auto-generate on page load (handled by parent or here)
  // Let's just show what we have.

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-6">
      <div className="bg-gradient-to-r from-red-50 to-white px-4 py-3 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-brand-red font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          AI Summary
        </h3>
        <button 
          onClick={handleRefresh} 
          disabled={isGenerating}
          className="text-xs flex items-center text-gray-500 hover:text-brand-red transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isGenerating ? 'animate-spin' : ''}`} />
          {isGenerating ? 'Generating...' : 'Refresh Summary'}
        </button>
      </div>
      
      <div className="p-5">
        {request.aiSummary ? (
          <div className="space-y-4">
            <p className="text-gray-800 text-sm leading-relaxed">
              {request.aiSummary}
            </p>
            
            {request.aiHighlights && request.aiHighlights.length > 0 && (
              <div className="bg-gray-50 rounded-md p-3">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Key Highlights</h4>
                <ul className="space-y-1">
                  {request.aiHighlights.map((highlight, idx) => (
                    <li key={idx} className="text-xs text-gray-700 flex items-start">
                      <span className="text-brand-red mr-2">•</span>
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500 text-sm flex flex-col items-center">
             <Bot className="w-8 h-8 mb-2 text-gray-300" />
             <p className="mb-3">No AI summary generated yet.</p>
             <button 
                onClick={handleRefresh}
                disabled={isGenerating}
                className="px-4 py-2 bg-brand-red text-white text-xs rounded hover:bg-red-700 disabled:opacity-50"
             >
                 Generate Now
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AISummaryCard;