import {Provider} from "@nestjs/common";
import { google } from "googleapis";
export const googleApiProvider: Provider[] = [
    {
        provide: 'GOOGLE_API_CLIENT',
        useFactory: () => {
            const auth = new google.auth.OAuth2({
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                redirectUri: process.env.GOOGLE_REDIRECT_URI,
            });
            return auth;
        }
    }
]