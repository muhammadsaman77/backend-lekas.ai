import { Inject, Injectable } from "@nestjs/common";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";



@Injectable()
export class FileService {
    constructor(@Inject("S3_CLIENT") private readonly s3: S3Client) {
    }
    async uploadFileToS3(file: Express.Multer.File, keyName: string) {
        const body = file.buffer;
        const command = new PutObjectCommand({
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: keyName,
            Body: body,
        });
        const data = await this.s3.send(command);
        return data;
    }
}