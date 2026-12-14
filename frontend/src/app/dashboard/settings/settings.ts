import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CurrentSeason } from '../../core/models/settings.model';
import { SettingsService } from '../../core/services/settings-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { seasonLabels } from '../../core/utils/season';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-settings',
  styleUrl: './settings.css',
  templateUrl: './settings.html',
})
export class Settings {
  private _settingsService = inject(SettingsService);
  private _formBuilder = inject(NonNullableFormBuilder);

  readonly seasons: CurrentSeason[] = ['summer', 'winter'];
  seasonLabels = seasonLabels;

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  actionMessage = signal('');
  isSubmitting = signal(false);
  savedSeason = signal<CurrentSeason>('summer');

  seasonForm = this._formBuilder.group({
    season: this._formBuilder.control<CurrentSeason>('summer'),
  });

  constructor() {
    this._settingsService
      .getSettings()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.savedSeason.set(res.data.currentSeason);
          this.seasonForm.setValue({ season: res.data.currentSeason });
          this.status.set('ready');
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }

  save() {
    const season = this.seasonForm.getRawValue().season;
    this.isSubmitting.set(true);
    this.actionError.set('');
    this.actionMessage.set('');
    this._settingsService.updateSeason(season).subscribe({
      next: () => {
        this.savedSeason.set(season);
        this.actionMessage.set(
          `The store now shows ${seasonLabels[season].toLowerCase()} products.`,
        );
        this.isSubmitting.set(false);
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.isSubmitting.set(false);
      },
    });
  }
}
