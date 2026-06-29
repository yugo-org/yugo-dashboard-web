import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  YUGO_BUSES,
  YUGO_OPERATORS,
  YUGO_ROUTES,
  YUGO_STOPS,
  YUGO_TRANSACTIONS,
  YUGO_TRIPS,
  YUGO_USERS,
} from '@core/mock/yugo-ops-data';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmTableImports } from '@spartan-ng/helm/table';

interface ModuleColumn {
  key: string;
  label: string;
}

interface ModuleRow {
  id: string;
  [key: string]: string;
}

interface ModuleStat {
  label: string;
  value: string;
  detail: string;
}

interface ModuleView {
  eyebrow: string;
  title?: string;
  description: string;
  recordCount: string;
  stats: ModuleStat[];
  columns: ModuleColumn[];
  rows: ModuleRow[];
}

@Component({
  selector: 'yugo-module-page',
  imports: [CommonModule, RouterLink, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmTableImports],
  template: `
    <div class="@container/main flex flex-1 flex-col gap-6">
      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-4 border-b sm:flex-row sm:items-start sm:justify-between">
          <div class="space-y-2">
            <p class="text-primary text-sm font-semibold tracking-[0.18em] uppercase">{{ view().eyebrow }}</p>
            <div>
              <h1 hlmCardTitle class="text-3xl font-semibold tracking-tight">{{ view().title }}</h1>
              <p hlmCardDescription class="mt-2 max-w-3xl text-base">{{ view().description }}</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span hlmBadge variant="outline">{{ view().recordCount }}</span>
            <a routerLink="/dashboard" hlmBtn variant="outline">Back to Dashboard</a>
          </div>
        </div>

        <div hlmCardContent class="grid gap-4 pt-6 md:grid-cols-3">
          @for (stat of view().stats; track stat.label) {
            <section hlmCard class="shadow-none">
              <div hlmCardContent class="space-y-2 p-6">
                <p class="text-muted-foreground text-sm">{{ stat.label }}</p>
                <p class="text-4xl font-semibold tracking-tight">{{ stat.value }}</p>
                <p class="text-muted-foreground text-sm">{{ stat.detail }}</p>
              </div>
            </section>
          }
        </div>
      </section>

      <section hlmCard>
        <div hlmCardHeader class="flex flex-col gap-2 border-b sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 hlmCardTitle class="text-2xl font-semibold">{{ view().title }} overview</h2>
            <p hlmCardDescription>Operational records loaded from the current dashboard dataset.</p>
          </div>
          <span hlmBadge variant="outline">{{ view().recordCount }}</span>
        </div>

        <div hlmCardContent class="p-0">
          <div hlmTableContainer class="rounded-none border-0">
            <table hlmTable class="w-full">
              <thead hlmTHead>
                <tr hlmTr>
                  @for (column of view().columns; track column.key) {
                    <th hlmTh class="bg-muted/30 whitespace-nowrap">{{ column.label }}</th>
                  }
                </tr>
              </thead>
              <tbody hlmTBody>
                @for (row of view().rows; track row.id) {
                  <tr hlmTr>
                    @for (column of view().columns; track column.key) {
                      <td hlmTd class="whitespace-nowrap">{{ row[column.key] }}</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  `,
})
export default class OperationsModulePage {
  private readonly _route = inject(ActivatedRoute);
  private readonly _data = toSignal(this._route.data, { initialValue: this._route.snapshot.data });

  protected readonly view = computed<ModuleView>(() => {
    const moduleName = String(this._data()['module'] ?? 'routes');

    switch (moduleName) {
      case 'operators':
        return this.operatorsView();
      case 'routes':
        return this.routesView();
      case 'fares':
        return this.faresView();
      case 'transactions':
        return this.transactionsView();
      case 'fleet':
        return this.fleetView();
      case 'conductors':
        return this.conductorsView();
      case 'evaluation':
        return this.evaluationView();
      case 'audit':
        return this.auditView();
      default:
        return this.routesView();
    }
  });

