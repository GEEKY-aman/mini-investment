"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Navigation } from "@/components/navigation"
import { Search, Sparkles, TrendingUp, Shield, Zap } from "lucide-react"
import api from '../../lib/api';
import { useToast } from '../../hooks/use-toast';
// Removed AlertDialog imports
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { useRouter } from "next/navigation";

// Assuming Product interface is defined somewhere or infer it
interface Product {
  id: string;
  name: string;
  investment_type: string;
  tenure_months: number;
  annual_yield: number;
  risk_level: 'low' | 'moderate' | 'high';
  min_investment: number;
  max_investment?: number;
  description?: string;
}

const getRiskColor = (risk: string) => {
  switch (risk.toLowerCase()) {
    case "low":
      return "bg-green-500/20 text-green-700 border-green-500/30"
    case "moderate":
      return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30"
    case "high":
      return "bg-orange-500/20 text-orange-700 border-orange-500/30"
    default:
      return "bg-gray-500/20 text-gray-700 border-gray-500/30"
  }
}

const getRiskIcon = (risk: string) => {
  switch (risk.toLowerCase()) {
    case "low":
      return <Shield className="h-4 w-4" />
    case "moderate":
      return <TrendingUp className="h-4 w-4" />
    case "high":
      return <Zap className="h-4 w-4" />
    default:
      return <Shield className="h-4 w-4" />
  }
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [riskFilter, setRiskFilter] = useState("all");
  const { toast } = useToast();

  // Removed modal-related state
  // const [isInvestModalOpen, setIsInvestModalOpen] = useState(false);
  // const [investingProductId, setInvestingProductId] = useState<string | null>(null);
  // const [investmentAmount, setInvestmentAmount] = useState<number | ''>( '');
  // const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const router = useRouter()

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (err: any) {
      console.error("Failed to fetch products:", err);
      setError(err.response?.data?.msg || 'Failed to load products.');
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to load products.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/products/suggestions');
      setProducts(response.data);
      toast({
        title: 'Product Suggestions',
        description: 'Showing products tailored to your risk appetite.',
      });
    } catch (err: any) {
      console.error("Failed to fetch product suggestions:", err);
      setError(err.response?.data?.msg || 'Failed to get product suggestions.');
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to get product suggestions.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInvestClick = (productId: string) => {
    // Removed modal logic, now navigates to investments page
    router.push('/investments');
  };

  // Removed handleConfirmInvestment function
  // const handleConfirmInvestment = async () => {
  //   if (!investingProductId || typeof investmentAmount !== 'number' || investmentAmount <= 0) {
  //     toast({
  //       title: 'Error',
  //       description: 'Please enter a valid investment amount.',
  //       variant: 'destructive',
  //     });
  //     return;
  //   }

  //   if (selectedProduct && investmentAmount < selectedProduct.min_investment) {
  //     toast({
  //       title: 'Investment Failed',
  //       description: `Investment amount must be at least $${selectedProduct.min_investment.toFixed(2)}.`, 
  //       variant: 'destructive',
  //     });
  //     return;
  //   }

  //   if (selectedProduct && selectedProduct.max_investment && investmentAmount > selectedProduct.max_investment) {
  //     toast({
  //       title: 'Investment Failed',
  //       description: `Investment amount cannot exceed $${selectedProduct.max_investment.toFixed(2)}.`, 
  //       variant: 'destructive',
  //     });
  //     return;
  //   }

  //   try {
  //     await api.post('/investments', {
  //       product_id: investingProductId,
  //       amount: investmentAmount,
  //     });
  //     toast({
  //       title: 'Investment Successful',
  //       description: `Successfully invested $${investmentAmount} in your chosen product. Your dashboard will update shortly.`,
  //     });
  //     setIsInvestModalOpen(false);
  //     setInvestmentAmount('');
  //     setInvestingProductId(null);
  //     // Optionally, refetch products or update local state if needed
  //     // fetchProducts();
  //   } catch (err: any) {
  //     console.error("Investment failed:", err);
  //     toast({
  //       title: 'Investment Failed',
  //       description: err.response?.data?.msg || 'Something went wrong with your investment.',
  //       variant: 'destructive',
  //     });
  //   }
  // };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === "all" || product.investment_type.toLowerCase() === typeFilter.toLowerCase();
    const matchesRisk = riskFilter === "all" || product.risk_level.toLowerCase() === riskFilter.toLowerCase();

    return matchesSearch && matchesType && matchesRisk;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navigation />
        <div className="md:pl-64">
          <div className="p-6 text-center text-lg font-medium">Loading products...</div>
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
            <Button onClick={fetchProducts} className="mt-4">Retry</Button>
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
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold text-balance">Investment Products</h1>
            <p className="text-muted-foreground">
              Discover and invest in a variety of financial products tailored to your goals.
            </p>
          </div>

          {/* Filters */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white/50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full md:w-48 bg-white/50 border-gray-200">
                    <SelectValue placeholder="Filter by Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="bond">Bond</SelectItem>
                    <SelectItem value="fd">FD</SelectItem>
                    <SelectItem value="mf">MF</SelectItem>
                    <SelectItem value="etf">ETF</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger className="w-full md:w-48 bg-white/50 border-gray-200">
                    <SelectValue placeholder="Filter by Risk" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risk Levels</SelectItem>
                    <SelectItem value="low">Low Risk</SelectItem>
                    <SelectItem value="moderate">Moderate Risk</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* AI Suggestion Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleSuggestProducts}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Suggest for Me 🔮
            </Button>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg font-bold group-hover:text-blue-600 transition-colors">
                        {product.name}
                      </CardTitle>
                      <CardDescription className="text-sm text-muted-foreground">{product.investment_type}</CardDescription>
                    </div>
                    <Badge className={`${getRiskColor(product.risk_level)} border`}>
                      <span className="flex items-center gap-1">
                        {getRiskIcon(product.risk_level)}
                        {product.risk_level}
                      </span>
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{product.description}</p>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-2xl font-bold text-blue-600">{product.annual_yield}%</p>
                      <p className="text-xs text-muted-foreground">Annual Yield</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Min: ${product.min_investment}</p>
                      <p className="text-xs text-muted-foreground">Investment</p>
                    </div>
                  </div>

                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-300 hover:shadow-lg"
                    onClick={() => handleInvestClick(product.id)}
                  >
                    Invest Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No products match your current filters.</p>
              <Button
                variant="outline"
                className="mt-4 bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                onClick={() => {
                  setSearchTerm("")
                  setTypeFilter("all")
                  setRiskFilter("all")
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
      {/* Removed InvestmentModal component */}
      {/* <InvestmentModal
        isOpen={isInvestModalOpen}
        onOpenChange={setIsInvestModalOpen}
        onConfirm={handleConfirmInvestment}
        amount={investmentAmount}
        onAmountChange={setInvestmentAmount}
        minInvestment={selectedProduct?.min_investment || 0}
        maxInvestment={selectedProduct?.max_investment}
      /> */}
    </div>
  )
}

