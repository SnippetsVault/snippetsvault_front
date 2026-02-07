import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface CheckoutResponse {
    type: 'checkout_session' | 'subscription_updated' | 'error';
    url: string;
}

@Injectable({
    providedIn: 'root'
})
export class PaymentService {
    constructor(private http: HttpClient) { }

    createCheckoutSession(plan: string, interval: string): Observable<CheckoutResponse> {
        return this.http.post<CheckoutResponse>(`${environment.apiUrl}/payment/checkout`, { plan, interval });
    }

    getSession(sessionId: string): Observable<{ plan: string }> {
        return this.http.get<{ plan: string }>(`${environment.apiUrl}/payment/session/${sessionId}`);
    }

    getPlans(): Observable<any[]> {
        return this.http.get<any[]>(`${environment.apiUrl}/public/plans`);
    }

    getBilling(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/payment/billing`);
    }
}
