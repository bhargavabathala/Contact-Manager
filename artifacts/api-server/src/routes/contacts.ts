import { Router, type IRouter } from "express";
import { eq, desc, ilike, or, sql, gte } from "drizzle-orm";
import { db, contactsTable } from "@workspace/db";
import {
  ListContactsQueryParams,
  ListContactsResponse,
  CreateContactBody,
  GetContactStatsResponse,
  GetRecentContactsQueryParams,
  GetRecentContactsResponse,
  GetContactParams,
  GetContactResponse,
  UpdateContactParams,
  UpdateContactBody,
  UpdateContactResponse,
  DeleteContactParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/contacts", async (req, res): Promise<void> => {
  const parsed = ListContactsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const search = parsed.data.search?.trim();
  const rows = search
    ? await db
        .select()
        .from(contactsTable)
        .where(
          or(
            ilike(contactsTable.name, `%${search}%`),
            ilike(contactsTable.mobileNo, `%${search}%`),
            ilike(contactsTable.email, `%${search}%`),
          ),
        )
        .orderBy(contactsTable.name)
    : await db.select().from(contactsTable).orderBy(contactsTable.name);
  res.json(ListContactsResponse.parse(rows));
});

router.get("/contacts/stats", async (_req, res): Promise<void> => {
  const all = await db.select().from(contactsTable);
  const total = all.length;
  const initials = new Map<string, number>();
  const sexes = new Map<string, number>();
  for (const c of all) {
    const letter = (c.name?.[0] ?? "?").toUpperCase();
    initials.set(letter, (initials.get(letter) ?? 0) + 1);
    const s = c.sex ?? "unspecified";
    sexes.set(s, (sexes.get(s) ?? 0) + 1);
  }
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentRows = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(contactsTable)
    .where(gte(contactsTable.createdAt, weekAgo));
  const addedThisWeek = Number(recentRows[0]?.c ?? 0);
  const data = {
    total,
    addedThisWeek,
    byInitial: Array.from(initials.entries())
      .map(([letter, count]) => ({ letter, count }))
      .sort((a, b) => a.letter.localeCompare(b.letter)),
    bySex: Array.from(sexes.entries()).map(([sex, count]) => ({ sex, count })),
  };
  res.json(GetContactStatsResponse.parse(data));
});

router.get("/contacts/recent", async (req, res): Promise<void> => {
  const parsed = GetRecentContactsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const limit = parsed.data.limit ?? 5;
  const rows = await db
    .select()
    .from(contactsTable)
    .orderBy(desc(contactsTable.createdAt))
    .limit(limit);
  res.json(GetRecentContactsResponse.parse(rows));
});

router.post("/contacts", async (req, res): Promise<void> => {
  const parsed = CreateContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(contactsTable)
    .values({
      name: parsed.data.name,
      mobileNo: parsed.data.mobileNo,
      address: parsed.data.address ?? "",
      fatherName: parsed.data.fatherName ?? "",
      motherName: parsed.data.motherName ?? "",
      sex: parsed.data.sex ?? "unspecified",
      email: parsed.data.email ?? "",
      citizenNo: parsed.data.citizenNo ?? "",
    })
    .returning();
  res.status(201).json(GetContactResponse.parse(row));
});

router.get("/contacts/:id", async (req, res): Promise<void> => {
  const parsed = GetContactParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .select()
    .from(contactsTable)
    .where(eq(contactsTable.id, parsed.data.id));
  if (!row) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }
  res.json(GetContactResponse.parse(row));
});

router.patch("/contacts/:id", async (req, res): Promise<void> => {
  const params = UpdateContactParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateContactBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [row] = await db
    .update(contactsTable)
    .set({
      name: body.data.name,
      mobileNo: body.data.mobileNo,
      address: body.data.address ?? "",
      fatherName: body.data.fatherName ?? "",
      motherName: body.data.motherName ?? "",
      sex: body.data.sex ?? "unspecified",
      email: body.data.email ?? "",
      citizenNo: body.data.citizenNo ?? "",
    })
    .where(eq(contactsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }
  res.json(UpdateContactResponse.parse(row));
});

router.delete("/contacts/:id", async (req, res): Promise<void> => {
  const params = DeleteContactParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .delete(contactsTable)
    .where(eq(contactsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
