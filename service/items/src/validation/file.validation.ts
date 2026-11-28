import { FileValidator } from '@nestjs/common';

export class DiskFileTypeValidator extends FileValidator<{ allowedMimeTypes: string[] }> {
  isValid(file?: Express.Multer.File): boolean {
    if (!file) return false;
    return this.validationOptions.allowedMimeTypes.includes(file.mimetype);
  }

  buildErrorMessage(): string {
    return `Tipe file harus berupa: ${this.validationOptions.allowedMimeTypes.join(', ')}`;
  }
}