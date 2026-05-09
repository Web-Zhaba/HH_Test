import React, { useState, useEffect } from "react";
import { ApiService } from "../api/ApiService";
import type {
  Contragent,
  Warehouse,
  Paybox,
  Organization,
  PriceType,
  Product,
  OrderItem,
  OrderPayload,
} from "../types/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search, Plus, Trash2, Loader2, CheckCircle2, ChevronRight, ShoppingCart, User, Building2, Warehouse as WarehouseIcon, CreditCard, Tag } from "lucide-react";
// import { cn } from "@/lib/utils";

interface OrderFormProps {
  api: ApiService;
}

export const OrderForm: React.FC<OrderFormProps> = ({ api }) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [phone, setPhone] = useState("");
  const [contragents, setContragents] = useState<Contragent[]>([]);
  const [selectedContragent, setSelectedContragent] = useState<number | null>(null);
  
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("");

  const [payboxes, setPayboxes] = useState<Paybox[]>([]);
  const [selectedPaybox, setSelectedPaybox] = useState<string>("");

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrganization, setSelectedOrganization] = useState<string>("");

  const [priceTypes, setPriceTypes] = useState<PriceType[]>([]);
  const [selectedPriceType, setSelectedPriceType] = useState<string>("");

  const [nomenclature, setNomenclature] = useState<Product[]>([]);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [searchProduct, setSearchProduct] = useState("");

  useEffect(() => {
    loadMetadata();
  }, []);

  const loadMetadata = async () => {
    setLoading(true);
    try {
      const [w, p, o, pt] = await Promise.all([
        api.getWarehouses(),
        api.getPayboxes(),
        api.getOrganizations(),
        api.getPriceTypes(),
      ]);
      setWarehouses(w.result);
      setPayboxes(p.result);
      setOrganizations(o.result);
      setPriceTypes(pt.result);
      
      if (w.result.length) setSelectedWarehouse(w.result[0].id.toString());
      if (p.result.length) setSelectedPaybox(p.result[0].id.toString());
      if (o.result.length) setSelectedOrganization(o.result[0].id.toString());
      if (pt.result.length) setSelectedPriceType(pt.result[0].id.toString());
    } catch (error) {
      console.error("Failed to load metadata", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchContragent = async () => {
    if (!phone) return;
    setLoading(true);
    try {
      const res = await api.getContragents(phone);
      setContragents(res.result);
      if (res.result.length > 0) {
        setSelectedContragent(res.result[0].id);
      }
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchProduct = async () => {
    try {
      const res = await api.getNomenclature(searchProduct);
      setNomenclature(res.result);
    } catch (error) {
      console.error("Product search failed", error);
    }
  };

  const addItem = (product: Product) => {
    const existing = items.find((i) => i.nomenclature === product.id);
    if (existing) {
      setItems(
        items.map((i) =>
          i.nomenclature === product.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setItems([
        ...items,
        {
          nomenclature: product.id,
          price: product.price || 0,
          quantity: 1,
        },
      ]);
    }
  };

  const removeItem = (id: number) => {
    setItems(items.filter((i) => i.nomenclature !== id));
  };

  const calculateTotal = () => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  const handleSubmit = async (_process: boolean) => {
    if (!selectedContragent || items.length === 0) {
      alert("Пожалуйста, выберите клиента и добавьте товары в корзину");
      return;
    }

    setLoading(true);
    try {
      const payload: OrderPayload = {
        priority: 0,
        dated: Math.floor(Date.now() / 1000),
        operation: "Заказ",
        tax_included: true,
        tax_active: true,
        goods: items,
        settings: {},
        warehouse: parseInt(selectedWarehouse),
        contragent: selectedContragent,
        paybox: parseInt(selectedPaybox),
        organization: parseInt(selectedOrganization),
        price_type: parseInt(selectedPriceType),
      };

      await api.createOrder(payload);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setItems([]);
      }, 3000);
    } catch (error) {
      alert("Не удалось создать заказ");
    } finally {
      setLoading(false);
    }
  };

  if (loading && warehouses.length === 0) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-slate-500 animate-pulse">Инициализация кассы...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-white animate-in">
        <div className="bg-green-100 p-4 rounded-full">
          <CheckCircle2 className="h-16 w-16 text-green-600" />
        </div>
        <h2 className="text-2xl font-black">Заказ создан!</h2>
        <p className="text-slate-500">Продажа успешно зарегистрирована.</p>
        <Button onClick={() => setSuccess(false)} variant="outline" className="mt-4">
          Создать новый заказ
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen pb-24 max-w-lg mx-auto animate-in">
      <header className="sticky top-0 z-20 glass px-6 py-4 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-xl font-black tracking-tight text-primary">Новая продажа</h1>
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Table CRM Mobile</p>
        </div>
        <Badge className="bg-primary/10 text-primary border-none hover:bg-primary/20 transition-colors">
          Касса открыта
        </Badge>
      </header>

      <main className="flex-1 px-4 py-6 space-y-6">
        {/* Client Selection */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-2">
            <User className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Клиент</h2>
          </div>
          <Card className="border-none shadow-sm overflow-hidden bg-white/80">
            <CardContent className="p-4 space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Поиск по телефону..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10 h-11 bg-slate-50/50 border-none focus-visible:ring-primary/20"
                  />
                </div>
                <Button 
                  onClick={handleSearchContragent}
                  className="h-11 px-6 shadow-md shadow-primary/20"
                >
                  Найти
                </Button>
              </div>

              {contragents.length > 0 && (
                <div className="pt-2 animate-in">
                  <Select
                    value={selectedContragent?.toString() || ""}
                    onValueChange={(v) => setSelectedContragent(v ? parseInt(v) : null)}
                  >
                    <SelectTrigger className="h-11 bg-slate-50/50 border-none">
                      <SelectValue placeholder="Выберите клиента" />
                    </SelectTrigger>
                    <SelectContent>
                      {contragents.map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          <div className="flex flex-col items-start py-1">
                            <span className="font-bold">{c.name}</span>
                            <span className="text-[10px] text-slate-500">{c.phone}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Sale Parameters */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-2">
            <Tag className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Параметры</h2>
          </div>
          <Card className="border-none shadow-sm bg-white/80">
            <CardContent className="p-4 grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Организация</Label>
                <Select value={selectedOrganization} onValueChange={(v) => setSelectedOrganization(v || "")}>
                  <SelectTrigger className="bg-slate-50/50 border-none">
                    <Building2 className="h-3.5 w-3.5 text-slate-400 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations.map((o) => (
                      <SelectItem key={o.id} value={o.id.toString()}>{o.short_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Склад</Label>
                <Select value={selectedWarehouse} onValueChange={(v) => setSelectedWarehouse(v || "")}>
                  <SelectTrigger className="bg-slate-50/50 border-none">
                    <WarehouseIcon className="h-3.5 w-3.5 text-slate-400 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.map((w) => (
                      <SelectItem key={w.id} value={w.id.toString()}>{w.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Счет (Касса)</Label>
                  <Select value={selectedPaybox} onValueChange={(v) => setSelectedPaybox(v || "")}>
                    <SelectTrigger className="bg-slate-50/50 border-none text-xs">
                      <CreditCard className="h-3 w-3 text-slate-400 mr-1.5" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {payboxes.map((p) => (
                        <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-400 pl-1">Тип цены</Label>
                  <Select value={selectedPriceType} onValueChange={(v) => setSelectedPriceType(v || "")}>
                    <SelectTrigger className="bg-slate-50/50 border-none text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priceTypes.map((pt) => (
                        <SelectItem key={pt.id} value={pt.id.toString()}>{pt.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Product Selection */}
        <section className="space-y-3 pb-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Корзина</h2>
            </div>
            <Dialog>
              <DialogTrigger render={
                <Button variant="outline" size="sm" className="h-8 rounded-full border-primary/30 text-primary hover:bg-primary hover:text-white transition-all">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Добавить товар
                </Button>
              } />
              <DialogContent className="sm:max-w-[425px] rounded-2xl border-none">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black">Поиск товаров</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Название или код..."
                      value={searchProduct}
                      onChange={(e) => setSearchProduct(e.target.value)}
                      className="h-11 bg-slate-50 border-none"
                    />
                    <Button size="icon" className="h-11 w-11 shrink-0" onClick={handleSearchProduct}>
                      <Search className="h-5 w-5" />
                    </Button>
                  </div>
                  <ScrollArea className="h-[300px] rounded-xl border-slate-100 p-1">
                    {nomenclature.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
                        <ShoppingCart className="h-12 w-12 mb-2 opacity-20" />
                        <p className="text-sm">Используйте поиск для выбора</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {nomenclature.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl cursor-pointer group transition-colors"
                            onClick={() => addItem(p)}
                          >
                            <div className="flex flex-col">
                              <span className="text-sm font-bold group-hover:text-primary transition-colors">{p.name}</span>
                              <span className="text-[10px] text-slate-400">ID: {p.id}</span>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white transition-all">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="border-none shadow-sm bg-white/80 overflow-hidden">
            <CardContent className="p-0">
              {items.length === 0 ? (
                <div className="text-center py-12 px-6">
                  <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="h-8 w-8 text-slate-300" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-400">Корзина пуста</h3>
                  <p className="text-xs text-slate-400 mt-1">Выберите товары из каталога выше</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {items.map((item) => {
                    const product = nomenclature.find((n) => n.id === item.nomenclature);
                    return (
                      <div key={item.nomenclature} className="px-5 py-4 flex items-center justify-between order-item-enter bg-white hover:bg-slate-50 transition-colors">
                        <div className="flex flex-col gap-1">
                          <p className="text-sm font-bold leading-tight">{product?.name || `Товар #${item.nomenclature}`}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="h-5 px-1.5 text-[9px] font-black border-slate-200">
                              x{item.quantity}
                            </Badge>
                            <span className="text-[10px] font-bold text-slate-400">{item.price} ₽ / шт</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="text-base font-black text-primary">{item.price * item.quantity} ₽</p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all rounded-full"
                            onClick={() => removeItem(item.nomenclature)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Floating Checkout Bar */}
      <footer className="fixed bottom-0 left-0 right-0 glass px-6 py-5 flex flex-col gap-4 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] rounded-t-[2.5rem] z-30">
        <div className="flex items-center justify-between px-2">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Итого к оплате</span>
            <span className="text-2xl font-black tracking-tight text-primary leading-none">{calculateTotal()} ₽</span>
          </div>
          <div className="bg-primary/10 px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            <span className="text-[10px] font-black text-primary uppercase tracking-tighter">{items.length} поз.</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            className="h-14 rounded-2xl font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 border-none transition-all active:scale-[0.98]"
            disabled={loading || items.length === 0}
            onClick={() => handleSubmit(false)}
          >
            Создать
          </Button>
          <Button
            className="h-14 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-[0.98] group"
            disabled={loading || items.length === 0}
            onClick={() => handleSubmit(true)}
          >
            Провести
            <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </footer>
    </div>
  );
};

