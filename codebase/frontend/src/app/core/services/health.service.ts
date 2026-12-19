import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, timeout } from 'rxjs';

const HEALTH_TIMEOUT_MS = 5000;

@Injectable({ providedIn: 'root' })
export class HealthService {
  private readonly http = inject(HttpClient);

  check(): Observable<boolean> {
    return this.http.get('/health').pipe(
      timeout(HEALTH_TIMEOUT_MS),
      map(() => true),
      catchError(() => of(false)),
    );
  }
}
