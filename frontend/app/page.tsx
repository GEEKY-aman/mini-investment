import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="flex justify-center pt-8 pb-4">
        <div className="bg-blue-600 text-white px-6 py-2 rounded-full font-semibold text-lg">tradeapp</div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 text-balance">
            Smart Investment Trading Platform
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto text-pretty">
            Trade smarter with AI-powered insights, real-time market data, and comprehensive portfolio management
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="p-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">AI-Powered Insights</h3>
            <p className="text-gray-600">
              Get intelligent recommendations based on market analysis and your risk profile
            </p>
          </Card>

          <Card className="p-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Real-Time Trading</h3>
            <p className="text-gray-600">Execute trades instantly with live market data and advanced charting tools</p>
          </Card>

          <Card className="p-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Portfolio Management</h3>
            <p className="text-gray-600">Track your investments with detailed analytics and performance metrics</p>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="max-w-md mx-auto p-8 bg-white/90 backdrop-blur-sm border-0 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Get Started Today</h2>
            <p className="text-gray-600 mb-8">Join thousands of traders using our platform</p>

            <div className="space-y-4">
              <Button
                asChild
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold rounded-lg"
              >
                <Link href="/auth/signup">Sign Up</Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 py-3 text-lg font-semibold rounded-lg bg-transparent"
              >
                <Link href="/auth/login">Login</Link>
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
