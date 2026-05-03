import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateKit, getListKitsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Youtube, FileText, Sparkles, Loader2, Upload, X, FileCheck2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url,
).toString();

const youtubeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  sourceUrl: z.string().url("Must be a valid URL").regex(/youtube\.com|youtu\.be/, "Must be a YouTube link"),
});

const pdfSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  pdfText: z.string().min(50, "Please provide at least 50 characters of text to summarize"),
});

export default function NewKit() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"youtube" | "pdf">("youtube");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createKit = useCreateKit();

  const ytForm = useForm<z.infer<typeof youtubeSchema>>({
    resolver: zodResolver(youtubeSchema),
    defaultValues: { title: "", sourceUrl: "" },
  });

  const pdfForm = useForm<z.infer<typeof pdfSchema>>({
    resolver: zodResolver(pdfSchema),
    defaultValues: { title: "", pdfText: "" },
  });

  async function extractTextFromFile(file: File): Promise<string> {
    if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      return await file.text();
    }

    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const pages: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ");
        pages.push(pageText);
      }
      return pages.join("\n\n");
    }

    throw new Error("Unsupported file type. Please upload a PDF or TXT file.");
  }

  const handleFile = useCallback(async (file: File) => {
    if (!file) return;
    setIsExtracting(true);
    try {
      const text = await extractTextFromFile(file);
      if (text.trim().length < 50) {
        toast({ title: "File too short", description: "The file doesn't contain enough text to generate a kit.", variant: "destructive" });
        return;
      }
      pdfForm.setValue("pdfText", text.trim(), { shouldValidate: true });
      setUploadedFileName(file.name);
      if (!pdfForm.getValues("title")) {
        const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        pdfForm.setValue("title", nameWithoutExt, { shouldValidate: true });
      }
      toast({ title: "File loaded!", description: `Extracted text from "${file.name}".` });
    } catch (err) {
      toast({ title: "Failed to read file", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setIsExtracting(false);
    }
  }, [pdfForm, toast]);

  function onSubmitYoutube(values: z.infer<typeof youtubeSchema>) {
    createKit.mutate({
      data: {
        title: values.title,
        sourceType: "youtube",
        sourceUrl: values.sourceUrl,
      }
    }, {
      onSuccess: (kit) => {
        toast({ title: "Kit generated!", description: "Your study material is being prepared." });
        queryClient.invalidateQueries({ queryKey: getListKitsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        setLocation(`/kits/${kit.id}`);
      },
      onError: (error) => {
        toast({ title: "Failed to create kit", description: error.error || "An unknown error occurred", variant: "destructive" });
      }
    });
  }

  function onSubmitPdf(values: z.infer<typeof pdfSchema>) {
    createKit.mutate({
      data: {
        title: values.title,
        sourceType: "pdf",
        pdfText: values.pdfText,
      }
    }, {
      onSuccess: (kit) => {
        toast({ title: "Kit generated!", description: "Your study material is being prepared." });
        queryClient.invalidateQueries({ queryKey: getListKitsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        setLocation(`/kits/${kit.id}`);
      },
      onError: (error) => {
        toast({ title: "Failed to create kit", description: error.error || "An unknown error occurred", variant: "destructive" });
      }
    });
  }

  function clearFile() {
    setUploadedFileName(null);
    pdfForm.setValue("pdfText", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Generate New Kit</h1>
        <p className="text-muted-foreground mt-2 text-lg">Convert content into an interactive study experience.</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "youtube" | "pdf")} className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-14 mb-8">
          <TabsTrigger value="youtube" className="text-base" data-testid="tab-youtube">
            <Youtube className="mr-2 h-5 w-5 text-red-500" />
            YouTube Video
          </TabsTrigger>
          <TabsTrigger value="pdf" className="text-base" data-testid="tab-pdf">
            <FileText className="mr-2 h-5 w-5 text-blue-500" />
            PDF / Text Note
          </TabsTrigger>
        </TabsList>

        <TabsContent value="youtube">
          <Card className="border-primary/20 shadow-sm">
            <CardHeader>
              <CardTitle>Video Lesson to Success Kit</CardTitle>
              <CardDescription>Paste a YouTube URL to extract notes, MCQs, and Urdu translations.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...ytForm}>
                <form onSubmit={ytForm.handleSubmit(onSubmitYoutube)} className="space-y-6">
                  <FormField
                    control={ytForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">Kit Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Physics Chapter 3: Motion" className="h-12" data-testid="input-yt-title" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={ytForm.control}
                    name="sourceUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">YouTube URL</FormLabel>
                        <FormControl>
                          <Input placeholder="https://youtube.com/watch?v=..." className="h-12" data-testid="input-yt-url" {...field} />
                        </FormControl>
                        <FormDescription>Must be a public video with captions available.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" size="lg" className="w-full h-14 text-lg font-semibold" disabled={createKit.isPending} data-testid="button-submit-yt">
                    {createKit.isPending ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Analyzing Video...</>
                    ) : (
                      <><Sparkles className="mr-2 h-5 w-5" /> Generate Success Kit</>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pdf">
          <Card className="border-primary/20 shadow-sm">
            <CardHeader>
              <CardTitle>Document to Success Kit</CardTitle>
              <CardDescription>Upload a PDF or text file, or paste your content directly below.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...pdfForm}>
                <form onSubmit={pdfForm.handleSubmit(onSubmitPdf)} className="space-y-6">
                  <FormField
                    control={pdfForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">Kit Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Biology Notes: Cell Structure" className="h-12" data-testid="input-pdf-title" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* File Upload Zone */}
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Upload File</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.txt,application/pdf,text/plain"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                      }}
                    />

                    {uploadedFileName ? (
                      <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-primary/40 bg-primary/5">
                        <FileCheck2 className="h-6 w-6 text-primary shrink-0" />
                        <span className="text-sm font-medium flex-1 truncate">{uploadedFileName}</span>
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={clearFile}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        className={`relative flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed transition-colors cursor-pointer ${
                          isDragging ? "border-primary bg-primary/10" : "border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/40"
                        }`}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          const file = e.dataTransfer.files?.[0];
                          if (file) handleFile(file);
                        }}
                      >
                        {isExtracting ? (
                          <>
                            <Loader2 className="h-8 w-8 text-primary animate-spin" />
                            <p className="text-sm text-muted-foreground">Extracting text from file…</p>
                          </>
                        ) : (
                          <>
                            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                              <Upload className="h-6 w-6 text-primary" />
                            </div>
                            <div className="text-center">
                              <p className="text-sm font-medium">Drop your file here or <span className="text-primary underline underline-offset-2">browse</span></p>
                              <p className="text-xs text-muted-foreground mt-1">Supports PDF and TXT files</p>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="relative flex items-center gap-3">
                    <div className="flex-1 border-t border-muted-foreground/20" />
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">or paste text</span>
                    <div className="flex-1 border-t border-muted-foreground/20" />
                  </div>

                  <FormField
                    control={pdfForm.control}
                    name="pdfText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base">Content Text</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Paste your notes or document text here..."
                            className="min-h-[200px] resize-y"
                            data-testid="input-pdf-text"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          {field.value.length > 0 ? `${field.value.length.toLocaleString()} characters` : "Minimum 50 characters required"}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" size="lg" className="w-full h-14 text-lg font-semibold" disabled={createKit.isPending || isExtracting} data-testid="button-submit-pdf">
                    {createKit.isPending ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing Text...</>
                    ) : (
                      <><Sparkles className="mr-2 h-5 w-5" /> Generate Success Kit</>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
