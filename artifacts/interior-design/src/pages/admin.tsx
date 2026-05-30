import { useGetDesignStats, useListConsultationRequests, useUpdateConsultationRequest, getListConsultationRequestsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  under_review: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  contacted: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

export default function AdminDashboard() {
  const { t, lang } = useLanguage();
  const a = t.admin;

  const queryClient = useQueryClient();
  const { data: stats, isLoading: isStatsLoading } = useGetDesignStats();
  const { data: requests, isLoading: isRequestsLoading } = useListConsultationRequests();

  const updateMutation = useUpdateConsultationRequest({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListConsultationRequestsQueryKey() });
      }
    }
  });

  const handleStatusChange = (id: number, status: any) => {
    updateMutation.mutate({ id, data: { status } });
  };

  return (
    <div className="min-h-screen bg-muted/30 pt-20 pb-32">
      <div className="container mx-auto px-4 md:px-8">
        <h1 className="font-serif text-4xl mb-12">{a.heading}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {isStatsLoading ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-sm" />)
          ) : stats ? (
            <>
              <Card className="rounded-sm shadow-none border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-medium">{a.totalDesigns}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-serif">{stats.totalDesigns}</div>
                </CardContent>
              </Card>
              <Card className="rounded-sm shadow-none border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-medium">{a.activeRequests}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-serif text-primary">{stats.totalRequests}</div>
                </CardContent>
              </Card>
              <Card className="rounded-sm shadow-none border-border col-span-1 md:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-medium">{a.popularStyles}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4 flex-wrap mt-2">
                    {stats.byStyle.slice(0, 4).map((s) => (
                      <div key={s.label} className="bg-secondary text-secondary-foreground px-3 py-1 rounded-sm text-xs font-medium uppercase tracking-wider">
                        {s.label.replace('_', ' ')}: {s.count}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>

        <h2 className="font-serif text-2xl mb-6">{a.recentConsultations}</h2>

        <div className="bg-background rounded-sm border border-border overflow-hidden">
          {isRequestsLoading ? (
            <div className="p-8 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : requests && requests.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-[200px] uppercase tracking-wider text-xs">{a.client}</TableHead>
                    <TableHead className="uppercase tracking-wider text-xs">{a.project}</TableHead>
                    <TableHead className="uppercase tracking-wider text-xs">{a.date}</TableHead>
                    <TableHead className="uppercase tracking-wider text-xs">{a.status}</TableHead>
                    <TableHead className="text-right uppercase tracking-wider text-xs">{a.action}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell>
                        <div className="font-medium">{req.name}</div>
                        <div className="text-xs text-muted-foreground">{req.email}</div>
                      </TableCell>
                      <TableCell>
                        <div className="capitalize">{req.designType?.replace('_', ' ') || a.notSpecified}</div>
                        <div className="text-xs text-muted-foreground">{req.city}</div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(req.createdAt).toLocaleDateString(lang === "ar" ? "ar-AE" : "en-US")}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`rounded-sm border-none uppercase tracking-wider text-[10px] ${STATUS_COLORS[req.status] || ''}`}>
                          {a.statuses[req.status as keyof typeof a.statuses] || req.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Select
                          defaultValue={req.status}
                          onValueChange={(val) => handleStatusChange(req.id, val)}
                        >
                          <SelectTrigger className="w-[140px] h-8 text-xs ml-auto rounded-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">{a.statuses.new}</SelectItem>
                            <SelectItem value="under_review">{a.statuses.under_review}</SelectItem>
                            <SelectItem value="contacted">{a.statuses.contacted}</SelectItem>
                            <SelectItem value="completed">{a.statuses.completed}</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              {a.noRequests}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
