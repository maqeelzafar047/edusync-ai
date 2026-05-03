import { useGetStats, useListKits } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, FileText, Youtube, CheckCircle2, Clock, PlusCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStats();
  const { data: kits, isLoading: kitsLoading } = useListKits();

  const recentKits = kits ? [...kits].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5) : [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Assalamu Alaikum, Student</h1>
        <p className="text-muted-foreground mt-2 text-lg">Ready to accelerate your learning today?</p>
      </div>

      {statsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-[60px]" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Kits</CardTitle>
              <BookOpen className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary" data-testid="stats-total-kits">{stats.totalKits}</div>
              <p className="text-xs text-muted-foreground mt-1">Generated success kits</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stats-completed-kits">{stats.completedKits}</div>
              <p className="text-xs text-muted-foreground mt-1">Ready to study</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">YouTube Sources</CardTitle>
              <Youtube className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stats-youtube-sources">{stats.youtubeSources}</div>
              <p className="text-xs text-muted-foreground mt-1">Video lessons</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">PDF Sources</CardTitle>
              <FileText className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="stats-pdf-sources">{stats.pdfSources}</div>
              <p className="text-xs text-muted-foreground mt-1">Document notes</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Recent Study Kits</h2>
          <Link href="/kits">
            <div className="text-sm text-primary hover:underline cursor-pointer" data-testid="link-view-all">
              View all kits &rarr;
            </div>
          </Link>
        </div>

        {kitsLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : recentKits.length > 0 ? (
          <div className="grid gap-3">
            {recentKits.map((kit) => (
              <Link key={kit.id} href={`/kits/${kit.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer group" data-testid={`card-recent-kit-${kit.id}`}>
                  <CardContent className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${kit.sourceType === 'youtube' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'}`}>
                        {kit.sourceType === 'youtube' ? <Youtube className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{kit.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(kit.createdAt), "MMM d, yyyy")} • {kit.sourceType === 'youtube' ? 'Video Lesson' : 'Document'}
                        </p>
                      </div>
                    </div>
                    <Badge 
                      variant={kit.status === 'completed' ? 'default' : kit.status === 'failed' ? 'destructive' : 'secondary'}
                      className={kit.status === 'completed' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : ''}
                    >
                      {kit.status === 'pending' || kit.status === 'processing' ? (
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3 animate-spin" /> Processing</span>
                      ) : kit.status}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="border-dashed border-2 bg-secondary/30">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                <BookOpen className="h-6 w-6" />
              </div>
              <CardTitle className="mb-2">No kits generated yet</CardTitle>
              <CardDescription className="mb-6 max-w-md">
                Create your first Student Success Kit by uploading a PDF document or providing a YouTube video link. We'll generate summaries, MCQs, and Urdu translations for you.
              </CardDescription>
              <Link href="/new">
                <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 cursor-pointer" data-testid="button-create-first-kit">
                  <PlusCircle className="h-4 w-4" />
                  Create First Kit
                </div>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
