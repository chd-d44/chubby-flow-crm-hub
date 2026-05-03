import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import * as XLSX from 'npm:xlsx@0.18.5';

function normalise(row) {
  const get = (obj, ...keys) => {
    for (const k of keys) {
      const found = Object.keys(obj).find(
        (key) => key.toLowerCase().replace(/[\s_-]/g, "") === k.toLowerCase().replace(/[\s_-]/g, "")
      );
      if (found && obj[found] !== undefined && obj[found] !== "") return String(obj[found]);
    }
    return "";
  };

  const name = get(row, "name", "fullname", "contactname", "firstname");
  if (!name) return null;

  const status = get(row, "status");
  const validStatuses = ["lead", "active", "inactive"];
  return {
    name,
    email: get(row, "email", "emailaddress"),
    company: get(row, "company", "companyname", "organisation", "organization"),
    status: validStatuses.includes(status?.toLowerCase()) ? status.toLowerCase() : "lead",
  };
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { url } = await req.json();
    if (!url) return Response.json({ error: 'No URL provided' }, { status: 400 });

    const fileRes = await fetch(url);
    if (!fileRes.ok) return Response.json({ error: `Could not fetch file: ${fileRes.statusText}` }, { status: 400 });

    const buffer = await fileRes.arrayBuffer();
    const wb = XLSX.read(buffer);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws);

    const contacts = rows.map(normalise).filter(Boolean);
    const skipped = rows.length - contacts.length;

    if (contacts.length === 0) {
      return Response.json({ error: "No valid contacts found. Make sure your sheet has a 'Name' column." }, { status: 400 });
    }

    const batchSize = 100;
    for (let i = 0; i < contacts.length; i += batchSize) {
      await base44.entities.Contact.bulkCreate(contacts.slice(i, i + batchSize));
    }

    return Response.json({ count: contacts.length, skipped });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});