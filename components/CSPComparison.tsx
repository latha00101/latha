import React from 'react';
import { CSPMetric } from '../types';
import { Check, X, Award, DollarSign, Activity, Shield } from 'lucide-react';

interface CSPComparisonProps {
  data: CSPMetric[];
}

const CSPComparison: React.FC<CSPComparisonProps> = ({ data }) => {
  // Find the cheapest provider for highlighting
  const cheapest = data.reduce((prev, curr) => (prev.estimatedCost < curr.estimatedCost ? prev : curr));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {data.map((provider) => {
        const isCheapest = provider.provider === cheapest.provider;
        const colorClass = 
          provider.provider === 'AWS' ? 'border-orange-200 bg-orange-50/30' : 
          provider.provider === 'Azure' ? 'border-blue-200 bg-blue-50/30' : 
          'border-red-200 bg-red-50/30';
        
        const headerColor = 
          provider.provider === 'AWS' ? 'text-orange-700' : 
          provider.provider === 'Azure' ? 'text-blue-700' : 
          'text-red-700';

        return (
          <div key={provider.provider} className={`relative rounded-2xl border ${colorClass} p-6 shadow-sm transition-all hover:shadow-md`}>
            {isCheapest && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Award size={12} /> Best Value
              </div>
            )}
            
            <div className="text-center mb-6">
              <h3 className={`text-xl font-bold ${headerColor} mb-2`}>{provider.provider}</h3>
              <div className="text-3xl font-bold text-slate-800 flex items-center justify-center">
                <span className="text-lg text-slate-400 font-normal mr-1">$</span>
                {provider.estimatedCost.toLocaleString()}
                <span className="text-sm text-slate-400 font-normal ml-1">/mo</span>
              </div>
            </div>

            <div className="space-y-4 mb-6">
               {/* Scores */}
               <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-white p-2 rounded-lg border border-slate-100 flex flex-col items-center">
                    <span className="text-slate-400 text-xs mb-1 flex items-center gap-1"><Activity size={10}/> Perf</span>
                    <span className="font-bold text-slate-700">{provider.performanceScore}/10</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-100 flex flex-col items-center">
                    <span className="text-slate-400 text-xs mb-1 flex items-center gap-1"><Shield size={10}/> Rel</span>
                    <span className="font-bold text-slate-700">{provider.reliabilityScore}/10</span>
                  </div>
               </div>

               {/* Services */}
               <div>
                 <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Recommended Stack</p>
                 <div className="flex flex-wrap gap-1.5">
                   {provider.recommendedServices.slice(0, 4).map((svc, i) => (
                     <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-600 font-medium">
                       {svc}
                     </span>
                   ))}
                   {provider.recommendedServices.length > 4 && (
                     <span className="px-2 py-1 bg-slate-100 rounded text-xs text-slate-500">+ more</span>
                   )}
                 </div>
               </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200/50">
              <div className="space-y-2">
                {provider.pros.slice(0, 2).map((pro, i) => (
                   <div key={i} className="flex items-start gap-2 text-sm text-slate-600">
                     <Check size={14} className="text-green-500 mt-0.5 shrink-0" />
                     <span>{pro}</span>
                   </div>
                ))}
              </div>
              <div className="space-y-2">
                {provider.cons.slice(0, 2).map((con, i) => (
                   <div key={i} className="flex items-start gap-2 text-sm text-slate-500">
                     <X size={14} className="text-red-400 mt-0.5 shrink-0" />
                     <span>{con}</span>
                   </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CSPComparison;