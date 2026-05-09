import { useState } from "react";
import { ApiService } from "./api/ApiService";
import { OrderForm } from "./components/OrderForm";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { KeyRound, ArrowRight, ShieldCheck } from "lucide-react";

function App() {
  const [token, setToken] = useState("");
  const [api, setApi] = useState<ApiService | null>(null);

  const handleLogin = () => {
    if (token.trim()) {
      setApi(new ApiService(token.trim()));
    } else {
      alert("Пожалуйста, введите корректный токен");
    }
  };

  if (api) {
    return <OrderForm api={api} />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 animate-in">
      <Card className="w-full max-w-md glass border-none overflow-hidden rounded-[2rem]">
        <CardHeader className="space-y-2 text-center pb-8 pt-10">
          <div className="mx-auto bg-primary w-16 h-16 rounded-2xl flex items-center justify-center mb-4 rotate-3 shadow-xl shadow-primary/20">
            <KeyRound className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-black tracking-tighter text-primary">Table CRM</CardTitle>
          <CardDescription className="text-slate-400 font-medium">
            Безопасный доступ к терминалу
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 px-8 pb-12">
          <div className="space-y-2">
            <div className="relative">
              <Input
                type="password"
                placeholder="Введите токен терминала"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="h-14 text-center font-mono bg-slate-50/50 border-none rounded-2xl focus-visible:ring-primary/20 placeholder:text-slate-300"
              />
            </div>
          </div>
          <Button 
            className="w-full h-14 rounded-2xl font-black gap-2 text-base shadow-lg shadow-primary/20 transition-all active:scale-[0.98] group" 
            onClick={handleLogin}
          >
            Подключить терминал
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
          <div className="flex items-center justify-center gap-2 text-slate-400">
            <ShieldCheck className="h-3 w-3" />
            <p className="text-[10px] font-bold uppercase tracking-widest">Зашифрованное соединение</p>
          </div>
        </CardContent>
      </Card>
      <p className="fixed bottom-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">
        &copy; 2026 tablecrm.com
      </p>
    </div>
  );
}

export default App;
