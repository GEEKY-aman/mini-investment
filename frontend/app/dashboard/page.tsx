"use client"

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Navigation } from "@/components/navigation"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import api from '../../lib/api'; // Adjust path as needed
import { useToast } from '../../hooks/use-toast';
// Mock data
const portfolioData = [
  { name: "Tech Stocks", value: 45, color: "#84cc16" },
  { name: "Crypto", value: 25, color: "#ec4899" },
  { name: "Bonds", value: 20, color: "#3b82f6" },
  { name: "Real Estate", value: 10, color: "#8b5cf6" },
]

const performanceData = [
  { month: "Jan", value: 2400 },
  { month: "Feb", value: 2800 },
  { month: "Mar", value: 3200 },
  { month: "Apr", value: 2900 },
  { month: "May", value: 3800 },
  { month: "Jun", value: 4200 },
]

export default function DashboardPage() {
  const [firstName, setFirstName] = useState('Guest');
  const [portfolioSummary, setPortfolioSummary] = useState({ totalValue: '0.00', change: '0.0%', changeType: 'neutral', activeInvestments: 0, newThisWeek: 0 });
  const [portfolioDistribution, setPortfolioDistribution] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [aiInsights, setAiInsights] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      // Fetch user data
      const userRes = await api.get('/auth/me');
      setFirstName(userRes.data.first_name);

      // Fetch portfolio summary
      const summaryRes = await api.get('/investments/portfolio/summary');
      setPortfolioSummary(summaryRes.data);

      // Fetch portfolio distribution
      const distributionRes = await api.get('/investments/portfolio/distribution');
      setPortfolioDistribution(distributionRes.data.map((item: any) => ({ ...item, color: getRandomColor() }))); // Assign random colors for now

      // Fetch performance data
      const performanceRes = await api.get('/investments/portfolio/performance');
      setPerformanceData(performanceRes.data);

      // Fetch AI insights
      const insightsRes = await api.get('/investments/portfolio/insights');
      setAiInsights(insightsRes.data.insights);

    } catch (err: any) {
      console.error('Failed to fetch dashboard data:', err);
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to load dashboard data.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    };

    window.addEventListener('focus', fetchData);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', fetchData);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const getRandomColor = () => {
    const colors = ["#84cc16", "#ec4899", "#3b82f6", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-lg text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Main Content */}
      <div className="md:pl-64">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold text-balance">Welcome back, {firstName}! 👋</h1>
            <p className="text-muted-foreground">Here's what's happening with your investments today.</p>
          </div>

          {/* Snapshot Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-card border-white/20 hover:scale-105 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
                <div className="h-8 w-8 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">$</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gradient">${portfolioSummary.totalValue}</div>
                <p className="text-xs text-muted-foreground">
                  <span className={portfolioSummary.changeType === 'positive' ? 'text-green-500' : portfolioSummary.changeType === 'negative' ? 'text-red-500' : 'text-gray-500'}>{portfolioSummary.change}</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/20 hover:scale-105 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Investments</CardTitle>
                <div className="h-8 w-8 bg-gradient-to-br from-pink-400 to-pink-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">#</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{portfolioSummary.activeInvestments}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-blue-500">+{portfolioSummary.newThisWeek}</span> new this week
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/20 hover:scale-105 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">AI Insights</CardTitle>
                <div className="h-8 w-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">🤖</span>
                </div>
              </CardHeader>
              <CardContent>
                {aiInsights.length > 0 ? (
                  aiInsights.map((insight: any, index: number) => (
                    <div key={index} className={`p-4 rounded-xl border ${insight.type === 'opportunity' ? 'bg-green-500/10 border-green-500/20' : 'bg-pink-500/10 border-pink-500/20'}`}>
                      <h4 className={`font-semibold mb-2 ${insight.type === 'opportunity' ? 'text-green-600' : 'text-pink-600'}`}>💡 {insight.title}</h4>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No AI insights available.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Portfolio Distribution */}
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Portfolio Distribution</CardTitle>
                <CardDescription>Your investment allocation breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                {portfolioDistribution.length > 0 ? (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={portfolioDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {portfolioDistribution.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "rgba(255, 255, 255, 0.9)",
                            border: "none",
                            borderRadius: "12px",
                            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center h-80 flex items-center justify-center">No portfolio distribution data available.</p>
                )}

                {/* Legend */}
                {portfolioDistribution.length > 0 && (
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    {portfolioDistribution.map((item: any, index: number) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-sm text-muted-foreground">{item.name}</span>
                        <span className="text-sm font-medium ml-auto">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Performance Chart */}
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Performance</CardTitle>
                <CardDescription>Your portfolio value over time</CardDescription>
              </CardHeader>
              <CardContent>
                {performanceData.length > 0 ? (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={performanceData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="month" stroke="rgba(255,255,255,0.7)" fontSize={12} />
                        <YAxis stroke="rgba(255,255,255,0.7)" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "rgba(255, 255, 255, 0.9)",
                            border: "none",
                            borderRadius: "12px",
                            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
                          }}
                          formatter={(value) => [`$${value}`, "Portfolio Value"]}
                        />
                        <Bar dataKey="value" fill="url(#gradient)" radius={[4, 4, 0, 0]} />
                        <defs>
                          <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#84cc16" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center h-80 flex items-center justify-center">No performance data available.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* AI Insights Card (dynamic rendering based on aiInsights state) */}
          {aiInsights.length === 0 && !isLoading && (
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center gap-2">🔮 AI-Powered Insights</CardTitle>
                <CardDescription>Personalized recommendations based on your portfolio</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">No AI insights available at the moment.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
