/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, 
  Target, 
  Layout, 
  Goal, 
  Wallet, 
  Users, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw,
  BarChart3,
  Calculator,
  MessageSquare,
  Sparkles,
  Search,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Globe
} from 'lucide-react';
import { 
  BusinessType, 
  AdPlatform, 
  CampaignObjective, 
  Currency, 
  CampaignData, 
  MetricResults, 
  GogiRecommendation 
} from './types';
import { calculateMetrics } from './lib/metrics';
import { getGogiRecommendations, performKeywordResearch, analyzeUrlPerformance } from './lib/gemini';

import { QuickCalculator } from './components/QuickCalculator';

export default function App() {
  const [activeTab, setActiveTab] = useState<'planner' | 'keyword' | 'analyzer'>('planner');
  const [step, setStep] = useState(1);
  const [isQuickMode, setIsQuickMode] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Planner State
  const [data, setData] = useState<Partial<CampaignData>>({
    currency: 'PKR',
    budgetType: 'Monthly',
    targetCountry: '',
    targetAge: '18-65',
    targetGender: 'All',
  });
  const [results, setResults] = useState<MetricResults | null>(null);
  const [recommendations, setRecommendations] = useState<GogiRecommendation | null>(null);

  const reset = () => {
    setStep(1);
    setData({
      currency: 'PKR',
      budgetType: 'Monthly',
      targetCountry: '',
      targetAge: '18-65',
      targetGender: 'All',
    });
    setResults(null);
    setRecommendations(null);
  };

  // Keyword Research State
  const [keywordTopic, setKeywordTopic] = useState('');
  const [keywordLocation, setKeywordLocation] = useState('');
  const [keywordData, setKeywordData] = useState<any>(null);

  // Analyzer State
  const [adUrl, setAdUrl] = useState('');
  const [analyzerData, setAnalyzerData] = useState<any>(null);

  const handleKeywordResearch = async () => {
    if (!keywordTopic) return;
    setLoading(true);
    const res = await performKeywordResearch(keywordTopic, keywordLocation || 'Global');
    setKeywordData(res);
    setLoading(false);
  };

  const handleAdAnalysis = async () => {
    if (!adUrl) return;
    setLoading(true);
    const res = await analyzeUrlPerformance(adUrl);
    setAnalyzerData(res);
    setLoading(false);
  };

  const steps = [
    { title: 'Business Type', icon: <Briefcase className="w-4 h-4" /> },
    { title: 'Product Name', icon: <Layout className="w-4 h-4" /> },
    { title: 'Platform', icon: <Target className="w-4 h-4" /> },
    { title: 'Objective', icon: <Goal className="w-4 h-4" /> },
    { title: 'Budget Setup', icon: <Wallet className="w-4 h-4" /> },
    { title: 'Target Audience', icon: <Users className="w-4 h-4" /> },
  ];

  const businessTypes: BusinessType[] = [
    'E-commerce / Online Store',
    'Local Business',
    'Service Provider',
    'Real Estate',
    'Education / Coaching',
    'Other'
  ];

  const platforms: AdPlatform[] = [
    'Google Ads',
    'Meta Ads',
    'TikTok Ads',
    'Both Google + Meta',
    'All Platforms'
  ];

  const objectives: CampaignObjective[] = [
    'Website Traffic',
    'Lead Generation',
    'Sales / Conversions',
    'Brand Awareness',
    'App Downloads'
  ];

  const currencies: Currency[] = ['PKR', 'USD', 'AED', 'GBP', 'EUR'];

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleFinish = async () => {
    setLoading(true);
    const res = calculateMetrics(data as CampaignData);
    setResults(res);
    const recs = await getGogiRecommendations(data as CampaignData, res);
    setRecommendations(recs);
    setStep(7);
    setLoading(false);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-app-text">Business Type</h2>
              <p className="text-app-text-muted">Select your business category to get started.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {businessTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setData({ ...data, businessType: type });
                    nextStep();
                  }}
                  className={`p-4 text-left border rounded-xl transition-all hover:border-primary hover:bg-primary-light ${
                    data.businessType === type ? 'border-primary bg-primary-light text-primary font-bold shadow-sm' : 'border-app-border bg-white text-app-text'
                  }`}
                >
                  <span className="font-semibold">{type}</span>
                </button>
              ))}
            </div>
            {data.businessType === 'Other' && (
              <input
                type="text"
                placeholder="Specify your business type..."
                className="w-full p-3 border border-app-border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white font-medium"
                onChange={(e) => setData({ ...data, businessTypeOther: e.target.value })}
              />
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-app-text">Product / Service Name</h2>
              <p className="text-app-text-muted">What is the name of the product you want to advertise?</p>
            </div>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Premium Leather Shoes"
              className="w-full p-4 text-lg font-bold border border-app-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white tracking-tight"
              value={data.productName || ''}
              onChange={(e) => setData({ ...data, productName: e.target.value })}
            />
            <button
              disabled={!data.productName}
              onClick={nextStep}
              className="w-full flex items-center justify-center p-4 bg-primary text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
            >
              Continue <ChevronRight className="ml-2 w-5 h-5" />
            </button>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-app-text">Ad Platform</h2>
              <p className="text-app-text-muted">Where do you want to show your ads?</p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {platforms.map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setData({ ...data, platform: p });
                    nextStep();
                  }}
                  className={`p-4 text-left border rounded-xl transition-all hover:border-primary hover:bg-primary-light ${
                    data.platform === p ? 'border-primary bg-primary-light text-primary font-bold shadow-sm' : 'border-app-border bg-white text-app-text'
                  }`}
                >
                  <span className="font-semibold">{p}</span>
                </button>
              ))}
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-app-text">Campaign Objective</h2>
              <p className="text-app-text-muted">What result do you want to achieve?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {objectives.map((o) => (
                <button
                  key={o}
                  onClick={() => {
                    setData({ ...data, objective: o });
                    nextStep();
                  }}
                  className={`p-4 text-left border rounded-xl transition-all hover:border-primary hover:bg-primary-light ${
                    data.objective === o ? 'border-primary bg-primary-light text-primary font-bold shadow-sm' : 'border-app-border bg-white text-app-text'
                  }`}
                >
                  <span className="font-semibold">{o}</span>
                </button>
              ))}
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-app-text">Budget Setup</h2>
              <p className="text-app-text-muted">How much are you planning to spend?</p>
            </div>
            <div className="space-y-4">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                  onClick={() => setData({ ...data, budgetType: 'Daily' })}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${
                    data.budgetType === 'Daily' ? 'bg-white shadow-sm text-primary' : 'text-app-text-muted'
                  }`}
                >
                  Daily
                </button>
                <button
                  onClick={() => setData({ ...data, budgetType: 'Monthly' })}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${
                    data.budgetType === 'Monthly' ? 'bg-white shadow-sm text-primary' : 'text-app-text-muted'
                  }`}
                >
                  Monthly
                </button>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <input
                    type="number"
                    placeholder="Enter amount"
                    className="w-full p-4 border border-app-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white font-bold"
                    value={data.budget || ''}
                    onChange={(e) => setData({ ...data, budget: Number(e.target.value) })}
                  />
                </div>
                <select
                  className="p-4 border border-app-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white font-bold"
                  value={data.currency}
                  onChange={(e) => setData({ ...data, currency: e.target.value as Currency })}
                >
                  {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <button
              disabled={!data.budget}
              onClick={nextStep}
              className="w-full flex items-center justify-center p-4 bg-primary text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
            >
              Next Step <ChevronRight className="ml-2 w-5 h-5" />
            </button>
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-app-text">Target Audience</h2>
              <p className="text-app-text-muted">Help Gorun understand who your target audience is.</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-app-text-muted mb-1">Target Country/City</label>
                <input
                  type="text"
                  placeholder="e.g. Karachi, Dubai, USA"
                  className="w-full p-3 border border-app-border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white font-medium"
                  value={data.targetCountry || ''}
                  onChange={(e) => setData({ ...data, targetCountry: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-app-text-muted mb-1">Age Range</label>
                <input
                  type="text"
                  placeholder="e.g. 18-35"
                  className="w-full p-3 border border-app-border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white font-medium"
                  value={data.targetAge || ''}
                  onChange={(e) => setData({ ...data, targetAge: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-app-text-muted mb-1">Gender</label>
                <div className="flex gap-2">
                  {['Male', 'Female', 'All'].map(g => (
                    <button
                      key={g}
                      onClick={() => setData({ ...data, targetGender: g })}
                      className={`flex-1 py-3 px-4 rounded-lg border text-sm font-bold transition-all shadow-sm ${
                        data.targetGender === g ? 'border-primary bg-primary-light text-primary' : 'border-app-border text-app-text-muted hover:border-gray-300 bg-white'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={handleFinish}
              disabled={loading}
              className="w-full flex items-center justify-center p-4 bg-primary text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating Expert Plan...
                </span>
              ) : (
                <>Generate Expert Plan <ChevronRight className="ml-2 w-5 h-5" /></>
              )}
            </button>
          </div>
        );
      case 7:
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white rounded-2xl border border-app-border shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-app-border flex justify-between items-center bg-white">
                <h2 className="text-lg font-bold flex items-center gap-2 text-app-text">
                  📊 CAMPAIGN SUMMARY
                </h2>
                <div className="flex gap-2">
                  <span className="px-2 py-1 rounded bg-blue-100 text-primary text-[10px] font-bold uppercase tracking-wider">Campaign Ready</span>
                  <span className="px-2 py-1 rounded bg-green-100 text-success text-[10px] font-bold uppercase tracking-wider">Metrics Verified</span>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                  {[
                    { label: 'Business', value: data.businessType },
                    { label: 'Product', value: data.productName },
                    { label: 'Platform', value: data.platform },
                    { label: 'Objective', value: data.objective },
                    { label: 'Monthly Budget', value: `${data.budget} ${data.currency}` },
                    { label: 'Targeting', value: data.targetCountry || 'Global' },
                  ].map((item, i) => (
                    <div key={i} className="flex justify-between border-b border-gray-50 pb-2">
                      <span className="text-sm font-bold text-app-text-muted">{item.label}:</span>
                      <span className="text-sm font-semibold text-app-text">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {results && (
              <div className="bg-white rounded-2xl border border-app-border shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-app-border bg-white">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-app-text">
                    💰 ROI & METRICS (ESTIMATED)
                  </h2>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-primary-light p-4 rounded-xl border border-blue-100 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-primary mb-1">Est. ROAS</p>
                      <p className="text-2xl font-extrabold text-app-text">{results.roas?.toFixed(1)}x</p>
                    </div>
                    <div className="bg-primary-light p-4 rounded-xl border border-blue-100 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-primary mb-1">Est. ROI</p>
                      <p className="text-2xl font-extrabold text-app-text">{results.roi.toFixed(0)}%</p>
                    </div>
                    <div className="bg-primary-light p-4 rounded-xl border border-blue-100 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-primary mb-1">Est. CPC</p>
                      <p className="text-2xl font-extrabold text-app-text">{results.cpc.avg.toFixed(2)}</p>
                    </div>
                    <div className="bg-primary-light p-4 rounded-xl border border-blue-100 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-primary mb-1">Est. {data.objective === 'Lead Generation' ? 'Leads' : 'Sales'}</p>
                      <p className="text-2xl font-extrabold text-app-text">{results.conversions.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-app-border">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-app-border">
                          <th className="p-4 font-bold text-app-text-muted uppercase text-[10px]">Metric</th>
                          <th className="p-4 font-bold text-app-text-muted uppercase text-[10px]">Monthly Target</th>
                          <th className="p-4 font-bold text-app-text-muted uppercase text-[10px] text-right">Benchmark</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-app-border">
                        <tr>
                          <td className="p-4 text-app-text font-bold">Estimated Monthly Clicks</td>
                          <td className="p-4 text-app-text font-medium">{results.clicks.toLocaleString()} clicks</td>
                          <td className="p-4 text-app-text text-right font-medium">Budget Logic</td>
                        </tr>
                        <tr>
                          <td className="p-4 text-app-text font-bold">Estimated Reach</td>
                          <td className="p-4 text-app-text font-medium">~{(results.impressions * 0.7).toLocaleString()} users</td>
                          <td className="p-4 text-app-text text-right font-medium">{results.cpm ? `${results.cpm.avg.toFixed(2)} CPM` : 'Standard Performance'}</td>
                        </tr>
                        <tr>
                          <td className="p-4 text-app-text font-bold">Click-Through Rate (CTR)</td>
                          <td className="p-4 text-app-text font-medium">{results.ctr.avg.toFixed(1)}%</td>
                          <td className="p-4 text-primary font-bold text-right text-[10px] uppercase">Industry Avg</td>
                        </tr>
                        <tr>
                          <td className="p-4 text-app-text font-bold">Cost Per Result (CPA)</td>
                          <td className="p-4 text-app-text font-medium">{results.cpl.toFixed(2)} {data.currency}</td>
                          <td className="p-4 text-success font-bold text-right text-[10px] uppercase">Within Range</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {recommendations && (
              <div className="bg-amber-50 rounded-2xl border-l-4 border-l-amber-500 shadow-sm overflow-hidden border-t border-r border-b border-amber-200">
                <div className="p-6">
                  <h2 className="text-lg font-bold flex items-center gap-2 text-amber-900 mb-4">
                    🎯 GORUN'S EXPERT STRATEGY
                  </h2>
                  <div className="space-y-3 text-amber-900/80 text-sm leading-relaxed font-medium">
                    <p>• <strong>Best Format:</strong> {recommendations.bestAdFormat}</p>
                    <p>• <strong>Best Time:</strong> {recommendations.bestTime}</p>
                    <div className="flex flex-wrap gap-2 py-1">
                      {recommendations.targetingTips.map((tip, i) => (
                        <span key={i} className="px-2 py-1 bg-amber-100 rounded text-xs font-bold ring-1 ring-amber-200">#{tip}</span>
                      ))}
                    </div>
                    <p>• <strong>Optimization:</strong> {recommendations.budgetTips}</p>
                    <p>• <strong>Expected Result:</strong> {recommendations.expectedResults30Days}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col items-center gap-4 py-8">
              <p className="text-app-text font-bold text-center">
                Koi aur plan chahiye? Gorun hamesha haazir hai! 🚀
              </p>
              <button 
                onClick={reset}
                className="flex items-center gap-2 py-3 px-8 rounded-full bg-white border border-app-border text-app-text font-bold hover:bg-gray-50 hover:border-primary transition-all shadow-sm active:scale-95"
              >
                <RotateCcw className="w-4 h-4" /> Reset Planner
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderKeywordTool = () => (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight text-app-text">Keyword Research Tool</h2>
        <p className="text-app-text-muted font-medium">Get accurate keyword statistics and search volumes from Gorun.</p>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-app-border shadow-xl shadow-slate-200/50 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-app-text-muted mb-1 flex items-center gap-2">
              <Search className="w-4 h-4" /> Keyword / Topic
            </label>
            <input 
              type="text" 
              placeholder="e.g. Leather shoes in Pakistan"
              className="w-full p-3 border border-app-border rounded-xl outline-none focus:ring-2 focus:ring-primary bg-slate-50 font-bold"
              value={keywordTopic}
              onChange={(e) => setKeywordTopic(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-app-text-muted mb-1 flex items-center gap-2">
              <Globe className="w-4 h-4" /> Location
            </label>
            <input 
              type="text" 
              placeholder="e.g. Pakistan"
              className="w-full p-3 border border-app-border rounded-xl outline-none focus:ring-2 focus:ring-primary bg-slate-50 font-bold"
              value={keywordLocation}
              onChange={(e) => setKeywordLocation(e.target.value)}
            />
          </div>
        </div>
        <button 
          onClick={handleKeywordResearch}
          disabled={loading || !keywordTopic}
          className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md active:scale-95"
        >
          {loading ? 'Searching...' : 'Analyze Keywords'} <TrendingUp className="w-5 h-5" />
        </button>
      </div>

      {keywordData && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-white border border-app-border rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-app-border">
              <h3 className="font-extrabold text-app-text flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" /> RESULTS FOR: {keywordTopic}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-app-border">
                    <th className="p-4 font-bold text-app-text-muted uppercase text-[10px]">Keyword</th>
                    <th className="p-4 font-bold text-app-text-muted uppercase text-[10px]">Vol.</th>
                    <th className="p-4 font-bold text-app-text-muted uppercase text-[10px]">Comp.</th>
                    <th className="p-4 font-bold text-app-text-muted uppercase text-[10px] text-right">Est. CPC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-app-border">
                  {keywordData.keywords.map((k: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-app-text">{k.keyword}</td>
                      <td className="p-4 font-medium text-app-text-muted">{k.volume}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          k.competition === 'Low' ? 'bg-green-100 text-success' : 
                          k.competition === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {k.competition}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-app-text text-right">{k.cpc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-blue-900 text-sm font-medium leading-relaxed shadow-sm">
            <strong>💡 Gorun's Tip:</strong> {keywordData.advice}
          </div>
        </div>
      )}
    </div>
  );

  const renderAnalyzer = () => (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight text-app-text">Ad Performance Analyzer</h2>
        <p className="text-app-text-muted font-medium">Submit your ad link or landing page to get expert performance audit from Gorun.</p>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-app-border shadow-xl shadow-slate-200/50 space-y-4">
        <div>
          <label className="block text-sm font-bold text-app-text-muted mb-1 flex items-center gap-2">
            <LinkIcon className="w-4 h-4" /> Ad / Landing Page URL
          </label>
          <input 
            type="url" 
            placeholder="https://example.com/your-ad-link"
            className="w-full p-4 border border-app-border rounded-xl outline-none focus:ring-2 focus:ring-primary bg-slate-50 font-bold"
            value={adUrl}
            onChange={(e) => setAdUrl(e.target.value)}
          />
        </div>
        <button 
          onClick={handleAdAnalysis}
          disabled={loading || !adUrl}
          className="w-full py-4 bg-primary text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md active:scale-95"
        >
          {loading ? 'Analyzing...' : 'Analyze Performance'} <Sparkles className="w-5 h-5" />
        </button>
      </div>

      {analyzerData && (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-6 animate-in fade-in duration-500">
           <div className="bg-white p-6 rounded-2xl border border-app-border shadow-sm flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-24 h-24 rounded-full border-[6px] border-slate-100 flex items-center justify-center relative">
                <svg className="w-full h-full -rotate-90">
                  <circle 
                    cx="48" cy="48" r="42" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="6" 
                    className="text-slate-100"
                  />
                  <circle 
                    cx="48" cy="48" r="42" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="6" 
                    strokeDasharray={`${(analyzerData.score / 10) * 263} 263`} 
                    className="text-primary"
                  />
                </svg>
                <span className="absolute text-2xl font-black text-app-text">{analyzerData.score}/10</span>
              </div>
              <div>
                <h3 className="font-extrabold text-app-text text-xl">{analyzerData.performance}</h3>
                <p className="text-app-text-muted text-xs font-bold uppercase tracking-wider">Overall Performance</p>
              </div>
           </div>

           <div className="space-y-4">
             <div className="bg-white p-6 rounded-2xl border border-app-border shadow-sm space-y-4">
               <h3 className="font-extrabold text-app-text border-b border-slate-50 pb-2 flex items-center gap-2">
                 <AlertCircle className="w-5 h-5 text-primary" /> AUDIT SUMMARY
               </h3>
               <p className="text-app-text-muted font-medium text-sm leading-relaxed">{analyzerData.summary}</p>
               
               <div className="space-y-2">
                  <h4 className="text-xs font-black text-primary uppercase tracking-widest">Key Improvements:</h4>
                  <ul className="space-y-2">
                    {analyzerData.improvements.map((imp: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-app-text font-bold">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" /> {imp}
                      </li>
                    ))}
                  </ul>
               </div>
             </div>
           </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-app-bg font-sans text-app-text selection:bg-primary-light flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-app-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 h-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-extrabold text-lg shadow-sm shadow-primary/20">
              G
            </div>
            <h1 className="font-extrabold text-xl tracking-tight text-primary uppercase">Gorun AI</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsQuickMode(!isQuickMode)}
              className="p-1 px-3 bg-primary text-white text-[10px] font-black rounded-full hover:opacity-90 transition-all flex items-center gap-1 shadow-sm"
            >
              <Calculator className="w-3 h-3" /> QUICK CALC
            </button>
          </div>
        </div>
      </header>

      {/* Main Content with Sidebar */}
      <main className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[240px_1fr] flex-1">
        {/* Sidebar Navigation */}
        <aside className="bg-white border-r border-app-border p-4 hidden lg:flex flex-col gap-1 min-h-[calc(100vh-48px)]">
          <button 
            onClick={() => setActiveTab('planner')}
            className={`flex items-center gap-3 p-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'planner' ? 'bg-primary text-white shadow-md' : 'text-app-text-muted hover:bg-slate-50'
            }`}
          >
            <Layout className="w-4 h-4" /> Campaign Planner
          </button>
          <button 
            onClick={() => setActiveTab('keyword')}
            className={`flex items-center gap-3 p-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'keyword' ? 'bg-primary text-white shadow-md' : 'text-app-text-muted hover:bg-slate-50'
            }`}
          >
            <Search className="w-4 h-4" /> Keyword Research
          </button>
          <button 
            onClick={() => setActiveTab('analyzer')}
            className={`flex items-center gap-3 p-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'analyzer' ? 'bg-primary text-white shadow-md' : 'text-app-text-muted hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Ad Link Analyzer
          </button>

          {activeTab === 'planner' && (
            <div className="mt-8 space-y-2">
              <p className="px-3 text-[10px] font-black uppercase text-slate-300 tracking-widest">Progress</p>
              {steps.map((s, i) => {
                const stepIndex = i + 1;
                const isCompleted = step > stepIndex || step === 7;
                const isActive = step === stepIndex;
                
                return (
                  <div 
                    key={i} 
                    className={`flex items-center gap-3 p-2 px-3 rounded-lg text-[11px] font-bold transition-all ${
                      isActive ? 'text-primary' : 
                      isCompleted ? 'text-green-600' : 'text-slate-200'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-[8px] ${
                      isCompleted ? 'bg-green-600 text-white border-green-600' : 
                      isActive ? 'border-primary bg-primary-light' : 'border-slate-200'
                    }`}>
                      {isCompleted ? '✓' : stepIndex}
                    </div>
                    {s.title}
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Content Area */}
        <div className="p-6 md:p-8 lg:p-12 overflow-y-auto max-h-[calc(100vh-48px)] scrollbar-hide">
          {activeTab === 'planner' && (
            <>
              {step < 7 && (
                <div className="mb-10 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full text-[10px] font-black tracking-widest uppercase mb-4">
                    <Sparkles className="w-3 h-3" /> Powered by Gorun AI
                  </div>
                  <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-app-text">
                    Salam! I'm Gorun.
                  </h1>
                  <p className="text-app-text-muted text-lg font-medium max-w-xl">I'm your expert advertising strategist. Let's build a profitable campaign today.</p>
                </div>
              )}

              {/* Wizard Content */}
              {step < 7 ? (
                <div className="bg-white rounded-[2rem] border border-app-border shadow-2xl shadow-slate-200/50 p-8 md:p-12 relative overflow-hidden max-w-3xl">
                  {/* Progress Line */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-slate-50">
                    <motion.div 
                      className="h-full bg-primary"
                      initial={{ width: '0%' }}
                      animate={{ width: `${(step / 6) * 100}%` }}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      {renderStep()}
                    </motion.div>
                  </AnimatePresence>

                  {/* Back Link */}
                  {step > 1 && (
                    <div className="mt-10 pt-8 border-t border-slate-50">
                      <button
                        onClick={prevStep}
                        className="flex items-center text-app-text-muted hover:text-primary transition-colors font-black text-xs uppercase tracking-wider"
                      >
                        <ChevronLeft className="mr-1 w-4 h-4" /> Go Back
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="max-w-4xl mx-auto">{renderStep()}</div>
              )}
            </>
          )}

          {activeTab === 'keyword' && renderKeywordTool()}
          {activeTab === 'analyzer' && renderAnalyzer()}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-app-border py-4 px-8 flex flex-col md:flex-row items-center justify-between text-[10px] font-black text-app-text-muted uppercase tracking-widest">
         <p>© 2026 Gorun - Expert Advertising Intelligence</p>
         <div className="flex gap-4">
           <span>Terms of Strategy</span>
           <span>Privacy Protocols</span>
         </div>
      </footer>

      <AnimatePresence>
        {isQuickMode && <QuickCalculator onClose={() => setIsQuickMode(false)} />}
      </AnimatePresence>
    </div>
  );
}
