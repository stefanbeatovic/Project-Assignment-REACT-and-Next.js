'use server';

import { signIn } from '@/auth';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import postgres from 'postgres';
import { z } from 'zod';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

const FormSchema = z.object({
  id: z.string().uuid(),
  customerId: z
    .string({ invalid_type_error: 'Please select a customer.' })
    .uuid('Please select a customer.'),
  amount: z
    .string()
    .regex(
      /^\d+(\.\d{1,2})?$/,
      'Enter an amount greater than $0 with up to two decimals.',
    )
    .transform(Number)
    .pipe(
      z
        .number()
        .min(0.01, 'Please enter an amount greater than $0.')
        .finite(),
    )
    .refine((amount) => Number.isSafeInteger(Math.round(amount * 100)), {
      message: 'Amount is too large.',
    }),
  status: z.enum(['pending', 'paid'], {
    invalid_type_error: 'Please select an invoice status.',
  }),
  date: z.string(),
});

const InvoiceInput = FormSchema.omit({ id: true, date: true });
const InvoiceId = z.string().uuid();

export type State = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string | null;
};

function validateInvoiceInput(formData: FormData) {
  return InvoiceInput.safeParse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
  });
}

function revalidateInvoicePages() {
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard');
}

export async function createInvoice(_previousState: State, formData: FormData) {
  const validatedFields = validateInvoiceInput(formData);

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Invoice.',
    };
  }

  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = Math.round(amount * 100);
  const date = new Date().toISOString().slice(0, 10);

  try {
    await sql`
      INSERT INTO invoices (customer_id, amount, status, date)
      VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
    `;
  } catch (error) {
    console.error('Database Error:', error);
    return { message: 'Database Error: Failed to Create Invoice.' };
  }

  revalidateInvoicePages();
  redirect('/dashboard/invoices');
}

export async function updateInvoice(
  id: string,
  _previousState: State,
  formData: FormData,
) {
  const invoiceId = InvoiceId.parse(id);
  const validatedFields = validateInvoiceInput(formData);

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Invoice.',
    };
  }

  const { customerId, amount, status } = validatedFields.data;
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
    return { message: 'Database Error: Failed to Update Invoice.' };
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

export async function authenticate(
  _previousState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }

    throw error;
  }
}
