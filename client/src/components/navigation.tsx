import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { type AlbumWithArtist } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Music, Search, Bell, Home, Compass, User, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Navigation() {
  const [location] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: searchResults } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/search/albums", { q: searchQuery }],
    retry: false,
    enabled: !!searchQuery && searchQuery.length > 2,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/discover?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  const isActiveRoute = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Main Navigation */}
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
              <Music className="text-accent text-xl" />
              <span className="text-xl font-bold text-primary">TuneHeadz</span>
            </Link>
            
            {isAuthenticated && (
              <div className="hidden md:flex space-x-6">
                <Link 
                  href="/" 
                  className={`font-medium transition-colors hover:text-accent ${
                    isActiveRoute("/") ? "text-foreground" : "text-muted-foreground"
                  }`}
                  data-testid="link-nav-home"
                >
                  <div className="flex items-center space-x-1">
                    <Home className="h-4 w-4" />
                    <span>Home</span>
                  </div>
                </Link>
                <Link 
                  href="/discover" 
                  className={`font-medium transition-colors hover:text-accent ${
                    isActiveRoute("/discover") ? "text-foreground" : "text-muted-foreground"
                  }`}
                  data-testid="link-nav-discover"
                >
                  <div className="flex items-center space-x-1">
                    <Compass className="h-4 w-4" />
                    <span>Discover</span>
                  </div>
                </Link>
              </div>
            )}
          </div>
          
          {/* Search and User Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated && (
              <>
                {/* Search */}
                <div className="relative hidden sm:block">
                  <form onSubmit={handleSearch}>
                    <Input 
                      type="search" 
                      placeholder="Search music..." 
                      className="w-64 pr-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="input-nav-search"
                    />
                    <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  </form>
                </div>

                {/* Theme Toggle */}
                <ThemeToggle />

                {/* Notifications */}
                <Button variant="ghost" size="icon" data-testid="button-notifications">
                  <Bell className="h-5 w-5" />
                </Button>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="button-user-menu">
                      <Avatar className="h-8 w-8">
                        <AvatarImage 
                          src={user?.profileImageUrl || undefined} 
                          alt={`${user?.firstName || user?.email} avatar`}
                        />
                        <AvatarFallback>
                          {user?.firstName ? user.firstName[0] : user?.email?.[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <div className="flex items-center justify-start gap-2 p-2">
                      <div className="flex flex-col space-y-1 leading-none">
                        {user?.firstName && user?.lastName ? (
                          <p className="font-medium" data-testid="text-user-name">
                            {user.firstName} {user.lastName}
                          </p>
                        ) : null}
                        <p className="w-[200px] truncate text-sm text-muted-foreground" data-testid="text-user-email">
                          {user?.email}
                        </p>
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={`/profile/${user?.id}`} className="flex items-center space-x-2 w-full" data-testid="link-profile">
                        <User className="h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <a href="/api/logout" className="flex items-center space-x-2 w-full" data-testid="link-logout">
                        <LogOut className="h-4 w-4" />
                        <span>Sign out</span>
                      </a>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}

            {!isAuthenticated && (
              <Button asChild data-testid="button-nav-login">
                <a href="/api/login">Sign In</a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
