import { createClient } from "@supabase/supabase-js";

// .env.local 파일에 저장한 Supabase 주소를 가져옵니다.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// .env.local 파일에 저장한 Supabase anon public key를 가져옵니다.
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const normalizedSupabaseUrl = supabaseUrl?.replace(/\/rest\/v1\/?$/, "");

export const supabaseConfigError = !normalizedSupabaseUrl
  ? "NEXT_PUBLIC_SUPABASE_URL이 설정되지 않았습니다."
  : !supabaseAnonKey
    ? "NEXT_PUBLIC_SUPABASE_ANON_KEY가 설정되지 않았습니다."
    : null;

const createSupabaseClient = () => {
  if (!normalizedSupabaseUrl || !supabaseAnonKey) return null;

  return createClient(normalizedSupabaseUrl, supabaseAnonKey);
};

// 앱 전체에서 사용할 Supabase 연결 객체입니다.
// 다음 단계에서 app/page.tsx에서 이 supabase를 가져와서 데이터를 저장하고 불러올 예정입니다.
export const supabase = createSupabaseClient();
