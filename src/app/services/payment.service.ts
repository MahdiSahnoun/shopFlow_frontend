import { Injectable, inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { Observable } from "rxjs"

export interface CheckoutSessionRequest {
    orderId: number;
    customerEmail: string;
    items?: Array<{
        name: string;
        price: number;
        quantity: number;
    }>;
}

export interface CheckoutSessionResponse {
    sessionId: string;
    url: string;
}

@Injectable({
    providedIn: "root",
})
export class StripeService {
    private http = inject(HttpClient)
    private readonly API_URL = "http://localhost:8082"

    createCheckoutSession(data: CheckoutSessionRequest): Observable<CheckoutSessionResponse> {
        return this.http.post<CheckoutSessionResponse>(
            `${this.API_URL}/api/payment/create-checkout-session`,
            data
        )
    }

    confirmPayment(sessionId: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/api/payment/confirm-payment`, { session_id: sessionId });
    }
}