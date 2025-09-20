"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Navigation } from "@/components/navigation"
import { User, Mail, Phone, MapPin, Shield, Bell, Sparkles, Save, Camera } from "lucide-react"
import api from '../../lib/api'; // Adjust path as needed
import { useToast } from '../../hooks/use-toast';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)
  const [riskTolerance, setRiskTolerance] = useState([6])
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: true,
  })

  const { toast } = useToast();
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    occupation: "",
    riskAppetite: "moderate", // Assuming this comes from backend
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');
        const userProfile = res.data;
        setProfileData({
          firstName: userProfile.first_name || '',
          lastName: userProfile.last_name || '',
          email: userProfile.email || '',
          phone: userProfile.phone || '', // Assuming phone and address exist in user model
          address: userProfile.address || '',
          dateOfBirth: userProfile.date_of_birth ? new Date(userProfile.date_of_birth).toISOString().split('T')[0] : '',
          occupation: userProfile.occupation || '',
          riskAppetite: userProfile.risk_appetite || 'moderate',
        });
        // Set initial risk tolerance from fetched data
        setRiskTolerance([getRiskValue(userProfile.risk_appetite)]);
      } catch (err: any) {
        console.error('Failed to fetch profile data:', err);
        toast({
          title: 'Error',
          description: err.response?.data?.msg || 'Failed to load profile data.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const getRiskValue = (risk: string) => {
    switch (risk) {
      case 'very_conservative': return 1;
      case 'conservative': return 3;
      case 'moderate': return 6;
      case 'aggressive': return 8;
      case 'very_aggressive': return 10;
      default: return 6;
    }
  };

  const getRiskAppetiteString = (value: number) => {
    if (value <= 2) return 'very_conservative';
    if (value <= 4) return 'conservative';
    if (value <= 6) return 'moderate';
    if (value <= 8) return 'aggressive';
    return 'very_aggressive';
  };

  const handleSave = async () => {
    try {
      const updatedProfile = {
        first_name: profileData.firstName,
        last_name: profileData.lastName,
        phone: profileData.phone,
        address: profileData.address,
        date_of_birth: profileData.dateOfBirth,
        occupation: profileData.occupation,
        risk_appetite: getRiskAppetiteString(riskTolerance[0]),
      };
      await api.put('/auth/me', updatedProfile);
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      });
      setIsEditing(false);
    } catch (err: any) {
      console.error('Failed to save profile:', err);
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to save profile data.',
        variant: 'destructive',
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setProfileData((prev) => ({ ...prev, [field]: value }))
  }

  const getRiskLevel = (value: number) => {
    if (value <= 2) return { text: "Very Conservative", color: "text-green-600" }
    if (value <= 4) return { text: "Conservative", color: "text-blue-600" }
    if (value <= 6) return { text: "Moderate", color: "text-yellow-600" }
    if (value <= 8) return { text: "Aggressive", color: "text-orange-600" }
    return { text: "Very Aggressive", color: "text-red-600" }
  }

  const riskLevel = getRiskLevel(riskTolerance[0])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-lg text-gray-600">Loading profile...</p>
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
              <h1 className="text-3xl font-bold text-balance text-gray-900">Profile Settings</h1>
              <p className="text-gray-600">Manage your account information and preferences.</p>
            </div>
            <Button
              onClick={isEditing ? handleSave : () => setIsEditing(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
            >
              {isEditing ? (
                <>
                  <Save className="mr-2 h-5 w-5" />
                  Save Changes
                </>
              ) : (
                "Edit Profile"
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-900">
                    <User className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                  <CardDescription className="text-gray-600">Update your basic profile details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Profile Picture */}
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src="/placeholder.svg?key=profile" />
                      <AvatarFallback className="bg-blue-600 text-white text-xl">
                        {profileData.firstName[0]}{profileData.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-lg bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Change Photo
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="text-gray-700">
                        First Name
                      </Label>
                      <Input
                        id="firstName"
                        value={profileData.firstName}
                        onChange={(e) => handleInputChange("firstName", e.target.value)}
                        disabled={!isEditing}
                        className="bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="text-gray-700">
                        Last Name
                      </Label>
                      <Input
                        id="lastName"
                        value={profileData.lastName}
                        onChange={(e) => handleInputChange("lastName", e.target.value)}
                        disabled={!isEditing}
                        className="bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-700">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        disabled={!isEditing}
                        className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-700">
                      Phone Number
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 h-4 w-4" />
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        disabled={!isEditing}
                        className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-gray-700">
                      Address
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-gray-500 h-4 w-4" />
                      <Input
                        id="address"
                        value={profileData.address}
                        onChange={(e) => handleInputChange("address", e.target.value)}
                        disabled={!isEditing}
                        className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth" className="text-gray-700">
                        Date of Birth
                      </Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                        disabled={!isEditing}
                        className="bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="occupation" className="text-gray-700">
                        Occupation
                      </Label>
                      <Input
                        id="occupation"
                        value={profileData.occupation}
                        onChange={(e) => handleInputChange("occupation", e.target.value)}
                        disabled={!isEditing}
                        className="bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Appetite */}
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-900">
                    <Shield className="h-5 w-5" />
                    Risk Appetite
                  </CardTitle>
                  <CardDescription className="text-gray-600">Set your investment risk tolerance level</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Risk Tolerance Level</Label>
                      <span className={`font-semibold ${riskLevel.color}`}>{riskLevel.text}</span>
                    </div>

                    <Slider
                      value={riskTolerance}
                      onValueChange={setRiskTolerance}
                      max={10}
                      min={1}
                      step={1}
                      className="w-full"
                      disabled={!isEditing}
                    />

                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Very Conservative</span>
                      <span>Moderate</span>
                      <span>Very Aggressive</span>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-600 mb-2">Risk Profile Explanation</h4>
                    <p className="text-sm text-gray-600">
                      {riskTolerance[0] <= 3 &&
                        "You prefer stable, low-risk investments with predictable returns. Focus on bonds and dividend stocks."}
                      {riskTolerance[0] > 3 &&
                        riskTolerance[0] <= 7 &&
                        "You're comfortable with moderate risk for potentially higher returns. A balanced portfolio suits you."}
                      {riskTolerance[0] > 7 &&
                        "You're willing to accept high risk for potentially high returns. Growth stocks and crypto may appeal to you."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Notification Settings */}
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-900">
                    <Bell className="h-5 w-5" />
                    Notifications
                  </CardTitle>
                  <CardDescription className="text-gray-600">Manage your notification preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-notifications" className="text-gray-700">
                        Email Notifications
                      </Label>
                      <p className="text-xs text-gray-600">Investment updates and alerts</p>
                    </div>
                    <Switch
                      id="email-notifications"
                      checked={notifications.email}
                      onCheckedChange={(checked) => setNotifications((prev) => ({ ...prev, email: checked }))}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="push-notifications" className="text-gray-700">
                        Push Notifications
                      </Label>
                      <p className="text-xs text-gray-600">Real-time market alerts</p>
                    </div>
                    <Switch
                      id="push-notifications"
                      checked={notifications.push}
                      onCheckedChange={(checked) => setNotifications((prev) => ({ ...prev, push: checked }))}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="sms-notifications" className="text-gray-700">
                        SMS Notifications
                      </Label>
                      <p className="text-xs text-gray-600">Critical account alerts</p>
                    </div>
                    <Switch
                      id="sms-notifications"
                      checked={notifications.sms}
                      onCheckedChange={(checked) => setNotifications((prev) => ({ ...prev, sms: checked }))}
                      disabled={!isEditing}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* AI Recommendation */}
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-900">
                    <Sparkles className="h-5 w-5 text-blue-500" />
                    AI Recommendation
                  </CardTitle>
                  <CardDescription className="text-gray-600">Personalized advice based on your profile</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm">🤖</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-blue-600 mb-2">Profile Optimization</h4>
                        <p className="text-sm text-gray-600">
                          Based on your {riskLevel.text.toLowerCase()} risk profile and software engineering background,
                          consider increasing your tech stock allocation to 35-40% for optimal growth potential.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Account Security */}
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-gray-900">Account Security</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start rounded-lg bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Change Password
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start rounded-lg bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Two-Factor Authentication
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start rounded-lg bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Login History
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
