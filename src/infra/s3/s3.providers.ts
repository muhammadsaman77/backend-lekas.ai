import { Provider } from "@nestjs/common";
import {HeadBucketCommand, S3Client} from "@aws-sdk/client-s3";

export const s3Provider: Provider[] = [
    {
        provide: 'S3_CLIENT',
        useFactory: async () => {
            const client = new S3Client({
                forcePathStyle: true,
                endpoint: process.env.AWS_URL,
                region: process.env.AWS_REGION,
                credentials: {
                    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
                    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
                }

            });
            const bucketName = process.env.AWS_BUCKET_NAME || '';   
               try {

                   await client.send(new HeadBucketCommand({ Bucket: bucketName }))
                   console.log(`Bucket ${bucketName} exists.`);    
               }catch (error: any) {
                   if (error?.$metadata?.httpStatusCode === 404) {
                       console.error(`Bucket ${bucketName} does not exist.`);
                   }
                     throw error; 

                }                    
            return client;
        }
    }]