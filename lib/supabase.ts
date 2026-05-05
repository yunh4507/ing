import { createClient } from "@supabase/supabase-js";

// .env.local 파일에 저장한 Supabase 주소를 가져옵니다.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// .env.local 파일에 저장한 Supabase anon public key를 가져옵니다.
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 환경변수가 비어 있으면, 나중에 어디서 문제가 났는지 알기 어렵습니다.
// 그래서 값이 없을 때는 명확한 에러 메시지를 띄우도록 합니다.
if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL이 설정되지 않았습니다.");
}

if (!supabaseAnonKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY가 설정되지 않았습니다.");
}

// 앱 전체에서 사용할 Supabase 연결 객체입니다.
// 다음 단계에서 app/page.tsx에서 이 supabase를 가져와서 데이터를 저장하고 불러올 예정입니다.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