  private operatorsView(): ModuleView {
    return {
      eyebrow: 'Transit company registry',
      title: 'Operators',
      description: 'Manage operator organizations, contact owners, onboarding status, and service coverage records.',
      recordCount: `${YUGO_OPERATORS.length} operators`,
      stats: [
        { label: 'Operators', value: String(YUGO_OPERATORS.length), detail: 'Registered companies' },
        {
          label: 'Active',
          value: String(YUGO_OPERATORS.filter((operator) => operator.status === 'ACTIVE').length),
          detail: 'Approved operators',
        },
        {
          label: 'Pending',
          value: String(YUGO_OPERATORS.filter((operator) => operator.status === 'PENDING').length),
          detail: 'Needs review',
        },
      ],
      columns: this.columns(['Organization', 'Contact', 'Phone', 'Email', 'Status']),
      rows: YUGO_OPERATORS.map((operator) => ({
        id: operator.id,
        organization: operator.orgName,
        contact: operator.contactPerson,
        phone: operator.phone,
        email: operator.email,
        status: operator.status,
      })),
    };
  }

  private routesView(): ModuleView {
    return {
      eyebrow: 'Route and stop operations',
      title: 'Routes & Stops',
      description: 'Inspect active transit corridors, route endpoints, stop counts, fare rates, and assigned operators.',
      recordCount: `${YUGO_ROUTES.length} routes`,
      stats: [
        { label: 'Routes', value: String(YUGO_ROUTES.length), detail: 'Configured corridors' },
        { label: 'Stops', value: String(YUGO_STOPS.length), detail: 'Mapped stop points' },
        {
          label: 'Active routes',
          value: String(YUGO_ROUTES.filter((route) => route.status === 'ACTIVE').length),
          detail: 'Currently in service',
        },
      ],
      columns: this.columns(['Route', 'Origin', 'Destination', 'Stops', 'Operator', 'Status']),
      rows: YUGO_ROUTES.map((route) => ({
        id: String(route.id),
        route: `${route.routeNumber} · ${route.name}`,
        origin: route.originStop,
        destination: route.destinationStop,
        stops: String(route.stopCount),
        operator: this.operatorName(route.operatorId),
        status: route.status,
      })),
    };
  }

  private faresView(): ModuleView {
    const averageFare = YUGO_ROUTES.reduce((sum, route) => sum + route.farePerKm, 0) / YUGO_ROUTES.length;
    return {
      eyebrow: 'Fare policy control',
      title: 'Fare Management',
      description: 'Monitor fare-per-kilometer settings by route and compare estimated route pricing for QR and NFC trips.',
      recordCount: `${YUGO_ROUTES.length} fare rules`,
      stats: [
        { label: 'Average fare', value: `NPR ${averageFare.toFixed(2)}`, detail: 'Per kilometer' },
        {
          label: 'Highest rate',
          value: `NPR ${Math.max(...YUGO_ROUTES.map((route) => route.farePerKm)).toFixed(2)}`,
          detail: 'Per kilometer',
        },
        { label: 'Fare routes', value: String(YUGO_ROUTES.length), detail: 'Using configured rates' },
      ],
      columns: this.columns(['Route', 'Fare / Km', 'Stops', 'Estimated Fare', 'Status']),
      rows: YUGO_ROUTES.map((route) => ({
        id: String(route.id),
        route: route.name,
        fareKm: `NPR ${route.farePerKm.toFixed(2)}`,
        stops: String(route.stopCount),
        estimatedFare: `NPR ${Math.round(route.stopCount * route.farePerKm * 1.8)}`,
        status: route.status,
      })),
    };
  }

