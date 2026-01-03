import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { OAuth2Client } from "google-auth-library";
import { Repository } from "typeorm";
import { OAuthToken } from "../oauth/oauth-token.entity";
import { ulid } from "ulid";
import { OAuthState } from "../oauth/oatuh-state.entity";
import { google } from "googleapis";
@Injectable()
export class GoogleService {
    constructor(
        @Inject('GOOGLE_API_CLIENT') private readonly oauthClient: OAuth2Client,
        @InjectRepository(OAuthToken) private readonly oauthTokenRepository: Repository<OAuthToken>,
        @InjectRepository(OAuthState) private readonly oauthStateRepository: Repository<OAuthState>,
    ) { }
   async getAuthUrl(userId: string) {
        const state = ulid();
        await this.oauthStateRepository.save({
            state: state,
            userId: userId,
            expiresAt : new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
        });
        return this.oauthClient.generateAuthUrl({
            access_type: 'offline',
            scope: [
                'https://www.googleapis.com/auth/forms.body',
                'https://www.googleapis.com/auth/forms.responses.readonly',
                'https://www.googleapis.com/auth/drive.file'
            ],
            prompt: 'consent',
            state: state,
        });
    }

    async handleCallback(code: string, state: string) {
        const oauthState = await this.oauthStateRepository.findOne({ where: { state } });
        if (!oauthState || oauthState.expiresAt < new Date()) {
            throw new UnauthorizedException({
                message: "Invalid or expired OAuth state",
                error: "OAuth state validation failed"
            })
        }
        const { tokens } = await this.oauthClient.getToken(code);
        await this.oauthTokenRepository.upsert( {
            id: ulid(),
            provider: 'google',
            userId: oauthState.userId,
            refreshToken: tokens.refresh_token || '',
        },["userId", "provider"]);
        await this.oauthStateRepository.delete({ state });
        return tokens;
    }

    async exportGoogleForm(userId:string, title:string) {
        const token = await this.oauthTokenRepository.findOne({ where: { userId, provider: 'google' } });
        console.log("OAuth Token:", token);
        if (!token) {
            throw new UnauthorizedException({
                message: "No OAuth token found for user",
                error: "OAuth token missing"
            })
        }       
        this.oauthClient.setCredentials({
            refresh_token: token.refreshToken,
        })

        const forms = google.forms({ version: 'v1', auth: this.oauthClient });
        const response = await forms.forms.create({
            requestBody: {
                info: {
                    title: title,
                }
            }
        });

        return {forms, response}
    }
}