import { useState } from "react";
import { Link } from "wouter";
import { useListKits, useDeleteKit, getListKitsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Search, Youtube, FileText, Clock, Trash2, BookOpen, ExternalLink
} from "lucide-react";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function KitsList() {
  const [search, setSearch] = useState("");
  const { data: kits, isLoading } = useListKits();
  const deleteKit = useDeleteKit();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const filteredKits = kits ? kits.filter(kit => 
    kit.title.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to kit detail
    deleteKit.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Kit deleted" });
        queryClient.invalidateQueries({ queryKey: getListKitsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Study Kits</h1>
          <p className="text-muted-foreground mt-2 text-lg">All your generated educational materials.</p>
        </div>
        <div className="w-full md:w-72 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search kits..." 
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-kits"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredKits.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredKits.map((kit) => (
            <Link key={kit.id} href={`/kits/${kit.id}`}>
              <Card className="h-full flex flex-col hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group group-hover:bg-primary/5" data-testid={`card-kit-${kit.id}`}>
                <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="flex items-center gap-1 bg-background shadow-sm">
                      {kit.sourceType === 'youtube' ? <Youtube className="h-3 w-3 text-red-500" /> : <FileText className="h-3 w-3 text-blue-500" />}
                      <span className="capitalize">{kit.sourceType}</span>
                    </Badge>
                    <Badge 
                      variant={kit.status === 'completed' ? 'default' : kit.status === 'failed' ? 'destructive' : 'secondary'}
                      className={kit.status === 'completed' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : ''}
                    >
                      {kit.status === 'pending' || kit.status === 'processing' ? (
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3 animate-spin" /> Processing</span>
                      ) : kit.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl mt-3 line-clamp-2 group-hover:text-primary transition-colors">{kit.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 flex-1 flex flex-col">
                  <div className="text-sm text-muted-foreground flex-1">
                    {kit.summary ? (
                      <p className="line-clamp-3">{kit.summary.replace(/[*#-]/g, '')}</p>
                    ) : (
                      <p className="italic opacity-50">No summary available yet.</p>
                    )}
                  </div>
                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div className="text-xs font-medium text-muted-foreground">
                      {format(new Date(kit.createdAt), "MMM d, yyyy")}
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 z-10 relative"
                            onClick={(e) => e.stopPropagation()}
                            data-testid={`btn-delete-kit-${kit.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this kit?</AlertDialogTitle>
                            <AlertDialogDescription>
                              "{kit.title}" will be permanently removed.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={(e) => handleDelete(kit.id, e as any)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      
                      <div className="h-8 w-8 flex items-center justify-center rounded-md bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/10">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-2xl font-bold mb-2">No kits found</h2>
          {search ? (
            <p className="text-muted-foreground mb-6">No kits match your search "{search}".</p>
          ) : (
            <p className="text-muted-foreground mb-6">You haven't generated any study kits yet.</p>
          )}
          <Link href="/new">
            <Button size="lg">Create New Kit</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
