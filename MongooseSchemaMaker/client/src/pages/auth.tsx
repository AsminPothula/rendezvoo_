import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { LoginForm } from '@/components/auth/LoginForm';
import { SignupForm } from '@/components/auth/SignupForm';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';

export default function AuthPage() {
  const [location] = useLocation();
  const [isLogin, setIsLogin] = useState(location === '/login' || location === '/');

  useEffect(() => {
    if (location === '/signup') {
      setIsLogin(false);
    } else if (location === '/login') {
      setIsLogin(true);
    }
  }, [location]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center mb-4">
            <div className="rounded-md bg-primary p-3">
              <Calendar className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Event Platform</h1>
          <p className="text-muted-foreground">Manage events, connect with speakers, and engage with attendees</p>
        </div>

        {isLogin ? <LoginForm /> : <SignupForm />}

        <div className="text-center">
          <Button
            variant="ghost"
            onClick={() => setIsLogin(!isLogin)}
            data-testid="button-toggle-auth"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </Button>
        </div>
      </div>
    </div>
  );
}