  private transactionsView(): ModuleView {
    const total = YUGO_TRANSACTIONS.reduce((sum, transaction) => sum + transaction.amountNpr, 0);
    return {
      eyebrow: 'Wallet transaction ledger',
      title: 'Transactions',
      description: 'Track top-ups, fare deductions, refunds, route references, and wallet movement for reconciliation.',
      recordCount: `${YUGO_TRANSACTIONS.length} transactions`,
      stats: [
        { label: 'Transactions', value: String(YUGO_TRANSACTIONS.length), detail: 'Ledger records' },
        { label: 'Volume', value: `NPR ${this.formatNumber(total)}`, detail: 'Total processed amount' },
        {
          label: 'Top-ups',
          value: String(YUGO_TRANSACTIONS.filter((transaction) => transaction.type === 'TOP_UP').length),
          detail: 'Wallet recharge records',
        },
      ],
      columns: this.columns(['Transaction', 'User', 'Type', 'Amount', 'Route', 'Time']),
      rows: YUGO_TRANSACTIONS.map((transaction) => ({
        id: transaction.id,
        transaction: transaction.id,
        user: this.userName(transaction.userId),
        type: transaction.type,
        amount: `NPR ${this.formatNumber(transaction.amountNpr)}`,
        route: transaction.routeId ? this.routeName(transaction.routeId) : 'Wallet',
        time: this.formatDate(transaction.createdAt),
      })),
    };
  }

  private fleetView(): ModuleView {
    const activeBuses = YUGO_BUSES.filter((bus) => Date.now() - new Date(bus.updatedAt).getTime() <= 6 * 60000);
    return {
      eyebrow: 'Live fleet monitoring',
      title: 'Fleet Monitoring',
      description: 'Review bus positions, battery levels, assigned routes, speed, heading, and freshness of telemetry.',
      recordCount: `${YUGO_BUSES.length} vehicles`,
      stats: [
        { label: 'Tracked buses', value: String(YUGO_BUSES.length), detail: 'Sending GPS telemetry' },
        { label: 'Recently active', value: String(activeBuses.length), detail: 'Updated within six minutes' },
        {
          label: 'Average battery',
          value: `${Math.round(YUGO_BUSES.reduce((sum, bus) => sum + bus.batteryPct, 0) / YUGO_BUSES.length)}%`,
          detail: 'Across fleet sample',
        },
      ],
      columns: this.columns(['Bus', 'Route', 'Speed', 'Heading', 'Battery', 'Updated']),
      rows: YUGO_BUSES.map((bus) => ({
        id: bus.busId,
        bus: bus.busId,
        route: this.routeName(bus.routeId),
        speed: `${bus.speedKmh} km/h`,
        heading: `${bus.headingDeg} deg`,
        battery: `${bus.batteryPct}%`,
        updated: this.relativeMinutes(bus.updatedAt),
      })),
    };
  }

  private conductorsView(): ModuleView {
    const conductors = YUGO_USERS.filter((user) => user.role === 'CONDUCTOR');
    return {
      eyebrow: 'Conductor operations',
      title: 'Conductors',
      description: 'Review conductor accounts and recent trip validation activity connected to fare collection workflows.',
      recordCount: `${conductors.length} conductors`,
      stats: [
        { label: 'Conductors', value: String(conductors.length), detail: 'Assigned staff accounts' },
        { label: 'Trips handled', value: String(YUGO_TRIPS.length), detail: 'Recorded trip validations' },
        {
          label: 'Completed trips',
          value: String(YUGO_TRIPS.filter((trip) => trip.status === 'COMPLETED').length),
          detail: 'Closed successfully',
        },
      ],
      columns: this.columns(['Conductor', 'Phone', 'Trips', 'Completed', 'Pending']),
      rows: conductors.map((conductor) => ({
        id: conductor.id,
        conductor: conductor.name,
        phone: conductor.phone,
        trips: String(YUGO_TRIPS.filter((trip) => trip.conductorId === conductor.id).length),
        completed: String(
          YUGO_TRIPS.filter((trip) => trip.conductorId === conductor.id && trip.status === 'COMPLETED').length,
        ),
        pending: String(
          YUGO_TRIPS.filter((trip) => trip.conductorId === conductor.id && trip.status === 'PENDING').length,
        ),
      })),
    };
  }

