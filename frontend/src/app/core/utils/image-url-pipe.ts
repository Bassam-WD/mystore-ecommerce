import { Pipe, PipeTransform } from '@angular/core';
import { env } from '../../../../environment/env';

@Pipe({ name: 'imageUrl' })
export class ImageUrlPipe implements PipeTransform {
  transform(fileName: string): string {
    return env.staticURL + fileName;
  }
}
