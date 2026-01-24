import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateItemPayload, ItemDetail, ItemSummary } from '../models/item.model';

@Injectable({ providedIn: 'root' })
export class ItemService {
  private readonly baseUrl = `${environment.apiUrl}/item`;

  constructor(private http: HttpClient) { }

  getItems(): Observable<ItemSummary[]> {
    return this.http.get<ItemSummary[]>(this.baseUrl);
  }

  getItem(id: string): Observable<ItemDetail> {
    return this.http.get<ItemDetail>(`${this.baseUrl}/${id}`);
  }

  createItem(payload: CreateItemPayload): Observable<{ message: string; id: string; createdAt: string }> {
    return this.http.post<{ message: string; id: string; createdAt: string }>(this.baseUrl, payload);
  }

  updateItem(id: string, payload: CreateItemPayload): Observable<{ message: string; updatedAt: string }> {
    return this.http.put<{ message: string; updatedAt: string }>(`${this.baseUrl}/${id}`, payload);
  }

  deleteItem(id: string): Observable<{ message: string; deletedAt: string }> {
    return this.http.delete<{ message: string; deletedAt: string }>(`${this.baseUrl}/${id}`);
  }

  archiveItem(id: string): Observable<{ message: string; isArchived: boolean }> {
    return this.http.post<{ message: string; isArchived: boolean }>(`${this.baseUrl}/${id}/archive`, {});
  }

  getArchivedItems(): Observable<ItemSummary[]> {
    return this.http.get<ItemSummary[]>(`${this.baseUrl}/archived`);
  }

  getDeletedItems(): Observable<ItemSummary[]> {
    return this.http.get<ItemSummary[]>(`${this.baseUrl}/deleted`);
  }

  restoreItem(id: string): Observable<{ message: string; updatedAt: string; isArchived: boolean }> {
    return this.http.post<{ message: string; updatedAt: string; isArchived: boolean }>(`${this.baseUrl}/${id}/restore`, {});
  }
}
