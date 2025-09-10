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
        <div className="grid grid-cols-3 items-center h-16">
          {/* Left - Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
              <img 
                src="/tuneheadz-logo.png"
                alt="TuneHeadz" 
                className="h-8 w-auto"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32"><text x="0" y="20" font-family="Arial" font-size="16" font-weight="bold" fill="%23000">TuneHeadz</text></svg>';
                }}
              />
            </Link>
          </div>
          
          {/* Center - Navigation */}
          <div className="flex justify-center">
            <div className="hidden md:flex items-center space-x-8">
              {!isAuthenticated ? (
                <>
                  <Button variant="ghost" asChild data-testid="button-nav-signin">
                    <Link href="/signin">Sign In</Link>
                  </Button>
                  <Button asChild data-testid="button-nav-create-account">
                    <Link href="/signin">Get Started</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Link 
                    href="/discover" 
                    className={`font-medium transition-colors hover:text-accent ${
                      isActiveRoute("/discover") ? "text-foreground" : "text-muted-foreground"
                    }`}
                    data-testid="link-nav-discover"
                  >
                    Discover
                  </Link>
                  <Link 
                    href="/lists" 
                    className={`font-medium transition-colors hover:text-accent ${
                      isActiveRoute("/lists") ? "text-foreground" : "text-muted-foreground"
                    }`}
                    data-testid="link-nav-lists"
                  >
                    Lists
                  </Link>
                  <Link 
                    href="/journal" 
                    className={`font-medium transition-colors hover:text-accent ${
                      isActiveRoute("/journal") ? "text-foreground" : "text-muted-foreground"
                    }`}
                    data-testid="link-nav-journal"
                  >
                    Journal
                  </Link>
                </>
              )}
            </div>
          </div>
          
          {/* Right - Search and User Actions */}
          <div className="flex items-center justify-end space-x-3">
            {/* Search Icon */}
            <Button 
              variant="ghost" 
              size="icon" 
              data-testid="button-search"
              onClick={() => {
                const query = prompt("Search for music...");
                if (query) {
                  window.location.href = `/discover?q=${encodeURIComponent(query)}`;
                }
              }}
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {isAuthenticated && (
              /* User Menu */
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
            )}
          </div>
        </div>
        
        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-border">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {!isAuthenticated ? (
              <div className="flex space-x-2">
                <Button variant="ghost" asChild className="flex-1" data-testid="button-mobile-signin">
                  <Link href="/signin">Sign In</Link>
                </Button>
                <Button asChild className="flex-1" data-testid="button-mobile-create-account">
                  <Link href="/signin">Get Started</Link>
                </Button>
              </div>
            ) : (
              <>
                <Link 
                  href="/discover" 
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActiveRoute("/discover") 
                      ? "bg-accent text-accent-foreground" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  }`}
                  data-testid="link-mobile-discover"
                >
                  Discover
                </Link>
                <Link 
                  href="/lists" 
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActiveRoute("/lists") 
                      ? "bg-accent text-accent-foreground" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  }`}
                  data-testid="link-mobile-lists"
                >
                  Lists
                </Link>
                <Link 
                  href="/journal" 
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActiveRoute("/journal") 
                      ? "bg-accent text-accent-foreground" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  }`}
                  data-testid="link-mobile-journal"
                >
                  Journal
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
