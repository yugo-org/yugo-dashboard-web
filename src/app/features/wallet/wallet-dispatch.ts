import { Component, inject } from '@angular/core';
import { AuthService } from '@core/auth/auth-service';
import AdminWalletPage from './page';
import PassengerWalletPage from './passenger/page';

@Component({
  selector: 'yugo-wallet-dispatch',
  imports: [AdminWalletPage, PassengerWalletPage],
  template: `
    @if (isPassenger()) {
      <yugo-passenger-wallet-page />
    } @else {
      <yugo-wallet-page />
    }
  `,
})
export default class WalletDispatch {
  private readonly _auth = inject(AuthService);
  protected readonly isPassenger = this._auth.isPassenger;
}
