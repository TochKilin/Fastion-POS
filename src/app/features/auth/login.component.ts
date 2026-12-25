import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="login-page">
      <div class="login-brand">
        <div class="brand-mark">S</div>
        <div><strong>SOVANN</strong><small>FASHION POS</small></div>
      </div>
      <form class="login-card" (ngSubmit)="submit()">
        <div class="login-emblem">S</div>
        <p class="eyebrow">SOVANN FASHION BOUTIQUE</p>
        <h1>សូមស្វាគមន៍មកវិញ</h1>
        <p class="muted">ចូលប្រើគណនីសាកល្បង ដើម្បីបន្តទៅផ្ទាំងគ្រប់គ្រង។</p>
        <label
          >គណនីសាកល្បង
          <select name="account" [(ngModel)]="name">
            @for (user of auth.demoUsers; track user.email) {
              <option [value]="user.name">{{ user.name }} · {{ user.role }}</option>
            }
          </select>
        </label>
        <label
          >ពាក្យសម្ងាត់
          <input
            name="password"
            type="password"
            [(ngModel)]="password"
            placeholder="ទុកទទេ ឬប្រើ demo123"
        /></label>
        @if (error()) {
          <p class="login-error">{{ error() }}</p>
        }
        <button class="btn primary full login-submit" type="submit">ចូលប្រើគណនី &nbsp; →</button>
        <small class="login-note">Demo account · ពាក្យសម្ងាត់អាចទុកទទេ</small>
      </form>
      <div class="login-footer">SOVANN POS · CLOTHING RETAIL MANAGEMENT</div>
    </main>
  `,
})
export class LoginComponent {
  readonly auth = inject(AuthService);
  name = 'Sokha Chan';
  password = '';
  readonly error = signal('');
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  submit(): void {
    if (!this.auth.login(this.name, this.password)) {
      this.error.set('ពាក្យសម្ងាត់មិនត្រឹមត្រូវ។ សូមប្រើ demo123 ឬទុកទទេ។');
      return;
    }
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : '/dashboard');
  }
}
