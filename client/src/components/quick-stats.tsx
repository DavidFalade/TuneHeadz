import { type UserStats } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QuickStatsProps {
  stats: UserStats;
}

export default function QuickStats({ stats }: QuickStatsProps) {
  return (
    <Card data-testid="card-user-stats">
      <CardHeader>
        <CardTitle>Your Stats</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Albums rated</span>
            <span className="font-medium text-foreground" data-testid="text-albums-rated">
              {stats.albumsRated}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Reviews written</span>
            <span className="font-medium text-foreground" data-testid="text-reviews-written">
              {stats.reviewsWritten}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Following</span>
            <span className="font-medium text-foreground" data-testid="text-following">
              {stats.following}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Followers</span>
            <span className="font-medium text-foreground" data-testid="text-followers">
              {stats.followers}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
