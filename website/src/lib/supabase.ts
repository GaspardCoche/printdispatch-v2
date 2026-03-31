import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface QuoteLead {
  tier: number;
  material: string;
  color: string;
  quantity: number;
  description: string;
  urgency: string;
  name: string;
  contact: string;
  contact_method: string;
  created_at?: string;
}

export async function submitQuoteLead(lead: QuoteLead) {
  const { data, error } = await supabase
    .from("quote_leads")
    .insert([lead])
    .select();

  if (error) throw error;
  return data;
}
