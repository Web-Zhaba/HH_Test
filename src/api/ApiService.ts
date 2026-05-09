import type { Contragent, Warehouse, Paybox, Organization, PriceType, Product, OrderPayload } from "../types/index";

const BASE_URL = "https://app.tablecrm.com/api/v1";

export class ApiService {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  private async fetcher<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = new URL(`${BASE_URL}${path}`);
    url.searchParams.append("token", this.token);

    const response = await fetch(url.toString(), {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Ошибка API: ${response.statusText}`);
    }

    return response.json();
  }

  getContragents(phone?: string) {
    const path = phone ? `/contragents/?phone=${encodeURIComponent(phone)}` : "/contragents/";
    return this.fetcher<{ result: Contragent[] }>(path);
  }

  getWarehouses() {
    return this.fetcher<{ result: Warehouse[] }>("/warehouses/");
  }

  getPayboxes() {
    return this.fetcher<{ result: Paybox[] }>("/payboxes/");
  }

  getOrganizations() {
    return this.fetcher<{ result: Organization[] }>("/organizations/");
  }

  getPriceTypes() {
    return this.fetcher<{ result: PriceType[] }>("/price_types/");
  }

  getNomenclature(search?: string) {
    const path = search ? `/nomenclature/?search=${encodeURIComponent(search)}` : "/nomenclature/";
    return this.fetcher<{ result: Product[] }>(path);
  }

  createOrder(payload: OrderPayload) {
    return this.fetcher("/docs_sales/", {
      method: "POST",
      body: JSON.stringify([payload]), // Payload is an array as per example
    });
  }
}
