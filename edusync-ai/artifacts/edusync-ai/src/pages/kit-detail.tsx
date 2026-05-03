import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useGetKit, useDeleteKit, getListKitsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, FileText, Youtube, Clock, CheckCircle2, 
  AlertCircle, Languages, ListChecks, FileQuestion, Trash2, Sparkles
} from "lucide-react";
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
import { format } from "date-fns";

export default function KitDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: kit, isLoading, isError } = useGetKit(id, {
    query: {
      enabled: !!id && !isNaN(id),
      refetchInterval: (query) => {
        const data = query.state.data;
        return (data?.status === "pending" || data?.status === "processing") ? 2000 : false;
      }
    }
  });

  const deleteKit = useDeleteKit();

  const handleDelete = () => {
    deleteKit.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Kit deleted", description: "The study kit has been removed." });
        queryClient.invalidateQueries({ queryKey: getListKitsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        setLocation("/kits");
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to delete the kit.", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-12 w-2/3" />
        <div className="flex gap-4">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="h-96 w-full mt-8" />
      </div>
    );
  }

  if (isError || !kit) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Kit not found</h2>
        <p className="text-muted-foreground mb-6">The study kit you are looking for does not exist or an error occurred.</p>
        <Link href="/kits">
          <Button>Back to My Kits</Button>
        </Link>
      </div>
    );
  }

  const isProcessing = kit.status === "pending" || kit.status === "processing";
  const isFailed = kit.status === "failed";
  
  let mcqs = [];
  if (kit.mcqs) {
    try {
      mcqs = JSON.parse(kit.mcqs);
    } catch (e) {
      console.error("Failed to parse MCQs", e);
    }
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div>
        <Link href="/kits">
          <Button variant="ghost" size="sm" className="mb-4 -ml-3 text-muted-foreground" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to kits
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="outline" className="flex items-center gap-1 px-2 py-1">
                {kit.sourceType === 'youtube' ? <Youtube className="h-3 w-3 text-red-500" /> : <FileText className="h-3 w-3 text-blue-500" />}
                {kit.sourceType === 'youtube' ? 'YouTube' : 'Document'}
              </Badge>
              <Badge 
                variant={kit.status === 'completed' ? 'default' : kit.status === 'failed' ? 'destructive' : 'secondary'}
                className={kit.status === 'completed' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : ''}
              >
                {isProcessing ? (
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3 animate-spin" /> Processing</span>
                ) : kit.status}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {format(new Date(kit.createdAt), "MMM d, yyyy")}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">{kit.title}</h1>
            {kit.sourceUrl && (
              <a href={kit.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm mt-2 inline-flex items-center gap-1">
                View Original Source
              </a>
            )}
          </div>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive hover:text-destructive-foreground">
                <Trash2 className="h-4 w-4 mr-2" /> Delete Kit
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your study kit
                  and remove the data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                  Yes, delete kit
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {isProcessing && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
              <div className="h-16 w-16 bg-primary rounded-full flex items-center justify-center relative z-10">
                <Sparkles className="h-8 w-8 text-primary-foreground animate-pulse" />
              </div>
            </div>
            <h3 className="text-xl font-bold mb-2">Our AI is working its magic...</h3>
            <p className="text-muted-foreground max-w-md">
              We are analyzing your content to create a comprehensive study kit including summaries, quiz questions, and Urdu translations. This usually takes 30-60 seconds.
            </p>
          </CardContent>
        </Card>
      )}

      {isFailed && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="h-16 w-16 text-destructive mb-6" />
            <h3 className="text-xl font-bold mb-2">Failed to generate kit</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              We encountered an error while processing your content. The source might be too long, inaccessible, or in an unsupported format.
            </p>
            <Button onClick={() => setLocation("/new")}>Try Again with New Source</Button>
          </CardContent>
        </Card>
      )}

      {kit.status === "completed" && (
        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="grid grid-cols-4 h-14 mb-8">
            <TabsTrigger value="summary" className="text-sm sm:text-base"><ListChecks className="mr-2 h-4 w-4 hidden sm:block" /> Summary</TabsTrigger>
            <TabsTrigger value="mcqs" className="text-sm sm:text-base"><FileQuestion className="mr-2 h-4 w-4 hidden sm:block" /> MCQs</TabsTrigger>
            <TabsTrigger value="urdu" className="text-sm sm:text-base"><Languages className="mr-2 h-4 w-4 hidden sm:block" /> Urdu / اردو</TabsTrigger>
            <TabsTrigger value="roman" className="text-sm sm:text-base"><Languages className="mr-2 h-4 w-4 hidden sm:block" /> Roman Urdu</TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <Card>
              <CardHeader>
                <CardTitle>Key Concepts & Summary</CardTitle>
                <CardDescription>Core ideas extracted from the source material.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="prose prose-stone dark:prose-invert max-w-none">
                  {kit.summary ? (
                    kit.summary.split('\n').map((paragraph, idx) => {
                      if (paragraph.trim().startsWith('- ') || paragraph.trim().startsWith('* ')) {
                        return <ul key={idx} className="my-2"><li className="ml-4">{paragraph.substring(2)}</li></ul>;
                      }
                      if (paragraph.trim().match(/^\d+\./)) {
                        return <div key={idx} className="font-semibold mt-4 mb-2">{paragraph}</div>;
                      }
                      if (paragraph.trim()) {
                        return <p key={idx} className="mb-4">{paragraph}</p>;
                      }
                      return null;
                    })
                  ) : (
                    <p className="text-muted-foreground italic">No summary available.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mcqs" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Practice Quiz</h3>
              <Badge variant="outline" className="bg-background">{mcqs.length} Questions</Badge>
            </div>
            
            {mcqs.length > 0 ? (
              <div className="grid gap-6">
                {mcqs.map((mcq: any, idx: number) => (
                  <MCQCard key={idx} mcq={mcq} index={idx + 1} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No MCQs available for this kit.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="urdu" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-urdu text-right" dir="rtl">اردو ترجمہ</CardTitle>
                <CardDescription className="text-right" dir="rtl">اسباق کا اردو میں خلاصہ</CardDescription>
              </CardHeader>
              <CardContent>
                <div 
                  className="font-urdu text-2xl leading-loose text-right text-foreground max-w-4xl ml-auto" 
                  dir="rtl"
                >
                  {kit.urduTranslation ? (
                    kit.urduTranslation.split('\n').map((paragraph, idx) => (
                      paragraph.trim() ? <p key={idx} className="mb-6">{paragraph}</p> : null
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center text-base font-sans" dir="ltr">Urdu translation not available.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="roman" className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <Card>
              <CardHeader>
                <CardTitle>Roman Urdu Translation</CardTitle>
                <CardDescription>Notes translated to Roman Urdu for easy reading.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="prose prose-stone dark:prose-invert max-w-none text-lg">
                  {kit.romanUrduTranslation ? (
                    kit.romanUrduTranslation.split('\n').map((paragraph, idx) => (
                      paragraph.trim() ? <p key={idx} className="mb-4">{paragraph}</p> : null
                    ))
                  ) : (
                    <p className="text-muted-foreground italic">Roman Urdu translation not available.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function MCQCard({ mcq, index }: { mcq: any, index: number }) {
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (option: string) => {
    if (!revealed) {
      setSelected(option);
      setRevealed(true);
    }
  };

  return (
    <Card className="overflow-hidden border-2 transition-colors data-[revealed=true]:border-primary/20" data-revealed={revealed}>
      <CardHeader className="bg-muted/50 pb-4 border-b">
        <div className="flex items-start gap-4">
          <div className="h-8 w-8 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
            {index}
          </div>
          <CardTitle className="text-lg leading-relaxed">{mcq.question}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-3">
          {mcq.options.map((option: string, idx: number) => {
            const isCorrect = option === mcq.answer;
            const isSelected = option === selected;
            
            let btnClass = "w-full justify-start text-left h-auto py-3 px-4 border text-base font-normal shadow-sm hover:bg-secondary";
            
            if (revealed) {
              if (isCorrect) {
                btnClass = "w-full justify-start text-left h-auto py-3 px-4 border text-base font-medium shadow-sm bg-emerald-100 border-emerald-500 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100 dark:border-emerald-600";
              } else if (isSelected && !isCorrect) {
                btnClass = "w-full justify-start text-left h-auto py-3 px-4 border text-base font-medium shadow-sm bg-destructive/10 border-destructive text-destructive dark:bg-destructive/20";
              } else {
                btnClass = "w-full justify-start text-left h-auto py-3 px-4 border text-base font-normal opacity-50";
              }
            }

            return (
              <Button
                key={idx}
                variant="outline"
                className={btnClass}
                onClick={() => handleSelect(option)}
                disabled={revealed && !isSelected && !isCorrect}
              >
                <span className="mr-3 text-muted-foreground w-6 font-mono text-sm">{String.fromCharCode(65 + idx)}.</span>
                <span className="flex-1 whitespace-normal break-words">{option}</span>
                {revealed && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600 ml-2 shrink-0" />}
              </Button>
            );
          })}
        </div>

        {revealed && mcq.explanation && (
          <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/20 animate-in fade-in slide-in-from-top-2">
            <h4 className="font-semibold text-primary mb-1 flex items-center gap-2">
              <Sparkles className="h-4 w-4" /> Explanation
            </h4>
            <p className="text-muted-foreground text-sm leading-relaxed">{mcq.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
