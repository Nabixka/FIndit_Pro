import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

@Injectable()
export class ReportItemsService {
    constructor(private databaseService: DatabaseService) {}

    async getReport(){
        const getData = await this.databaseService.connection("report_items")
        .select("*")

        return {
            message: "Success to report",
            data: getData
        }
    }

    // Create Report
    async createReport(
        file: Express.Multer.File, 
        data: {
            user_uuid: string, 
            user_username : string,
            title : string,
            description : string,
            location : string,
            category : string,
            status : string,
            reward : string  
        }){
            const payload = {
                image: file.path,
                ...data
            }

        const [insertReport] = await this.databaseService.connection("report_items")
            .insert(payload)
            .returning("*")

        return {
            message: "Success create report",
            data: insertReport
        }
    }

    // Delete Report
    async deleteReport(id: number){
        const del = await this.databaseService.connection("report_items")
        .delete()
        .where("id", id)
    }
}