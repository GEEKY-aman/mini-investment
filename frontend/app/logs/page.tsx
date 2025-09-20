"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Navigation } from "@/components/navigation"
import { Search, Download, AlertTriangle, CheckCircle, XCircle, Clock } from "lucide-react"
import api from '../../lib/api';
import { useToast } from '../../hooks/use-toast';

interface TransactionLog {
  id: string;
  user_id: string;
  email: string;
  endpoint: string;
  http_method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  status_code: number;
  error_message: string | null;
  created_at: string;
}

interface ErrorSummary {
  errorCount: number;
  errorMessages: string[];
  aiSummary: string;
}

const getStatusIcon = (statusCode: number) => {
  if (statusCode >= 200 && statusCode < 300) {
    return <CheckCircle className="h-4 w-4 text-green-500" />
  } else if (statusCode >= 400) {
    return <XCircle className="h-4 w-4 text-red-500" />
  } else {
    return <Clock className="h-4 w-4 text-gray-500" />
  }
}

const getStatusColor = (statusCode: number) => {
  if (statusCode >= 200 && statusCode < 300) {
    return "bg-green-500/20 text-green-700 border-green-500/30"
  } else if (statusCode >= 400) {
    return "bg-red-500/20 text-red-700 border-red-500/30"
  } else {
    return "bg-gray-500/20 text-gray-700 border-gray-500/30"
  }
}

const getTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case "post":
      return "bg-blue-500/20 text-blue-700 border-blue-500/30"
    case "get":
      return "bg-green-500/20 text-green-700 border-green-500/30"
    case "put":
      return "bg-orange-500/20 text-orange-700 border-orange-500/30"
    case "delete":
      return "bg-red-500/20 text-red-700 border-red-500/30"
    default:
      return "bg-gray-500/20 text-gray-700 border-gray-500/30"
  }
}

export default function LogsPage() {
  const [transactionLogs, setTransactionLogs] = useState<TransactionLog[]>([]);
  const [errorSummary, setErrorSummary] = useState<ErrorSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // Use string for status codes
  const [methodFilter, setMethodFilter] = useState("all");
  const { toast } = useToast();

  useEffect(() => {
    fetchLogs();
    fetchErrorSummary();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/logs/me');
      setTransactionLogs(response.data);
    } catch (err: any) {
      setError(err.response?.data?.msg || 'Failed to load logs.');
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to load logs.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchErrorSummary = async () => {
    try {
      const response = await api.get('/logs/errors/summary');
      // Assuming the backend returns a single summary object or an object where keys are user IDs/emails
      // For now, let's just take the first summary if multiple are returned
      const firstSummaryKey = Object.keys(response.data)[0];
      if (firstSummaryKey) {
        setErrorSummary(response.data[firstSummaryKey]);
      } else {
        setErrorSummary(null);
      }
    } catch (err: any) {
      console.error("Failed to fetch error summary:", err);
      // Don't set a major error here as it's supplementary info
    }
  };

  const filteredTransactions = transactionLogs.filter((log) => {
    const matchesSearch =
      log.endpoint.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.email && log.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.user_id && log.user_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.error_message && log.error_message.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === "all" || log.status_code.toString().startsWith(statusFilter);
    const matchesMethod = methodFilter === "all" || log.http_method.toLowerCase() === methodFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesMethod;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <div className="md:pl-64">
          <div className="p-6 text-center text-lg font-medium">Loading logs...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <div className="md:pl-64">
          <div className="p-6 text-center text-lg font-medium text-red-600">Error: {error}</div>
          <div className="text-center">
            <Button onClick={fetchLogs} className="mt-4">Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      <div className="md:pl-64">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-balance text-gray-900">Transaction Logs</h1>
              <p className="text-gray-600">View and manage your investment transaction history.</p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
              <Download className="mr-2 h-5 w-5" />
              Export CSV
            </Button>
          </div>

          {/* AI Error Summary */}
          {errorSummary && errorSummary.errorCount > 0 && (
            <Card className="bg-white/80 backdrop-blur-sm border border-red-200 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                  AI Error Summary
                </CardTitle>
                <CardDescription className="text-gray-600">Recent transaction issues detected</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-sm text-red-700 mb-2">
                    <strong>Analysis:</strong> {errorSummary.aiSummary}
                  </p>
                  {errorSummary.errorMessages.length > 0 && (
                    <ul className="text-sm text-red-600 list-disc pl-5 mt-2">
                      {errorSummary.errorMessages.map((msg, index) => (
                        <li key={index}>{msg}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Filters */}
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-lg">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
                    <Input
                      placeholder="Search logs (endpoint, email, user ID, error message)..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-48 bg-white border-gray-300 focus:border-blue-500">
                    <SelectValue placeholder="Filter by Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="2">2xx Success</SelectItem>
                    <SelectItem value="4">4xx Client Error</SelectItem>
                    <SelectItem value="5">5xx Server Error</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={methodFilter} onValueChange={setMethodFilter}>
                  <SelectTrigger className="w-full md:w-48 bg-white border-gray-300 focus:border-blue-500">
                    <SelectValue placeholder="Filter by Method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    <SelectItem value="get">GET</SelectItem>
                    <SelectItem value="post">POST</SelectItem>
                    <SelectItem value="put">PUT</SelectItem>
                    <SelectItem value="delete">DELETE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Logs Table */}
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-900">Recent Transaction Logs</CardTitle>
              <CardDescription className="text-gray-600">Detailed log of API interactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredTransactions.length === 0 ? (
                  <p className="text-muted-foreground text-center">No transaction logs match your current filters.</p>
                ) : (
                  filteredTransactions.map((log, index) => (
                    <div
                      key={log.id}
                      className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                        index % 2 === 0 ? "bg-gray-50" : "bg-white"
                      } border-gray-200`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-mono text-sm text-gray-600">ID: {log.id}</span>
                            <Badge className={`${getTypeColor(log.http_method)} border`}>{log.http_method}</Badge>
                            <Badge className={`${getStatusColor(log.status_code)} border flex items-center gap-1`}>
                              {getStatusIcon(log.status_code)}
                              Status: {log.status_code}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-lg">Endpoint: {log.endpoint}</h3>
                          <p className="text-sm text-gray-600">Time: {new Date(log.created_at).toLocaleString()}</p>
                          {log.email && (
                            <p className="text-sm text-gray-600 mt-1">User Email: {log.email}</p>
                          )}
                          {log.error_message && (
                            <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                              <AlertTriangle className="h-4 w-4" />
                              Error: {log.error_message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {filteredTransactions.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-lg">No logs match your current filters.</p>
                  <Button
                    variant="outline"
                    className="mt-4 bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    onClick={() => {
                      setSearchTerm("")
                      setStatusFilter("all")
                      setMethodFilter("all")
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
