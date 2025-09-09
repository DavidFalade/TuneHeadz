import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock } from "lucide-react";

// Mock data for recent activity
const mockRecentActivity = [
  {
    id: "1",
    user: {
      id: "user-1",
      name: "Emma Wilson",
      profileImageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=32&h=32",
    },
    action: "rated",
    target: "Folklore",
    timeAgo: "5 minutes ago",
  },
  {
    id: "2", 
    user: {
      id: "user-2",
      name: "James Rodriguez",
      profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=32&h=32",
    },
    action: "added to capsule",
    target: "",
    timeAgo: "12 minutes ago",
  },
  {
    id: "3",
    user: {
      id: "user-3", 
      name: "Lisa Chen",
      profileImageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b601?ixlib=rb-4.0.3&auto=format&fit=crop&w=32&h=32",
    },
    action: "started following you",
    target: "",
    timeAgo: "1 hour ago",
  },
];

export default function RecentActivity() {
  return (
    <Card data-testid="card-recent-activity">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockRecentActivity.map((activity) => (
            <div key={activity.id} className="flex items-center space-x-3" data-testid={`activity-item-${activity.id}`}>
              <Link href={`/profile/${activity.user.id}`}>
                <Avatar className="w-8 h-8 hover-elevate">
                  <AvatarImage 
                    src={activity.user.profileImageUrl} 
                    alt={`${activity.user.name} avatar`}
                  />
                  <AvatarFallback>
                    {activity.user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground truncate">
                  <Link href={`/profile/${activity.user.id}`}>
                    <span className="font-medium hover:text-accent transition-colors" data-testid={`text-activity-user-${activity.id}`}>
                      {activity.user.name.split(' ')[0]}
                    </span>
                  </Link>
                  <span className="ml-1">{activity.action}</span>
                  {activity.target && (
                    <span className="font-medium ml-1" data-testid={`text-activity-target-${activity.id}`}>
                      {activity.target}
                    </span>
                  )}
                </p>
                <div className="flex items-center text-xs text-muted-foreground">
                  <Clock className="h-3 w-3 mr-1" />
                  <span data-testid={`text-activity-time-${activity.id}`}>
                    {activity.timeAgo}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
