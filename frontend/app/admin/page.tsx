"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Package, Users, Shield, Edit, Trash2, BarChart3, Activity, DollarSign } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Navigation } from "@/components/navigation"

export default function AdminDashboard() {
  // const [isAuthenticated, setIsAuthenticated] = useState(false) // Removed
  // const [userRole, setUserRole] = useState("") // Removed
  const [products, setProducts] = useState([
    { id: 1, name: "Tech Growth ETF", type: "ETF", risk: "Medium", return: "12.5%", price: "$85.50" },
    { id: 2, name: "Green Energy Fund", type: "Mutual Fund", risk: "High", return: "18.2%", price: "$142.30" },
    { id: 3, name: "Stable Bond Index", type: "Bond", risk: "Low", return: "4.8%", price: "$98.75" },
  ])
  const [newProduct, setNewProduct] = useState({
    name: "",
    type: "",
    risk: "",
    expectedReturn: "",
    price: "",
    description: "",
  })
  const router = useRouter()

  // Removed admin authentication and redirection logic
  // useEffect(() => {
  //   const auth = localStorage.getItem("isAuthenticated")
  //   const role = localStorage.getItem("userRole")

  //   if (!auth || role !== "admin") {
  //     router.push("/auth/login")
  //   } else {
  //     setIsAuthenticated(true)
  //     setUserRole(role)
  //   }
  // }, [router])

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault()
    const product = {
      id: products.length + 1,
      name: newProduct.name,
      type: newProduct.type,
      risk: newProduct.risk,
      return: newProduct.expectedReturn,
      price: newProduct.price,
    }
    setProducts([...products, product])
    setNewProduct({ name: "", type: "", risk: "", expectedReturn: "", price: "", description: "" })
  }

  const handleDeleteProduct = (id: number) => {
    setProducts(products.filter((p) => p.id !== id))
  }

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated")
    localStorage.removeItem("userEmail")
    // localStorage.removeItem("userRole") // Removed admin role handling
    router.push("/")
  }

  // Removed conditional rendering based on isAuthenticated
  // if (!isAuthenticated) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-background">
  //       <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
  //     </div>
  //   )
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navigation />

      {/* Main Content */}
      <div className="md:pl-64">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col space-y-2">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-balance">Admin Dashboard</h1>
                  <p className="text-muted-foreground">Manage your investment platform with ease</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button
                  variant="outline"
                  className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  View User Dashboard
                </Button>
              </Link>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Logout
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{products.length}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">+2</span> added this week
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,247</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">+12%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total AUM</CardTitle>
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">$2.4M</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">+8.2%</span> growth rate
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Health</CardTitle>
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-4 h-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">99.9%</div>
                <p className="text-xs text-muted-foreground">Uptime this month</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center gap-2">🤖 Admin AI Insights</CardTitle>
              <CardDescription>Platform analytics and recommendations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                <h4 className="font-semibold text-blue-600 mb-2">📈 Growth Opportunity</h4>
                <p className="text-sm text-muted-foreground">
                  User engagement with crypto products increased 45% this month. Consider adding more cryptocurrency
                  options to meet demand.
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                <h4 className="font-semibold text-green-600 mb-2">💡 Product Suggestion</h4>
                <p className="text-sm text-muted-foreground">
                  ESG funds are trending among Gen-Z users. Adding sustainable investment options could attract 20% more
                  users.
                </p>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="products" className="space-y-6">
            <TabsList className="bg-white/80 backdrop-blur-sm border-0 shadow-lg p-1">
              <TabsTrigger
                value="products"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-200"
              >
                <Package className="w-4 h-4 mr-2" />
                Product Management
              </TabsTrigger>
              <TabsTrigger
                value="users"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-200"
              >
                <Users className="w-4 h-4 mr-2" />
                User Management
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white transition-all duration-200"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="space-y-6">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl font-bold">
                    <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                      <Plus className="w-4 h-4 text-white" />
                    </div>
                    Add New Product
                  </CardTitle>
                  <CardDescription>Create a new investment product for your users</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-medium">
                        Product Name
                      </Label>
                      <Input
                        id="name"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        className="bg-white/50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                        placeholder="e.g., Tech Growth ETF"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="type" className="text-sm font-medium">
                        Product Type
                      </Label>
                      <Select
                        value={newProduct.type}
                        onValueChange={(value) => setNewProduct({ ...newProduct, type: value })}
                      >
                        <SelectTrigger className="bg-white/50 border-gray-200 focus:border-blue-500">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-200">
                          <SelectItem value="ETF">ETF</SelectItem>
                          <SelectItem value="Mutual Fund">Mutual Fund</SelectItem>
                          <SelectItem value="Bond">Bond</SelectItem>
                          <SelectItem value="Stock">Stock</SelectItem>
                          <SelectItem value="Crypto">Cryptocurrency</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="risk" className="text-sm font-medium">
                        Risk Level
                      </Label>
                      <Select
                        value={newProduct.risk}
                        onValueChange={(value) => setNewProduct({ ...newProduct, risk: value })}
                      >
                        <SelectTrigger className="bg-white/50 border-gray-200 focus:border-blue-500">
                          <SelectValue placeholder="Select risk" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-200">
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="return" className="text-sm font-medium">
                        Expected Return
                      </Label>
                      <Input
                        id="return"
                        value={newProduct.expectedReturn}
                        onChange={(e) => setNewProduct({ ...newProduct, expectedReturn: e.target.value })}
                        className="bg-white/50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                        placeholder="e.g., 12.5%"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="price" className="text-sm font-medium">
                        Price
                      </Label>
                      <Input
                        id="price"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                        className="bg-white/50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                        placeholder="e.g., $85.50"
                        required
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="description" className="text-sm font-medium">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={newProduct.description}
                        onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                        className="bg-white/50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                        placeholder="Product description..."
                        rows={3}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 transition-all duration-200"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl font-bold">Current Products</CardTitle>
                  <CardDescription>Manage existing investment products</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-6 rounded-xl bg-white/50 border border-gray-200 hover:bg-white/80 transition-all duration-200"
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{product.name}</h3>
                          <div className="flex items-center gap-4 mt-3">
                            <Badge variant="outline" className="border-blue-500/50 text-blue-600 bg-blue-50">
                              {product.type}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`${
                                product.risk === "Low"
                                  ? "border-green-500/50 text-green-600 bg-green-50"
                                  : product.risk === "Medium"
                                    ? "border-yellow-500/50 text-yellow-600 bg-yellow-50"
                                    : "border-red-500/50 text-red-600 bg-red-50"
                              }`}
                            >
                              {product.risk} Risk
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              Return: <span className="text-green-500 font-medium">{product.return}</span>
                            </span>
                            <span className="text-sm font-bold text-blue-600">{product.price}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-white/80 border-gray-200 hover:bg-white transition-all duration-200"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-200 text-red-600 hover:bg-red-50 bg-transparent transition-all duration-200"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                    User Management
                  </CardTitle>
                  <CardDescription>Manage user accounts and permissions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-8 text-center">
                    <div className="h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">User Management Coming Soon</h3>
                    <p className="text-muted-foreground">Advanced user management features are in development</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-4 h-4 text-white" />
                    </div>
                    Analytics Dashboard
                  </CardTitle>
                  <CardDescription>Platform performance and user insights</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-8 text-center">
                    <div className="h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BarChart3 className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Analytics Dashboard Coming Soon</h3>
                    <p className="text-muted-foreground">
                      Comprehensive analytics and reporting tools are in development
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
