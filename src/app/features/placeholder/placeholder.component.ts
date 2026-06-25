import { Component, OnDestroy, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  MOCK_BUS_POSITIONS,
  MOCK_OPERATORS,
  MOCK_ROUTES,
  MOCK_STOPS,
  MOCK_TRANSACTIONS,
  MOCK_TRIPS,
  MOCK_USERS
} from '@core/mock-data';

interface ModuleColumn {
  key: string;
  label: string;
}

interface ModuleRow {
  [key: string]: string;
}

interface ModuleStat {
  label: string;
  value: string;
  detail: string;
}

interface ModuleView {
  eyebrow: string;
  description: string;
  stats: ModuleStat[];
  columns: ModuleColumn[];
  rows: ModuleRow[];
}

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6 pb-6">
      <section class="rounded-xl border border-yugo-border bg-white p-6 shadow-sm">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p class="text-sm font-semibold uppercase tracking-wide text-yugo-primary">{{ view().eyebrow }}</p>
            <h1 class="mt-2 text-2xl font-semibold text-yugo-ink">{{ title() }}</h1>
            <p class="mt-2 max-w-3xl text-body text-yugo-ink-secondary">{{ view().description }}</p>
          </div>

          <a routerLink="/dashboard" class="yugo-btn yugo-btn-secondary w-fit">
            Back to Dashboard
          </a>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
        @for (stat of view().stats; track stat.label) {
          <article class="rounded-xl border border-yugo-border bg-white p-5 shadow-sm">
            <p class="text-sm text-yugo-ink-secondary">{{ stat.label }}</p>
            <p class="mt-2 text-2xl font-semibold text-yugo-ink">{{ stat.value }}</p>
            <p class="mt-1 text-sm text-yugo-ink-muted">{{ stat.detail }}</p>
          </article>
        }
      </section>

      <section class="rounded-xl border border-yugo-border bg-white shadow-sm">
        <div class="border-b border-yugo-border px-6 py-4">
          <h2 class="text-heading font-semibold text-yugo-ink">{{ title() }} overview</h2>
          <p class="mt-1 text-body text-yugo-ink-secondary">Operational records loaded from the current dashboard dataset.</p>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-yugo-border bg-yugo-bg-page/70">
                @for (column of view().columns; track column.key) {
                  <th class="whitespace-nowrap px-4 py-3 text-left text-sm font-semibold text-yugo-ink-secondary">
                    {{ column.label }}
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of view().rows; track row['id']) {
                <tr class="border-b border-yugo-border-light transition-colors hover:bg-yugo-primary-tint">
                  @for (column of view().columns; track column.key) {
                    <td class="whitespace-nowrap px-4 py-3 text-sm text-yugo-ink">
                      {{ row[column.key] }}
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `
})
export class PlaceholderComponent implements OnDestroy {
  title = signal('Module');
  view = computed(() => this.buildView(this.title()));
  private routeDataSubscription: Subscription;

  constructor(private route: ActivatedRoute) {
    this.routeDataSubscription = this.route.data.subscribe((data) => {
      this.title.set(data['title'] || 'Module');
    });
  }

  ngOnDestroy(): void {
    this.routeDataSubscription.unsubscribe();
  }

  private buildView(title: string): ModuleView {
    switch (title) {
      case 'Users':
        return this.usersView();
      case 'Operators':
        return this.operatorsView();
      case 'Routes & Stops':
        return this.routesView();
      case 'Fare Management':
        return this.faresView();
      case 'Transactions':
        return this.transactionsView();
      case 'Fleet Monitoring':
        return this.fleetView();
      case 'Conductors':
        return this.conductorsView();
      case 'Evaluation':
        return this.evaluationView();
      case 'Audit Logs':
        return this.auditView();
      case 'Settings':
        return this.settingsView();
      default:
        return this.routesView();
    }
  }

  private usersView(): ModuleView {
    return {
      eyebrow: 'Passenger and staff directory',
      description: 'Review wallet users, conductors, roles, user categories, and account balances across the Yugo network.',
      stats: [
        { label: 'Total users', value: String(MOCK_USERS.length), detail: 'Registered demo accounts' },
        { label: 'Passengers', value: String(MOCK_USERS.filter((user) => user.role === 'PASSENGER').length), detail: 'Wallet-enabled riders' },
        { label: 'Wallet balance', value: `NPR ${this.formatNumber(MOCK_USERS.reduce((sum, user) => sum + user.walletBalance, 0))}`, detail: 'Across listed users' }
      ],
      columns: this.columns(['Name', 'Role', 'User Type', 'Phone', 'Wallet']),
      rows: MOCK_USERS.map((user) => ({
        id: user.id,
        name: user.name,
        role: user.role,
        userType: user.userType,
        phone: user.phone,
        wallet: `NPR ${this.formatNumber(user.walletBalance)}`
      }))
    };
  }

  private operatorsView(): ModuleView {
    return {
      eyebrow: 'Transit company registry',
      description: 'Manage operator organizations, contact owners, onboarding status, and service coverage records.',
      stats: [
        { label: 'Operators', value: String(MOCK_OPERATORS.length), detail: 'Registered companies' },
        { label: 'Active', value: String(MOCK_OPERATORS.filter((operator) => operator.status === 'ACTIVE').length), detail: 'Approved operators' },
        { label: 'Pending', value: String(MOCK_OPERATORS.filter((operator) => operator.status === 'PENDING').length), detail: 'Needs review' }
      ],
      columns: this.columns(['Organization', 'Contact', 'Phone', 'Email', 'Status']),
      rows: MOCK_OPERATORS.map((operator) => ({
        id: operator.id,
        organization: operator.orgName,
        contact: operator.contactPerson,
        phone: operator.phone,
        email: operator.email,
        status: operator.status
      }))
    };
  }

  private routesView(): ModuleView {
    return {
      eyebrow: 'Route and stop operations',
      description: 'Inspect active transit corridors, route endpoints, stop counts, fare rates, and assigned operators.',
      stats: [
        { label: 'Routes', value: String(MOCK_ROUTES.length), detail: 'Configured corridors' },
        { label: 'Stops', value: String(MOCK_STOPS.length), detail: 'Mapped stop points' },
        { label: 'Active routes', value: String(MOCK_ROUTES.filter((route) => route.status === 'ACTIVE').length), detail: 'Currently in service' }
      ],
      columns: this.columns(['Route', 'Origin', 'Destination', 'Stops', 'Operator', 'Status']),
      rows: MOCK_ROUTES.map((route) => ({
        id: String(route.id),
        route: `${route.routeNumber} · ${route.name}`,
        origin: route.originStop,
        destination: route.destinationStop,
        stops: String(route.stopCount),
        operator: this.operatorName(route.operatorId),
        status: route.status
      }))
    };
  }

  private faresView(): ModuleView {
    const averageFare = MOCK_ROUTES.reduce((sum, route) => sum + route.farePerKm, 0) / MOCK_ROUTES.length;
    return {
      eyebrow: 'Fare policy control',
      description: 'Monitor fare-per-kilometer settings by route and compare estimated route pricing for QR/NFC trips.',
      stats: [
        { label: 'Average fare', value: `NPR ${averageFare.toFixed(2)}`, detail: 'Per kilometer' },
        { label: 'Highest rate', value: `NPR ${Math.max(...MOCK_ROUTES.map((route) => route.farePerKm)).toFixed(2)}`, detail: 'Per kilometer' },
        { label: 'Fare routes', value: String(MOCK_ROUTES.length), detail: 'Using configured rates' }
      ],
      columns: this.columns(['Route', 'Fare / Km', 'Stops', 'Estimated Fare', 'Status']),
      rows: MOCK_ROUTES.map((route) => ({
        id: String(route.id),
        route: route.name,
        fareKm: `NPR ${route.farePerKm.toFixed(2)}`,
        stops: String(route.stopCount),
        estimatedFare: `NPR ${Math.round(route.stopCount * route.farePerKm * 1.8)}`,
        status: route.status
      }))
    };
  }

  private transactionsView(): ModuleView {
    const total = MOCK_TRANSACTIONS.reduce((sum, transaction) => sum + transaction.amountNpr, 0);
    return {
      eyebrow: 'Wallet transaction ledger',
      description: 'Track top-ups, fare deductions, refunds, route references, and wallet movement for reconciliation.',
      stats: [
        { label: 'Transactions', value: String(MOCK_TRANSACTIONS.length), detail: 'Ledger records' },
        { label: 'Volume', value: `NPR ${this.formatNumber(total)}`, detail: 'Total processed amount' },
        { label: 'Top-ups', value: String(MOCK_TRANSACTIONS.filter((transaction) => transaction.type === 'TOP_UP').length), detail: 'Wallet recharge records' }
      ],
      columns: this.columns(['Transaction', 'User', 'Type', 'Amount', 'Route', 'Time']),
      rows: MOCK_TRANSACTIONS.map((transaction) => ({
        id: transaction.id,
        transaction: transaction.id,
        user: this.userName(transaction.userId),
        type: transaction.type,
        amount: `NPR ${this.formatNumber(transaction.amountNpr)}`,
        route: transaction.routeId ? this.routeName(transaction.routeId) : 'Wallet',
        time: this.formatDate(transaction.createdAt)
      }))
    };
  }

  private fleetView(): ModuleView {
    const activeBuses = MOCK_BUS_POSITIONS.filter((bus) => new Date(bus.updatedAt).getTime() > Date.now() - 6 * 60000);
    return {
      eyebrow: 'Live fleet monitoring',
      description: 'Review bus positions, battery levels, assigned routes, speed, heading, and freshness of telemetry.',
      stats: [
        { label: 'Tracked buses', value: String(MOCK_BUS_POSITIONS.length), detail: 'Sending GPS telemetry' },
        { label: 'Recently active', value: String(activeBuses.length), detail: 'Updated within six minutes' },
        { label: 'Average battery', value: `${Math.round(MOCK_BUS_POSITIONS.reduce((sum, bus) => sum + bus.batteryPct, 0) / MOCK_BUS_POSITIONS.length)}%`, detail: 'Across fleet sample' }
      ],
      columns: this.columns(['Bus', 'Route', 'Speed', 'Heading', 'Battery', 'Updated']),
      rows: MOCK_BUS_POSITIONS.map((bus) => ({
        id: bus.busId,
        bus: bus.busId,
        route: this.routeName(bus.routeId),
        speed: `${bus.speedKmh} km/h`,
        heading: `${bus.headingDeg} deg`,
        battery: `${bus.batteryPct}%`,
        updated: this.relativeMinutes(bus.updatedAt)
      }))
    };
  }

  private conductorsView(): ModuleView {
    const conductors = MOCK_USERS.filter((user) => user.role === 'CONDUCTOR');
    return {
      eyebrow: 'Conductor operations',
      description: 'Review conductor accounts and recent trip validation activity connected to fare collection workflows.',
      stats: [
        { label: 'Conductors', value: String(conductors.length), detail: 'Assigned staff accounts' },
        { label: 'Trips handled', value: String(MOCK_TRIPS.length), detail: 'Recorded trip validations' },
        { label: 'Completed trips', value: String(MOCK_TRIPS.filter((trip) => trip.status === 'COMPLETED').length), detail: 'Closed successfully' }
      ],
      columns: this.columns(['Conductor', 'Phone', 'Trips', 'Completed', 'Pending']),
      rows: conductors.map((conductor) => ({
        id: conductor.id,
        conductor: conductor.name,
        phone: conductor.phone,
        trips: String(MOCK_TRIPS.filter((trip) => trip.conductorId === conductor.id).length),
        completed: String(MOCK_TRIPS.filter((trip) => trip.conductorId === conductor.id && trip.status === 'COMPLETED').length),
        pending: String(MOCK_TRIPS.filter((trip) => trip.conductorId === conductor.id && trip.status === 'PENDING').length)
      }))
    };
  }

  private evaluationView(): ModuleView {
    return {
      eyebrow: 'Performance evaluation',
      description: 'Compare route utilization, trip revenue, completion health, and operational performance indicators.',
      stats: [
        { label: 'Evaluated routes', value: String(MOCK_ROUTES.length), detail: 'Included in scorecard' },
        { label: 'Completed trips', value: String(MOCK_TRIPS.filter((trip) => trip.status === 'COMPLETED').length), detail: 'Used for completion rate' },
        { label: 'Trip revenue', value: `NPR ${this.formatNumber(MOCK_TRIPS.reduce((sum, trip) => sum + trip.fare, 0))}`, detail: 'Across sample trips' }
      ],
      columns: this.columns(['Route', 'Trips', 'Revenue', 'Completion', 'Operator']),
      rows: MOCK_ROUTES.map((route) => {
        const trips = MOCK_TRIPS.filter((trip) => trip.routeId === route.id);
        const completed = trips.filter((trip) => trip.status === 'COMPLETED').length;
        return {
          id: String(route.id),
          route: route.name,
          trips: String(trips.length),
          revenue: `NPR ${this.formatNumber(trips.reduce((sum, trip) => sum + trip.fare, 0))}`,
          completion: trips.length ? `${Math.round((completed / trips.length) * 100)}%` : '0%',
          operator: this.operatorName(route.operatorId)
        };
      })
    };
  }

  private auditView(): ModuleView {
    return {
      eyebrow: 'Audit trail',
      description: 'Inspect trip lifecycle events, fare outcomes, validation status, and route activity for review.',
      stats: [
        { label: 'Audit events', value: String(MOCK_TRIPS.length), detail: 'Trip lifecycle records' },
        { label: 'Pending review', value: String(MOCK_TRIPS.filter((trip) => trip.status === 'PENDING').length), detail: 'Requires attention' },
        { label: 'Failed events', value: String(MOCK_TRIPS.filter((trip) => trip.status === 'FAILED').length), detail: 'Needs escalation' }
      ],
      columns: this.columns(['Event', 'User', 'Route', 'Boarded', 'Alighted', 'Status']),
      rows: MOCK_TRIPS.map((trip) => ({
        id: trip.id,
        event: trip.id,
        user: this.userName(trip.userId),
        route: this.routeName(trip.routeId),
        boarded: this.stopName(trip.boardStopId),
        alighted: this.stopName(trip.alightStopId),
        status: trip.status
      }))
    };
  }

  private settingsView(): ModuleView {
    const rows = [
      { id: 'roles', setting: 'Role-based access', area: 'Security', owner: 'Super Admin', status: 'Enabled' },
      { id: 'wallets', setting: 'Wallet reconciliation', area: 'Finance', owner: 'Operations', status: 'Enabled' },
      { id: 'gps', setting: 'Fleet telemetry refresh', area: 'Fleet', owner: 'Operator', status: 'Every 2 min' },
      { id: 'audit', setting: 'Trip audit retention', area: 'Compliance', owner: 'Super Admin', status: 'Active' }
    ];
    return {
      eyebrow: 'System configuration',
      description: 'Review operational settings for role access, wallet controls, fleet telemetry, and audit retention.',
      stats: [
        { label: 'Settings', value: String(rows.length), detail: 'Configured controls' },
        { label: 'Security controls', value: '1', detail: 'Role access rule' },
        { label: 'Operational areas', value: '4', detail: 'Covered by settings' }
      ],
      columns: this.columns(['Setting', 'Area', 'Owner', 'Status']),
      rows
    };
  }

  private columns(labels: string[]): ModuleColumn[] {
    return labels.map((label) => ({
      label,
      key: label.replace(/[^a-zA-Z0-9]+(.)?/g, (_, character: string) => character ? character.toUpperCase() : '').replace(/^./, (character) => character.toLowerCase())
    }));
  }

  private operatorName(id: string): string {
    return MOCK_OPERATORS.find((operator) => operator.id === id)?.orgName || 'Unassigned';
  }

  private routeName(id: number): string {
    return MOCK_ROUTES.find((route) => route.id === id)?.routeNumber || `Route ${id}`;
  }

  private stopName(id: number): string {
    return MOCK_STOPS.find((stop) => stop.id === id)?.name || `Stop ${id}`;
  }

  private userName(id: string): string {
    return MOCK_USERS.find((user) => user.id === id)?.name || id;
  }

  private formatDate(value: string): string {
    return new Date(value).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
