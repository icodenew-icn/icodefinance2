import { createClient } from "@supabase/supabase-js";

export default function supabaseServer() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("Faltam variáveis de ambiente do Supabase (URL ou SERVICE_ROLE_KEY)");
  }

  // Retorna uma instância válida do cliente Supabase
  return createClient(supabaseUrl, supabaseServiceKey);
}
