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
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

export default function Consultation() {
  const { t, isRtl } = useLanguage();
  const c = t.consultation;

  const step1Schema = z.object({
    name: z.string().min(2, c.errors.name),
    phone: z.string().min(8, c.errors.phone),
    email: z.string().email(c.errors.email),
    city: z.string().min(2, c.errors.city),
  });

  const step2Schema = z.object({
    designType: z.string().min(1, c.errors.style),
    apartmentArea: z.coerce.number().min(10, c.errors.area).optional().or(z.literal('')),
    numberOfRooms: z.coerce.number().min(1).optional().or(z.literal('')),
    budget: z.coerce.number().min(1000, c.errors.budget).optional().or(z.literal('')),
    description: z.string().min(10, c.errors.description),
  });

  const fullSchema = step1Schema.merge(step2Schema);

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
      { onSuccess: () => setStep(3) }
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
          <h2 className="font-serif text-4xl mb-6">{c.sideHeading}</h2>
          <p className="text-secondary-foreground/70 leading-relaxed mb-8">{c.sideBody}</p>
          <div className="space-y-4">
            <div className="flex gap-4 text-sm font-medium uppercase tracking-widest text-primary">
              <span className={step >= 1 ? "opacity-100" : "opacity-30"}>{c.step1Label}</span>
              <span className="text-secondary-foreground/20">—</span>
              <span className={step >= 2 ? "opacity-100" : "opacity-30"}>{c.step2Label}</span>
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
                <h2 className="font-serif text-4xl text-foreground">{c.successHeading}</h2>
                <p className="text-muted-foreground text-lg">{c.successBody}</p>
                <Button asChild className="mt-8 rounded-sm uppercase tracking-widest font-medium h-12 px-8">
                  <Link href="/">{c.returnHome}</Link>
                </Button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0, x: isRtl ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isRtl ? 20 : -20 }}>
                <div className="mb-12 lg:hidden">
                  <h2 className="font-serif text-4xl mb-4">{c.heading}</h2>
                  <p className="text-muted-foreground">{c.stepOf} {step} {c.of}</p>
                </div>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {step === 1 && (
                      <div className="space-y-6">
                        <FormField control={form.control} name="name" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.name}</FormLabel>
                            <FormControl><Input placeholder={c.namePlaceholder} className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.email}</FormLabel>
                              <FormControl><Input placeholder={c.emailPlaceholder} type="email" className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name="phone" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.phone}</FormLabel>
                              <FormControl><Input placeholder={c.phonePlaceholder} className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>

                        <FormField control={form.control} name="city" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.city}</FormLabel>
                            <FormControl><Input placeholder={c.cityPlaceholder} className="h-14 rounded-sm bg-transparent" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />

                        <div className={cn("pt-8 flex justify-end", isRtl && "justify-start")}>
                          <Button type="button" onClick={onNext} className="h-14 px-8 rounded-sm uppercase tracking-widest font-medium">
                            {c.continue}
                            <ArrowRight className={cn("w-4 h-4 ml-2", isRtl && "rotate-180")} />
                          </Button>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-6">
                        <FormField control={form.control} name="designType" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.preferredStyle}</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-14 rounded-sm bg-transparent">
                                  <SelectValue placeholder={c.selectStyle} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="modern">{c.styles.modern}</SelectItem>
                                <SelectItem value="classic">{c.styles.classic}</SelectItem>
                                <SelectItem value="neo_classical">{c.styles.neo_classical}</SelectItem>
                                <SelectItem value="minimal">{c.styles.minimal}</SelectItem>
                                <SelectItem value="luxury">{c.styles.luxury}</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )} />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <FormField control={form.control} name="apartmentArea" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.areaLabel}</FormLabel>
                              <FormControl><Input type="number" placeholder={c.areaPlaceholder} className="h-14 rounded-sm bg-transparent" {...field} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name="numberOfRooms" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.rooms}</FormLabel>
                              <FormControl><Input type="number" placeholder={c.roomsPlaceholder} className="h-14 rounded-sm bg-transparent" {...field} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name="budget" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.budget}</FormLabel>
                              <FormControl><Input type="number" placeholder={c.budgetPlaceholder} className="h-14 rounded-sm bg-transparent" {...field} value={field.value || ''} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>

                        <FormField control={form.control} name="description" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase tracking-widest text-xs text-muted-foreground">{c.projectDetails}</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder={c.projectPlaceholder}
                                className="min-h-[150px] rounded-sm bg-transparent resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />

                        <div className="pt-8 flex justify-between">
                          <Button type="button" variant="ghost" onClick={() => setStep(1)} className="uppercase tracking-widest font-medium">
                            <ArrowLeft className={cn("w-4 h-4 mr-2", isRtl && "rotate-180")} />
                            {c.back}
                          </Button>
                          <Button
                            type="submit"
                            disabled={submitMutation.isPending}
                            className="h-14 px-8 rounded-sm uppercase tracking-widest font-medium"
                          >
                            {submitMutation.isPending ? c.submitting : c.submit}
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
