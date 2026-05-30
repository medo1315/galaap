import { useState } from "react";
import { Link, useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { useSubmitConsultationRequest } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

const step1Schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(8, "Valid phone is required"),
  email: z.string().email("Valid email is required"),
  city: z.string().min(2, "City is required"),
});

const step2Schema = z.object({
  designType: z.string().min(1, "Please select a design style"),
  apartmentArea: z.coerce.number().min(10, "Area must be at least 10 sqm").optional().or(z.literal('')),
  numberOfRooms: z.coerce.number().min(1).optional().or(z.literal('')),
  budget: z.coerce.number().min(1000, "Minimum budget is 1000").optional().or(z.literal('')),
  description: z.string().min(10, "Please provide some details about your project"),
});

const fullSchema = step1Schema.merge(step2Schema);

export default function Consultation() {
  const [step, setStep] = useState(1);
  const [, setLocation] = useLocation();

  const form = useForm<z.infer<typeof fullSchema>>({
    resolver: zodResolver(step === 1 ? step1Schema : fullSchema),
    defaultValues: {
      name: "", phone: "", email: "", city: "",
      designType: "", apartmentArea: undefined, numberOfRooms: undefined, budget: undefined, description: ""
    },
    mode: "onChange"
  });

  const submitMutation = useSubmitConsultationRequest();

  const onNext = async () => {
    const valid = await form.trigger(["name", "phone", "email", "city"]);
    if (valid) setStep(2);
  };

  const onSubmit = (data: z.infer<typeof fullSchema>) => {
    submitMutation.mutate(
      { 
        data: {
          ...data,
          apartmentArea: data.apartmentArea || undefined,
          numberOfRooms: data.numberOfRooms || undefined,
          budget: data.budget || undefined,
        }
      },
      {
        onSuccess: () => setStep(3)
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden lg:flex w-1/3 bg-secondary relative overflow-hidden flex-col justify-between p-12 text-secondary-foreground">
        <div className="absolute inset-0 bg-[url('/images/gallery-1.png')] opacity-20 bg-cover bg-center mix-blend-overlay" />
        <div className="relative z-10">
          <Link href="/" className="font-serif text-2xl font-medium tracking-tight hover:text-primary transition-colors">
            Maison Élite
          </Link>
        </div>
        <div className="relative z-10 max-w-sm">
          <h2 className="font-serif text-4xl mb-6">Begin Your Journey</h2>
          <p className="text-secondary-foreground/70 leading-relaxed mb-8">
            Tell us about your space. Our principal designers review every inquiry personally to ensure we can deliver the extraordinary results you expect.
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 text-sm font-medium uppercase tracking-widest text-primary">
              <span className={step >= 1 ? "opacity-100" : "opacity-30"}>01. Contact</span>
              <span className="text-secondary-foreground/20">—</span>
              <span className={step >= 2 ? "opacity-100" : "opacity-30"}>02. Project</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-2/3 flex flex-col justify-center px-6 py-24 md:px-24">
        <div className="max-w-xl w-full mx-auto">
          <AnimatePresence mode="wait">
            {step === 3 ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-6"
              >
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
                  <CheckCircle2 className="w-10 h-10 text-primary" />
                </div>
                <h2 className="font-serif text-4xl text-foreground">Inquiry Received</h2>
                <p className="text-muted-foreground text-lg">
                  Thank you for reaching out. A member of our design team will contact you within 48 hours to discuss your project.
                </p>
                <Button asChild className="mt-8 rounded-sm uppercase tracking-widest font-medium h-12 px-8">
                  <Link href="/">Return Home</Link>
                </Button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-12 lg:hidden">
                  <h2 className="font-serif text-4xl mb-4">Book Consultation</h2>
                  <p className="text-muted-foreground">Step {step} of 2</p>
                </div>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {step === 1 && (
                      <div className="space-y-6">
                        <FormField control={form.control} name="name" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Full Name</FormLabel>
                            <FormControl><Input placeholder="Jane Doe" className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Email</FormLabel>
                              <FormControl><Input placeholder="jane@example.com" type="email" className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          
                          <FormField control={form.control} name="phone" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Phone</FormLabel>
                              <FormControl><Input placeholder="+971 50 000 0000" className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>

                        <FormField control={form.control} name="city" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">City</FormLabel>
                            <FormControl><Input placeholder="Dubai" className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        
                        <div className="pt-8 flex justify-end">
                          <Button type="button" onClick={onNext} className="h-14 px-8 rounded-sm uppercase tracking-widest font-medium">
                            Continue <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-6">
                        <FormField control={form.control} name="designType" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Preferred Style</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-14 rounded-sm bg-transparent">
                                  <SelectValue placeholder="Select a style" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="modern">Modern</SelectItem>
                                <SelectItem value="classic">Classic</SelectItem>
                                <SelectItem value="neo_classical">Neo-Classical</SelectItem>
                                <SelectItem value="minimal">Minimalist</SelectItem>
                                <SelectItem value="luxury">Ultra Luxury</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )} />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <FormField control={form.control} name="apartmentArea" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Area (m²)</FormLabel>
                              <FormControl><Input type="number" placeholder="250" className="h-14 rounded-sm bg-transparent" {...field} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          
                          <FormField control={form.control} name="numberOfRooms" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Rooms</FormLabel>
                              <FormControl><Input type="number" placeholder="4" className="h-14 rounded-sm bg-transparent" {...field} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />

                          <FormField control={form.control} name="budget" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Budget (USD)</FormLabel>
                              <FormControl><Input type="number" placeholder="50000" className="h-14 rounded-sm bg-transparent" {...field} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>

                        <FormField control={form.control} name="description" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">Project Details</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Tell us about your vision, specific requirements, or current state of the property..." 
                                className="min-h-[150px] rounded-sm bg-transparent resize-none" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />

                        <div className="pt-8 flex justify-between">
                          <Button type="button" variant="ghost" onClick={() => setStep(1)} className="uppercase tracking-widest font-medium">
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back
                          </Button>
                          <Button 
                            type="submit" 
                            disabled={submitMutation.isPending}
                            className="h-14 px-8 rounded-sm uppercase tracking-widest font-medium"
                          >
                            {submitMutation.isPending ? "Submitting..." : "Submit Inquiry"}
                          </Button>
                        </div>
                      </div>
                    )}
                  </form>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
