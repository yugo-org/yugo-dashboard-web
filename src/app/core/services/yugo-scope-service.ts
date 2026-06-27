import { Service, computed, inject } from '@angular/core';
import { AuthService } from '@core/auth/auth-service';
import {
  YUGO_BUSES,
  YUGO_OPERATORS,
  YUGO_ROUTES,
  YUGO_TRANSACTIONS,
  YUGO_TRIPS,
  YUGO_USERS,
} from '@core/mock/yugo-ops-data';

@Service()
export class YugoScopeService {
  private readonly _authService = inject(AuthService);

  public readonly isOperator = this._authService.isOperator;
  public readonly operatorOrgId = computed(() => this._authService.currentUser()?.orgId ?? null);

  routes() {
    if (!this.isOperator()) {
      return YUGO_ROUTES;
    }

    return YUGO_ROUTES.filter((route) => route.operatorId === this.operatorOrgId());
  }

  routeIds() {
    return new Set(this.routes().map((route) => route.id));
  }

  operators() {
    if (!this.isOperator()) {
      return YUGO_OPERATORS;
    }

    return YUGO_OPERATORS.filter((operator) => operator.id === this.operatorOrgId());
  }

  trips() {
    const routeIds = this.routeIds();
    if (!this.isOperator()) {
      return YUGO_TRIPS;
    }

    return YUGO_TRIPS.filter((trip) => routeIds.has(trip.routeId));
  }

  transactions() {
    const routeIds = this.routeIds();
    if (!this.isOperator()) {
      return YUGO_TRANSACTIONS;
    }

    return YUGO_TRANSACTIONS.filter((transaction) => transaction.routeId && routeIds.has(transaction.routeId));
  }

  buses() {
    const routeIds = this.routeIds();
    if (!this.isOperator()) {
      return YUGO_BUSES;
    }

    return YUGO_BUSES.filter((bus) => routeIds.has(bus.routeId));
  }

  conductors() {
    const conductorIds = new Set(this.trips().map((trip) => trip.conductorId));
    return YUGO_USERS.filter((user) => user.role === 'CONDUCTOR' && (!this.isOperator() || conductorIds.has(user.id)));
  }

  users() {
    const userIds = new Set(this.trips().map((trip) => trip.userId));
    if (!this.isOperator()) {
      return YUGO_USERS;
    }

    return YUGO_USERS.filter((user) => user.role === 'CONDUCTOR' || userIds.has(user.id));
  }
}
