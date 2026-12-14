import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ICanDeactivate } from '../../../core/models/canDeactivate.model';
import { ICategoryNode } from '../../../core/models/category.model';
import { IProduct, IProductData, Season } from '../../../core/models/product.model';
import { CategoryService } from '../../../core/services/category-service';
import { ProductService } from '../../../core/services/product-service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { ImageUrlPipe } from '../../../core/utils/image-url-pipe';
import { seasonLabels, seasons } from '../../../core/utils/season';

interface ISelectedImage {
  file: File;
  previewUrl: string;
}

const maxImages = 5;
const maxImageSize = 2 * 1024 * 1024;
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

function getChanges(next: IProductData, current: IProduct): Partial<IProductData> {
  const changes: Partial<IProductData> = {};
  for (const key of Object.keys(next) as (keyof IProductData)[]) {
    if (next[key] !== current[key]) {
      Object.assign(changes, { [key]: next[key] });
    }
  }
  return changes;
}

@Component({
  imports: [ReactiveFormsModule, RouterLink, ImageUrlPipe],
  selector: 'app-product-form',
  styleUrl: './product-form.css',
  templateUrl: './product-form.html',
})
export class ProductForm implements ICanDeactivate {
  private _productService = inject(ProductService);
  private _categoryService = inject(CategoryService);
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _formBuilder = inject(NonNullableFormBuilder);
  private _isSaved = false;

  readonly maxImages = maxImages;
  seasons = seasons;
  seasonLabels = seasonLabels;

  slug = this._route.snapshot.paramMap.get('slug');
  status = signal<'loading' | 'ready' | 'error'>(this.slug ? 'loading' : 'ready');
  errorMessage = signal('');
  submitError = signal('');
  isSubmitting = signal(false);
  product = signal<IProduct | null>(null);
  categoryTree = signal<ICategoryNode[]>([]);
  categoriesError = signal('');
  selectedImages = signal<ISelectedImage[]>([]);
  imageError = signal('');

  productForm = this._formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(500)]],
    price: this._formBuilder.control<number | null>(null, [Validators.required, Validators.min(0)]),
    qty: this._formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(0),
      Validators.pattern(/^\d+$/),
    ]),
    season: this._formBuilder.control<Season>('all'),
    categoryId: ['', Validators.required],
    isAvailable: [true],
    isNewArrival: [false],
    isBestSeller: [false],
  });

  mainCategoryControl = new FormControl('', { nonNullable: true });
  mainCategoryId = toSignal(this.mainCategoryControl.valueChanges, { initialValue: '' });
  subcategories = computed(
    () =>
      this.categoryTree().find((node) => node.category._id === this.mainCategoryId())
        ?.subcategories ?? [],
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this._revokePreviews(this.selectedImages()));

    this._categoryService
      .loadCategoryTree()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (tree) => {
          this.categoryTree.set(tree);
          this._selectMainCategory();
        },
        error: (err: unknown) => this.categoriesError.set(getErrorMessage(err)),
      });

    if (this.slug) {
      this._productService
        .getProductBySlug(this.slug)
        .pipe(takeUntilDestroyed())
        .subscribe({
          next: (res) => {
            this.product.set(res.data);
            this.productForm.reset({
              name: res.data.name,
              description: res.data.description,
              price: res.data.price,
              qty: res.data.qty,
              season: res.data.season,
              categoryId: res.data.categoryId,
              isAvailable: res.data.isAvailable,
              isNewArrival: res.data.isNewArrival,
              isBestSeller: res.data.isBestSeller,
            });
            this._selectMainCategory();
            this.status.set('ready');
          },
          error: (err: unknown) => {
            this.errorMessage.set(getErrorMessage(err));
            this.status.set('error');
          },
        });
    }
  }

  canDeactivate() {
    const hasChanges = this.productForm.dirty || this.selectedImages().length > 0;
    if (!this._isSaved && hasChanges) {
      return confirm('You have unsaved changes. Leave this page?');
    }
    return true;
  }

  onMainCategoryChange() {
    const categoryId = this.productForm.controls.categoryId;
    categoryId.setValue('');
    categoryId.markAsDirty();
  }

  onImagesSelected(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    const rejected: string[] = [];
    const accepted: ISelectedImage[] = [];
    let room = maxImages - this.selectedImages().length;
    for (const file of files) {
      if (!allowedImageTypes.includes(file.type)) {
        rejected.push(`${file.name} is not a JPG, PNG, WEBP or AVIF image.`);
      } else if (file.size > maxImageSize) {
        rejected.push(`${file.name} is larger than 2 MB.`);
      } else if (room <= 0) {
        rejected.push(`${file.name} was skipped: up to ${maxImages} images are allowed.`);
      } else {
        accepted.push({ file, previewUrl: URL.createObjectURL(file) });
        room--;
      }
    }
    this.selectedImages.update((images) => [...images, ...accepted]);
    this.imageError.set(rejected.join(' '));
  }

  removeImage(image: ISelectedImage) {
    this._revokePreviews([image]);
    this.selectedImages.update((images) => images.filter((item) => item !== image));
  }

  onSubmit() {
    const product = this.product();
    if (!product && !this.selectedImages().length) {
      this.imageError.set('Add at least one image.');
    }
    if (this.productForm.invalid || (!product && !this.selectedImages().length)) {
      this.productForm.markAllAsTouched();
      return;
    }
    const value = this.productForm.getRawValue();
    const data: IProductData = { ...value, price: value.price ?? 0, qty: value.qty ?? 0 };

    if (product) {
      const changes = getChanges(data, product);
      if (!Object.keys(changes).length) {
        this._finish();
        return;
      }
      this._save(this._productService.updateProduct(product._id, changes));
    } else {
      this._save(
        this._productService.createProduct(
          data,
          this.selectedImages().map((image) => image.file),
        ),
      );
    }
  }

  private _save(request: Observable<unknown>) {
    this.isSubmitting.set(true);
    this.submitError.set('');
    request.subscribe({
      next: () => this._finish(),
      error: (err: unknown) => {
        this.submitError.set(getErrorMessage(err));
        this.isSubmitting.set(false);
      },
    });
  }

  private _finish() {
    this._isSaved = true;
    this._router.navigate(['/dashboard/products']);
  }

  private _selectMainCategory() {
    const categoryId = this.productForm.controls.categoryId.value;
    const parent = this.categoryTree().find((node) =>
      node.subcategories.some((subcategory) => subcategory._id === categoryId),
    );
    if (parent) {
      this.mainCategoryControl.setValue(parent.category._id);
    }
  }

  private _revokePreviews(images: ISelectedImage[]) {
    for (const image of images) {
      URL.revokeObjectURL(image.previewUrl);
    }
  }
}
