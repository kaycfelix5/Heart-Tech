import AuthView from "@/app/components/auth/AuthView";

export default async function AuthPage({ searchParams }) {
  const params = await searchParams;
  const initialTab = params?.mode === "cadastro" ? "register" : "login";
  return <AuthView initialTab={initialTab} />;
}
