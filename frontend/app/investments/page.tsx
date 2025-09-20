"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Navigation } from "@/components/navigation"
import { PlusCircle, TrendingUp, TrendingDown, DollarSign, Calendar, Sparkles } from "lucide-react"
import api from '../../lib/api';
import { useToast } from '../../hooks/use-toast';

interface Investment {
  id: string;
  product_id: string;
  user_id: string;
  amount: number;
  invested_at: string;
  status: string;
  expected_return: number;
  maturity_date: string;
  product_name: string;
  investment_type: string;
  annual_yield: number;
  risk_level: 'low' | 'moderate' | 'high';
}

interface Product {
  id: string;
  name: string;
  investment_type: string;
  min_investment: number;
}

interface PortfolioInsights {
  totalInvestment: number;
  totalExpectedReturn: number;
  riskDistribution: { low: number; moderate: number; high: number };
  investmentTypeDistribution: { [key: string]: number };
  riskSummary: string;
  typeSummary: string;
}

export default function InvestmentsPage() {
  const [currentInvestments, setCurrentInvestments] = useState<Investment[]>([]);
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [portfolioInsights, setPortfolioInsights] = useState<PortfolioInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [investmentAmount, setInvestmentAmount] = useState("");
  const [showInvestForm, setShowInvestForm] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchInvestmentsAndProducts();
    fetchPortfolioInsights();
  }, []);

  const fetchInvestmentsAndProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const [investmentsRes, productsRes] = await Promise.all([
        api.get('/investments/portfolio'),
        api.get('/products'),
      ]);
      setCurrentInvestments(investmentsRes.data);
      setAvailableProducts(productsRes.data);
    } catch (err: any) {
      console.error("Failed to fetch investments or products:", err);
      setError(err.response?.data?.msg || 'Failed to load data.');
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to load data.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPortfolioInsights = async () => {
    try {
      const response = await api.get('/investments/portfolio/insights');
      setPortfolioInsights(response.data.insights);
    } catch (err: any) {
      console.error("Failed to fetch portfolio insights:", err);
      // Don't set a major error here as it's supplementary info
    }
  };

  const handleInvestment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/investments', {
        product_id: selectedProduct,
        amount: parseFloat(investmentAmount),
      });
      toast({
        title: 'Investment Successful',
        description: 'Your investment has been placed!',
      });
      setShowInvestForm(false);
      setSelectedProduct("");
      setInvestmentAmount("");
      fetchInvestmentsAndProducts(); // Refresh data
      fetchPortfolioInsights(); // Refresh insights
    } catch (err: any) {
      console.error("Investment failed:", err);
      toast({
        title: 'Investment Failed',
        description: err.response?.data?.msg || 'Could not place investment.',
        variant: 'destructive',
      });
    }
  };

  const totalInvested = currentInvestments.reduce((sum, inv) => sum + inv.amount, 0);
  const totalCurrentValue = currentInvestments.reduce((sum, inv) => sum + inv.amount + inv.expected_return, 0);
  const totalGain = totalCurrentValue - totalInvested;
  const totalGainPercent = totalInvested > 0 ? ((totalGain / totalInvested) * 100).toFixed(1) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navigation />
        <div className="md:pl-64">
          <div className="p-6 text-center text-lg font-medium">Loading investments...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navigation />
        <div className="md:pl-64">
          <div className="p-6 text-center text-lg font-medium text-red-600">Error: {error}</div>
          <div className="text-center">
            <Button onClick={fetchInvestmentsAndProducts} className="mt-4">Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navigation />

      <div className="md:pl-64">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-balance">My Investments</h1>
              <p className="text-muted-foreground">Manage your portfolio and make new investments.</p>
            </div>
            <Button
              onClick={() => setShowInvestForm(!showInvestForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <PlusCircle className="mr-2 h-5 w-5" />
              New Investment
            </Button>
          </div>

          {/* Portfolio Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm font-medium text-muted-foreground">Total Invested</p>
                </div>
                <p className="text-2xl font-bold">${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm font-medium text-muted-foreground">Current Value</p>
                </div>
                <p className="text-2xl font-bold text-blue-600">${totalCurrentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  <p className="text-sm font-medium text-muted-foreground">Total Gain</p>
                </div>
                <p className="text-2xl font-bold text-green-500">{totalGain > 0 ? '+' : ''}${totalGain.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  <p className="text-sm font-medium text-muted-foreground">Return</p>
                </div>
                <p className="text-2xl font-bold text-green-500">{totalGainPercent}%</p>
              </CardContent>
            </Card>
          </div>

          {/* Investment Form */}
          {showInvestForm && (
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Make New Investment</CardTitle>
                <CardDescription>Choose a product and investment amount</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleInvestment} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="product">Investment Product</Label>
                      <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                        <SelectTrigger className="bg-white/50 border-gray-200">
                          <SelectValue placeholder="Select a product" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableProducts.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} ({product.investment_type})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="amount">Investment Amount ($)</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="Enter amount"
                        value={investmentAmount}
                        onChange={(e) => setInvestmentAmount(e.target.value)}
                        className="bg-white/50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                      disabled={!selectedProduct || !investmentAmount}
                    >
                      Invest Now
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowInvestForm(false)}
                      className="rounded-xl bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Current Investments */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Portfolio Holdings</CardTitle>
              <CardDescription>Your current investment positions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {currentInvestments.length === 0 ? (
                  <p className="text-muted-foreground text-center">No investments yet. Start investing!</p>
                ) : (
                  currentInvestments.map((investment) => (
                  <div key={investment.id} className="p-4 rounded-xl bg-white/50 border border-gray-200">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
                      <div className="flex-1">
                          <h3 className="font-semibold text-lg">{investment.product_name}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{investment.investment_type}</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                              {new Date(investment.invested_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="text-center md:text-right">
                          <p className="text-sm text-muted-foreground">Invested</p>
                            <p className="font-semibold">${investment.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>

                        <div className="text-center md:text-right">
                            <p className="text-sm text-muted-foreground">Expected Return</p>
                            <p className="font-semibold text-blue-600">${investment.expected_return.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>

                        <div className="text-center md:text-right">
                            <p className="text-sm text-muted-foreground">Maturity Date</p>
                            <p className="font-semibold">
                              {new Date(investment.maturity_date).toLocaleDateString()}
                            </p>
                        </div>
                      </div>
                    </div>

                      {/* Progress bar showing performance - placeholder as actual performance needs more logic */}
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Status</span>
                          <span>{investment.status}</span>
                        </div>
                        <Progress value={investment.status === 'active' ? 75 : 100} className="h-2" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* AI Portfolio Insights */}
          {portfolioInsights && (
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-blue-600" />
                AI Portfolio Insights
              </CardTitle>
              <CardDescription>Personalized recommendations for your portfolio</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {portfolioInsights.riskSummary && (
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                    <h4 className="font-semibold text-blue-600 mb-2 flex items-center gap-2">📊 Risk Summary</h4>
                <p className="text-sm text-muted-foreground">
                      {portfolioInsights.riskSummary}
                </p>
              </div>
                )}
                {portfolioInsights.typeSummary && (
                  <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                    <h4 className="font-semibold text-green-600 mb-2 flex items-center gap-2">📈 Investment Type Summary</h4>
                <p className="text-sm text-muted-foreground">
                      {portfolioInsights.typeSummary}
                </p>
              </div>
                )}
                {/* Add more insights based on portfolioInsights object */}
                {/* Example: Display risk distribution */}
                {portfolioInsights.riskDistribution && Object.keys(portfolioInsights.riskDistribution).length > 0 && (
                  <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                    <h4 className="font-semibold text-yellow-600 mb-2 flex items-center gap-2">Distribution by Risk Level</h4>
                    <ul className="text-sm text-muted-foreground list-disc pl-5">
                      {Object.entries(portfolioInsights.riskDistribution).map(([level, amount]) => (
                        <li key={level}><strong>{level.charAt(0).toUpperCase() + level.slice(1)} Risk:</strong> ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</li>
                      ))}
                    </ul>
                  </div>
                )}
                 {portfolioInsights.investmentTypeDistribution && Object.keys(portfolioInsights.investmentTypeDistribution).length > 0 && (
                  <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                    <h4 className="font-semibold text-purple-600 mb-2 flex items-center gap-2">Distribution by Investment Type</h4>
                    <ul className="text-sm text-muted-foreground list-disc pl-5">
                      {Object.entries(portfolioInsights.investmentTypeDistribution).map(([type, amount]) => (
                        <li key={type}><strong>{type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</li>
                      ))}
                    </ul>
              </div>
                )}
            </CardContent>
          </Card>
          )}
        </div>
      </div>
    </div>
  )
}
