"use client";

import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { PlusCircle, Pill, CalendarIcon, Trash2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const medicineSchema = z.object({
  name: z.string().min(2, { message: "Medicine name is required." }),
  dosage: z.string().min(1, { message: "Dosage is required." }),
  frequency: z.string().min(1, { message: "Frequency is required." }),
  refillDate: z.date({ required_error: "A refill date is required." }),
});

type Medicine = z.infer<typeof medicineSchema> & { id: string };

export function MedicineReminder() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof medicineSchema>>({
    resolver: zodResolver(medicineSchema),
    defaultValues: { name: "", dosage: "", frequency: "" },
  });

  function onSubmit(values: z.infer<typeof medicineSchema>) {
    setMedicines([...medicines, { ...values, id: crypto.randomUUID() }]);
    form.reset();
    setIsDialogOpen(false);
  }

  function deleteMedicine(id: string) {
    setMedicines(medicines.filter(med => med.id !== id));
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="font-headline text-3xl">Medicine Reminders</CardTitle>
          <CardDescription>Keep track of your medications and refill dates.</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg"><PlusCircle className="mr-2" /> Add Medicine</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline text-2xl">Add New Medicine</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Medicine Name</FormLabel><FormControl><Input placeholder="e.g., Atorvastatin" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="dosage" render={({ field }) => (
                  <FormItem><FormLabel>Dosage</FormLabel><FormControl><Input placeholder="e.g., 20mg" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="frequency" render={({ field }) => (
                  <FormItem><FormLabel>Frequency</FormLabel><FormControl><Input placeholder="e.g., Once a day" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="refillDate" render={({ field }) => (
                  <FormItem className="flex flex-col"><FormLabel>Next Refill Date</FormLabel>
                    <Popover><PopoverTrigger asChild>
                      <FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? (format(field.value, "PPP")) : (<span>Pick a date</span>)}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button></FormControl>
                    </PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date()} initialFocus />
                    </PopoverContent></Popover>
                  <FormMessage /></FormItem>
                )} />
                <Button type="submit" className="w-full">Add Reminder</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {medicines.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Pill className="mx-auto h-12 w-12 mb-4" />
            <p className="font-bold">No medicine reminders yet.</p>
            <p>Click "Add Medicine" to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {medicines.map(med => (
              <Card key={med.id} className="flex flex-col justify-between shadow-md hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="font-headline text-2xl">{med.name}</span>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => deleteMedicine(med.id)}>
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </CardTitle>
                  <CardDescription>{med.dosage}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center text-sm">
                    <Clock className="mr-2 h-4 w-4 text-primary" />
                    <span>{med.frequency}</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <div className="flex items-center text-sm font-semibold text-accent-foreground p-2 bg-accent/20 rounded-md w-full">
                    <CalendarIcon className="mr-2 h-4 w-4 text-accent" />
                    <span>Refill on: {format(med.refillDate, "PPP")}</span>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