// Removed InvestmentModal function definition
// function InvestmentModal({
//   isOpen,
//   onOpenChange,
//   onConfirm,
//   amount,
//   onAmountChange,
//   minInvestment,
//   maxInvestment,
// }: {
//   isOpen: boolean;
//   onOpenChange: (open: boolean) => void;
//   onConfirm: () => void;
//   amount: number | '';
//   onAmountChange: (amount: number | '' | undefined) => void;
//   minInvestment: number;
//   maxInvestment?: number;
// }) {
//   const isAmountValid = typeof amount === 'number' && amount > 0 && amount >= minInvestment && (!maxInvestment || amount <= maxInvestment);

//   return (
//     <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
//       <AlertDialogContent>
//         <AlertDialogHeader>
//           <AlertDialogTitle>Invest in Product</AlertDialogTitle>
//           <AlertDialogDescription>
//             Enter the amount you wish to invest. Minimum: ${minInvestment.toFixed(2)}{maxInvestment ? `, Maximum: $${maxInvestment.toFixed(2)}` : ''}.
//           </AlertDialogDescription>
//         </AlertDialogHeader>
//         <div className="py-4">
//           <Input
//             type="number"
//             placeholder="Investment amount"
//             value={amount}
//             onChange={(e) => onAmountChange(parseFloat(e.target.value) || '')}
//             min={minInvestment}
//             max={maxInvestment || undefined}
//           />
//           {!isAmountValid && amount !== '' && (
//             <p className="text-red-500 text-sm mt-2">
//               Please enter a valid amount between ${minInvestment.toFixed(2)}{maxInvestment ? ` and $${maxInvestment.toFixed(2)}` : ''}.
//             </p>
//           )}
//         </div>
//         <AlertDialogFooter>
//           <AlertDialogCancel>Cancel</AlertDialogCancel>
//           <AlertDialogAction onClick={onConfirm} disabled={!isAmountValid}>Invest</AlertDialogAction>
//         </AlertDialogFooter>
//       </AlertDialogContent>
//     </AlertDialog>
//   );
// }
