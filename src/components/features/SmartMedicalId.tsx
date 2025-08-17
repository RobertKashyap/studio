"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateMedicalProfile } from '@/ai/flows/smart-medical-id-profile';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, Stethoscope } from 'lucide-react';

const medicalProfileSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  age: z.coerce.number().min(0, { message: "Age must be a positive number." }),
  gender: z.string().min(1, { message: "Gender is required." }),
  medicalHistory: z.string().min(10, { message: "Medical history must be at least 10 characters." }),
  currentMedications: z.string().min(2, { message: "Enter medications or 'None'." }),
  lifestyle: z.string().min(10, { message: "Lifestyle details must be at least 10 characters." }),
});

type MedicalProfileInput = z.infer<typeof medicalProfileSchema>;
type MedicalProfileOutput = {
  summary: string;
  recommendations: string;
};

export function SmartMedicalId() {
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState<MedicalProfileOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<MedicalProfileInput>({
    resolver: zodResolver(medicalProfileSchema),
    defaultValues: {
      name: "",
      age: "" as any,
      gender: "",
      medicalHistory: "",
      currentMedications: "",
      lifestyle: "",
    },
  });

  async function onSubmit(values: MedicalProfileInput) {
    setIsLoading(true);
    setProfile(null);
    setError(null);
    try {
      const result = await generateMedicalProfile(values);
      setProfile(result);
    } catch (e) {
      setError("Failed to generate medical profile. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create Your Medical ID</CardTitle>
          <CardDescription>Fill in your details to generate an AI-powered health summary.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="age" render={({ field }) => (
                  <FormItem><FormLabel>Age</FormLabel><FormControl><Input type="number" placeholder="35" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="gender" render={({ field }) => (
                <FormItem><FormLabel>Gender</FormLabel><FormControl><Input placeholder="Male / Female / Other" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="medicalHistory" render={({ field }) => (
                <FormItem><FormLabel>Medical History</FormLabel><FormControl><Textarea placeholder="e.g., Asthma since childhood, no major surgeries." {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="currentMedications" render={({ field }) => (
                <FormItem><FormLabel>Current Medications</FormLabel><FormControl><Textarea placeholder="e.g., Albuterol inhaler as needed, or None." {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="lifestyle" render={({ field }) => (
                <FormItem><FormLabel>Lifestyle</FormLabel><FormControl><Textarea placeholder="e.g., Sedentary job, walks 3 times a week, balanced diet." {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
                {isLoading ? 'Generating...' : 'Generate Profile'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="space-y-8">
        {isLoading && (
          <>
            <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><div className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /></div></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><div className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /></div></CardContent></Card>
          </>
        )}
        {error && <Card className="border-destructive"><CardHeader><CardTitle className="text-destructive">Error</CardTitle></CardHeader><CardContent><p>{error}</p></CardContent></Card>}
        {profile && (
          <>
            <Card className="bg-primary/5">
              <CardHeader>
                <CardTitle className="font-headline text-3xl flex items-center"><Stethoscope className="mr-3 h-8 w-8 text-primary" /> Health Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base">{profile.summary}</p>
              </CardContent>
            </Card>
            <Card className="bg-accent/10">
              <CardHeader>
                <CardTitle className="font-headline text-3xl flex items-center"><Lightbulb className="mr-3 h-8 w-8 text-accent-foreground" /> Lifestyle Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base">{profile.recommendations}</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
