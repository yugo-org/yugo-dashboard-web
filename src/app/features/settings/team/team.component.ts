import { Component, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { TranslocoModule } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMail, lucideTrash2 } from '@ng-icons/lucide';

import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinner } from '@spartan-ng/helm/spinner';

interface TeamMember {
  id: number;
  avatar: string;
  name: string;
  email: string;
  role: 'operator' | 'orgManager' | 'admin';
}

@Component({
  selector: 'adm-settings-team',
  templateUrl: './team.component.html',

  imports: [
    HlmAvatarImports,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
    HlmInputGroupImports,
    HlmSelectImports,
    HlmSpinner,
    FormField,
    FormRoot,
    NgIcon,
    TranslocoModule,
  ],
  providers: [provideIcons({ lucideMail, lucideTrash2 })],
})
export class SettingsTeam {
  // ==========================================
  // State
  // ==========================================

  protected readonly members = signal<TeamMember[]>([
    {
      id: 1,
      avatar: 'https://i.pravatar.cc/150?u=platform-admin',
      name: 'Platform Admin',
      email: 'admin@yugo.local',
      role: 'admin',
    },
    {
      id: 2,
      avatar: 'https://i.pravatar.cc/150?u=org-manager',
      name: 'Organization Manager',
      email: 'manager@yugo.local',
      role: 'orgManager',
    },
    {
      id: 3,
      avatar: 'https://i.pravatar.cc/150?u=operator',
      name: 'Route Operator',
      email: 'operator@yugo.local',
      role: 'operator',
    },
  ]);

  protected readonly roles = ['operator', 'orgManager', 'admin'];

  protected readonly addMemberModel = signal({
    email: '',
    role: 'operator' as 'operator' | 'orgManager' | 'admin',
  });

  protected readonly addMemberForm = form(
    this.addMemberModel,
    (schema) => {
      required(schema.email);
    },
    {
      submission: {
        action: async () => this.addMember(),
      },
    }
  );

  // ==========================================
  // Public Methods
  // ==========================================

  removeMember(memberId: number): void {
    this.members.update((members) => members.filter((member) => member.id !== memberId));
  }

  // ==========================================
  // Private Methods
  // ==========================================

  private async addMember(): Promise<void> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const newMember: TeamMember = {
      id: this.members().length + 1,
      avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(this.addMemberModel().email)}`,
      name: this.addMemberModel().email.split('@')[0],
      email: this.addMemberModel().email,
      role: this.addMemberModel().role,
    };
    this.members.update((members) => [...members, newMember]);
    this.addMemberModel.set({ email: '', role: 'operator' });
  }
}
