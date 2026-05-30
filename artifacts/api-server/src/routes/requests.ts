import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, consultationRequestsTable } from "@workspace/db";
import {
  SubmitConsultationRequestBody,
  ListConsultationRequestsQueryParams,
  ListConsultationRequestsResponse,
  GetConsultationRequestParams,
  GetConsultationRequestResponse,
  UpdateConsultationRequestParams,
  UpdateConsultationRequestBody,
  UpdateConsultationRequestResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function mapRequest(r: typeof consultationRequestsTable.$inferSelect) {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email,
    city: r.city,
    apartmentArea: r.apartmentArea != null ? parseFloat(r.apartmentArea) : null,
    designType: r.designType ?? null,
    budget: r.budget != null ? parseFloat(r.budget) : null,
    numberOfRooms: r.numberOfRooms ?? null,
    description: r.description ?? null,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/requests", async (req, res): Promise<void> => {
  const params = ListConsultationRequestsQueryParams.safeParse(req.query);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  let rows;
  if (params.data.status) {
    rows = await db.select().from(consultationRequestsTable).where(eq(consultationRequestsTable.status, params.data.status));
  } else {
    rows = await db.select().from(consultationRequestsTable);
  }
  res.json(ListConsultationRequestsResponse.parse(rows.map(mapRequest)));
});

router.post("/requests", async (req, res): Promise<void> => {
  const parsed = SubmitConsultationRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(consultationRequestsTable).values({
    ...parsed.data,
    status: "new",
  }).returning();
  res.status(201).json(GetConsultationRequestResponse.parse(mapRequest(row)));
});

router.get("/requests/:id", async (req, res): Promise<void> => {
  const params = GetConsultationRequestParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(consultationRequestsTable).where(eq(consultationRequestsTable.id, params.data.id));
  if (!row) { res.status(404).json({ error: "Request not found" }); return; }
  res.json(GetConsultationRequestResponse.parse(mapRequest(row)));
});

router.patch("/requests/:id", async (req, res): Promise<void> => {
  const params = UpdateConsultationRequestParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateConsultationRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.update(consultationRequestsTable).set(parsed.data).where(eq(consultationRequestsTable.id, params.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Request not found" }); return; }
  res.json(UpdateConsultationRequestResponse.parse(mapRequest(row)));
});

export default router;
