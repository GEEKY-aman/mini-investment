"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '../../../lib/api'; // Adjust path as needed
import { useToast } from '../../../hooks/use-toast';

const SignupPage: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0); // 0-100 for strength
  const [riskAppetite, setRiskAppetite] = useState('moderate'); // Default to moderate
  const router = useRouter();
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    // Add a basic check for password strength before submitting
    if (passwordStrength < 50) { // Example: require at least 'moderate' strength
      toast({
        title: 'Signup Failed',
        description: 'Please create a stronger password.',
        variant: 'destructive',
      });
      return;
    }
    try {
      const res = await api.post('/auth/signup', {
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        risk_appetite: riskAppetite,
      });
      localStorage.setItem('token', res.data.token);
      toast({
        title: 'Signup Successful',
        description: 'Welcome to the Investment Platform!',
      });
      router.push('/dashboard');
    } catch (err: any) {
      console.error("[Frontend Signup] Full Error Object:", err);
      console.error("[Frontend Signup] Error Response Object:", err.response);
      console.error("[Frontend Signup] Error Response Data:", err.response?.data);
      toast({
        title: 'Signup Failed',
        description: err.response?.data?.msg || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  // Function to calculate password strength
  const checkPasswordStrength = (pw: string) => {
    let strength = 0;
    if (pw.length > 5) strength += 10;
    if (pw.length > 8) strength += 20;
    if (/[A-Z]/.test(pw)) strength += 15;
    if (/[a-z]/.test(pw)) strength += 15;
    if (/[0-9]/.test(pw)) strength += 20;
    if (/[^A-Za-z0-9]/.test(pw)) strength += 20;
    setPasswordStrength(Math.min(strength, 100)); // Cap at 100
  };

  // Update password and check strength
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    checkPasswordStrength(newPassword);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Sign Up</CardTitle>
          <CardDescription>Create your account to start investing.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first-name">First Name</Label>
                <Input
                  id="first-name"
                  type="text"
                  placeholder="John"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last-name">Last Name</Label>
                <Input
                  id="last-name"
                  type="text"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={handlePasswordChange}
              />
              <div className="h-2 w-full rounded-full bg-gray-200 mt-1">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${passwordStrength}%`,
                    backgroundColor:
                      passwordStrength < 30
                        ? '#ef4444' // Red for weak
                        : passwordStrength < 70
                        ? '#f59e0b' // Orange for moderate
                        : '#22c55e', // Green for strong
                  }}
                ></div>
              </div>
              {passwordStrength < 30 && password.length > 0 && (
                <p className="text-red-500 text-xs mt-1">Password is weak. Consider adding more characters, uppercase, lowercase, numbers, and symbols.</p>
              )}
              {passwordStrength >= 30 && passwordStrength < 70 && password.length > 0 && (
                <p className="text-orange-500 text-xs mt-1">Password is moderate. Improve for better security.</p>
              )}
              {passwordStrength >= 70 && password.length > 0 && (
                <p className="text-green-500 text-xs mt-1">Password is strong!</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="risk-appetite">Risk Appetite</Label>
              <select
                id="risk-appetite"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={riskAppetite}
                onChange={(e) => setRiskAppetite(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>
            <Button type="submit" className="w-full">
              Create an account
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/auth/login" className="underline">
              Sign In
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SignupPage;
