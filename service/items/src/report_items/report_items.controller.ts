import { BadRequestException, Body, Controller, Delete, Get, HttpCode, MaxFileSizeValidator, Param, ParseFilePipe, ParseIntPipe, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ReportItemsService } from './report_items.service.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { DiskFileTypeValidator } from '../validation/file.validation.js';

@Controller('report-items')
export class ReportItemsController {
  constructor(private readonly reportItemsService: ReportItemsService) {}
  @Get()
  getAllReport(){
    return this.reportItemsService.getReport()
  }

  @Post()
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination(req, file, callback) {
        if(!existsSync('./uploads/items')) {
          mkdirSync('./uploads/items', { recursive: true });
        }
        callback(null, './uploads/items')
      },
      filename(req, file, callback) {
        const unique = Date.now() + Math.round(Math.random() * 1e9)
      callback(null, `${unique}-${file.originalname}${extname(file.originalname)}`)
      },
    })
  }))
  createReport(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new DiskFileTypeValidator({ allowedMimeTypes: ['image/jpeg']})
        ]
      })
    ) file: Express.Multer.File,
    @Body() data: {
      user_uuid: string, 
      user_username : string,
      title : string,
      description : string,
      location : string,
      category : string,
      status : string,
      reward : string 
    }
  ){
    if(!file) throw new BadRequestException("Must be filled")
    return this.reportItemsService.createReport(file, data)
  }

  @Delete('/:report_id')
  @HttpCode(204)
  deleteReport(
    @Param('report_id', ParseIntPipe) report_id: number
  ){
    this.reportItemsService.deleteReport(report_id)
  }
}