  private evaluationView(): ModuleView {
    return {
      eyebrow: 'Performance evaluation',
      title: 'Evaluation',
      description: 'Compare route utilization, trip revenue, completion health, and operational performance indicators.',
      recordCount: `${YUGO_ROUTES.length} records`,
      stats: [
        { label: 'Evaluated routes', value: String(YUGO_ROUTES.length), detail: 'Included in scorecard' },
        {
          label: 'Completed trips',
          value: String(YUGO_TRIPS.filter((trip) => trip.status === 'COMPLETED').length),
          detail: 'Used for completion rate',
        },
        {
          label: 'Trip revenue',
          value: `NPR ${this.formatNumber(YUGO_TRIPS.reduce((sum, trip) => sum + trip.fare, 0))}`,
          detail: 'Across sample trips',
        },
      ],
      columns: this.columns(['Route', 'Trips', 'Revenue', 'Completion', 'Operator']),
      rows: YUGO_ROUTES.map((route) => {
        const trips = YUGO_TRIPS.filter((trip) => trip.routeId === route.id);
        const completed = trips.filter((trip) => trip.status === 'COMPLETED').length;

        return {
          id: String(route.id),
          route: route.name,
          trips: String(trips.length),
          revenue: `NPR ${this.formatNumber(trips.reduce((sum, trip) => sum + trip.fare, 0))}`,
          completion: trips.length ? `${Math.round((completed / trips.length) * 100)}%` : '0%',
          operator: this.operatorName(route.operatorId),
        };
      }),
    };
  }

  private auditView(): ModuleView {
    return {
      eyebrow: 'Audit trail',
      title: 'Audit Logs',
      description: 'Inspect trip lifecycle events, fare outcomes, validation status, and route activity for review.',
      recordCount: `${YUGO_TRIPS.length} events`,
      stats: [
        { label: 'Audit events', value: String(YUGO_TRIPS.length), detail: 'Trip lifecycle records' },
        {
          label: 'Pending review',
          value: String(YUGO_TRIPS.filter((trip) => trip.status === 'PENDING').length),
          detail: 'Requires attention',
        },
        {
          label: 'Failed events',
          value: String(YUGO_TRIPS.filter((trip) => trip.status === 'FAILED').length),
          detail: 'Needs escalation',
        },
      ],
      columns: this.columns(['Event', 'User', 'Route', 'Boarded', 'Alighted', 'Status']),
      rows: YUGO_TRIPS.map((trip) => ({
        id: trip.id,
        event: trip.id,
        user: this.userName(trip.userId),
        route: this.routeName(trip.routeId),
        boarded: this.stopName(trip.boardStopId),
        alighted: this.stopName(trip.alightStopId),
        status: trip.status,
      })),
    };
  }

  private columns(labels: string[]): ModuleColumn[] {
    return labels.map((label) => ({
      label,
      key: label
        .replace(/[^a-zA-Z0-9]+(.)?/g, (_, character: string) => (character ? character.toUpperCase() : ''))
        .replace(/^./, (character) => character.toLowerCase()),
    }));
  }

  private operatorName(id: string): string {
    return YUGO_OPERATORS.find((operator) => operator.id === id)?.orgName ?? 'Unassigned';
  }

  private routeName(id: number): string {
    return YUGO_ROUTES.find((route) => route.id === id)?.routeNumber ?? `Route ${id}`;
  }

  private stopName(id: number): string {
    return YUGO_STOPS.find((stop) => stop.id === id)?.name ?? `Stop ${id}`;
  }

  private userName(id: string): string {
    return YUGO_USERS.find((user) => user.id === id)?.name ?? id;
  }

  private formatDate(value: string): string {
    return new Date(value).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private relativeMinutes(value: string): string {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
    return `${minutes} min ago`;
  }

  private formatNumber(value: number): string {
    return new Intl.NumberFormat('en-US').format(value);
  }
}
