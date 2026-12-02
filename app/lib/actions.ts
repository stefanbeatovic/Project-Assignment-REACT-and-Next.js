'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import postgres from 'postgres';
import { z } from 'zod';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

const FormSchema = z.object({
  id: z.string().uuid(),
  customerId: z.string().uuid(),
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount with up to two decimals.')
    .transform(Number)
    .pipe(z.number().min(0.01).finite())
    .refine((amount) => Number.isSafeInteger(Math.round(amount * 100)), {
      message: 'Amount is too large.',
    }),
  status: z.enum(['pending', 'paid']),
  date: z.string(),
});

const InvoiceInput = FormSchema.omit({ id: true, date: true });
const InvoiceId = z.string().uuid();

function getInvoiceInput(formData: FormData) {
  return InvoiceInput.parse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
  });
}

function revalidateInvoicePages() {
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard');
}

export async function createInvoice(formData: FormData) {
  const { customerId, amount, status } = getInvoiceInput(formData);
  const amountInCents = Math.round(amount * 100);
  const date = new Date().toISOString().slice(0, 10);

  try {
    await sql`
      INSERT INTO invoices (customer_id, amount, status, date)
      VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
    `;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to create invoice.');
  }

  revalidateInvoicePages();
  redirect('/dashboard/invoices');
}

export async function updateInvoice(id: string, formData: FormData) {
  const invoiceId = InvoiceId.parse(id);
  const { customerId, amount, status } = getInvoiceInput(formData);
  const amountInCents = Math.round(amount * 100);
  let invoiceWasUpdated = false;

  try {
    const updatedInvoices = await sql`
      UPDATE invoices
      SET customer_id = ${customerId}, amount = ${amountInCents}, status = ${status}
      WHERE id = ${invoiceId}
      RETURNING id
    `;
    invoiceWasUpdated = updatedInvoices.length > 0;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to update invoice.');
  }

  if (!invoiceWasUpdated) {
    throw new Error('Invoice not found.');
  }

  revalidateInvoicePages();
  redirect('/dashboard/invoices');
}

export async function deleteInvoice(id: string) {
  const invoiceId = InvoiceId.parse(id);
  let invoiceWasDeleted = false;

  try {
    const deletedInvoices = await sql`
      DELETE FROM invoices
      WHERE id = ${invoiceId}
      RETURNING id
    `;
    invoiceWasDeleted = deletedInvoices.length > 0;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to delete invoice.');
  }

  if (!invoiceWasDeleted) {
    throw new Error('Invoice not found.');
  }

  revalidateInvoicePages();
}
