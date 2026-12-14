import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ICategory, ICategoryNode } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category-service';
import { getErrorMessage } from '../../core/utils/error-message';

interface ICategoryRow {
  category: ICategory;
  isMain: boolean;
}

const nameValidators = [Validators.required, Validators.minLength(2), Validators.maxLength(50)];

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-categories',
  styleUrl: './categories.css',
  templateUrl: './categories.html',
})
export class Categories {
  private _categoryService = inject(CategoryService);
  private _formBuilder = inject(NonNullableFormBuilder);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  isBusy = signal(false);
  tree = signal<ICategoryNode[]>([]);
  editingId = signal<string | null>(null);

  rows = computed(() =>
    this.tree().flatMap((node): ICategoryRow[] => [
      { category: node.category, isMain: true },
      ...node.subcategories.map((category) => ({ category, isMain: false })),
    ]),
  );

  addForm = this._formBuilder.group({
    name: ['', nameValidators],
    parentId: [''],
  });

  renameForm = this._formBuilder.group({
    name: ['', nameValidators],
  });

  constructor() {
    this._load();
  }

  add() {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }
    const { name, parentId } = this.addForm.getRawValue();
    this._run(
      this._categoryService.createCategory(
        parentId ? { name: name.trim(), parentId } : { name: name.trim() },
      ),
      () => this.addForm.reset(),
    );
  }

  startRename(category: ICategory) {
    this.actionError.set('');
    this.editingId.set(category._id);
    this.renameForm.reset({ name: category.name });
  }

  cancelRename() {
    this.editingId.set(null);
  }

  rename(category: ICategory) {
    if (this.renameForm.invalid) {
      this.renameForm.markAllAsTouched();
      return;
    }
    const name = this.renameForm.getRawValue().name.trim();
    if (name === category.name) {
      this.editingId.set(null);
      return;
    }
    this._run(this._categoryService.renameCategory(category._id, name), () =>
      this.editingId.set(null),
    );
  }

  delete(category: ICategory) {
    if (!confirm(`Delete "${category.name}"?`)) {
      return;
    }
    this._run(this._categoryService.deleteCategory(category._id));
  }

  private _run(request: Observable<unknown>, onSuccess?: () => void) {
    this.isBusy.set(true);
    this.actionError.set('');
    request.subscribe({
      next: () => {
        onSuccess?.();
        this._load();
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.isBusy.set(false);
      },
    });
  }

  private _load() {
    this._categoryService.loadCategoryTree().subscribe({
      next: (tree) => {
        this.tree.set(tree);
        this.status.set('ready');
        this.isBusy.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.status.set('error');
        this.isBusy.set(false);
      },
    });
  }
}
