import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, LogOut } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function Navbar() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  if (!user) return null;

  const getRoleBadgeVariant = () => {
    if (user.role === 'admin') return 'default';
    if (user.role === 'speaker') return 'secondary';
    return 'outline';
  };

  const getNavLinks = () => {
    if (user.role === 'admin') {
      return [
        { href: '/admin/events', label: 'Events' },
        { href: '/admin/analytics', label: 'Analytics' },
      ];
    }
    if (user.role === 'speaker') {
      return [
        { href: '/speaker/dashboard', label: 'Dashboard' },
        { href: '/speaker/browse', label: 'Browse Events' },
      ];
    }
    return [
      { href: '/attendee/dashboard', label: 'Dashboard' },
    ];
  };

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div className="flex items-center gap-2 hover-elevate active-elevate-2 rounded-sm p-2 cursor-pointer">
                <div className="rounded-md bg-primary p-2">
                  <Calendar className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="font-semibold text-lg">Event Platform</span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {getNavLinks().map((link) => (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant={location === link.href ? 'secondary' : 'ghost'}
                    data-testid={`link-${link.label.toLowerCase()}`}
                  >
                    {link.label}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2" data-testid="button-user-menu">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-medium">
                    {user.firstName} {user.lastName}
                  </span>
                  <Badge variant={getRoleBadgeVariant()} className="text-xs capitalize">
                    {user.role}
                  </Badge>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{user.firstName} {user.lastName}</span>
                  <span className="text-xs text-muted-foreground font-normal">{user.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
