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

    // Get Report With Limit (For Landing Page)
    async getReportWithLimit(){
        const db = await this.databaseService.connection
        const [Animal, Items, Person] = await Promise.all([
            db("report_items")
            .select("*")
            .where("category", "Animal")
            .orderBy('id', 'desc')
            .limit(10),

            db("report_items")
            .select()
            .where("category", "Items")
            .orderBy('id', 'desc')
            .limit(10),

            db("report_items")
            .select()
            .where("category", "Human")
            .orderBy('id', 'desc')
            .limit(10)
        ])

        return {
            message: "Success get report",
            data: {
                Animal: Animal,
                Items: Items,
                Person: Person
            }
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