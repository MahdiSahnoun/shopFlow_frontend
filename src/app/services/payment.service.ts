import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../environments/environment";

export interface CheckoutSessionRequest {
    items: Array<{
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
    private readonly API_URL = environment.apiUrl

    createCheckoutSession(data: CheckoutSessionRequest): Observable<CheckoutSessionResponse> {
        return this.http.post<CheckoutSessionResponse>(
            `${this.API_URL}/payment/create-checkout-session`,
            data
        )
    }

    confirmPayment(sessionId: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/payment/confirm-payment`, { session_id: sessionId });
    }
}
