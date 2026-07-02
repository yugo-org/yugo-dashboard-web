import { Component, inject } from '@angular/core';
import { AuthService } from '@core/auth/auth-service';
import OperatorTripsPage from './page';
import PassengerTripsPage from './passenger/page';

@Component({
  selector: 'yugo-trips-dispatch',
  imports: [OperatorTripsPage, PassengerTripsPage],
  template: `
    @if (isPassenger()) {
      <yugo-passenger-trips-page />
    } @else {
      <yugo-trips-page />
    }
  `,
})
export default class TripsDispatch {
  private readonly _auth = inject(AuthService);
  protected readonly isPassenger = this._auth.isPassenger;
}
