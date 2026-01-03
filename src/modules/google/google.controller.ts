import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common";
import { GoogleService } from "./google.service";
import { AuthGuard } from "src/common/guards/auth.guard";


@Controller("google")
export class GoogleController {
    constructor(
        private readonly googleService: GoogleService
    ) {}

    @Get("connect")
    @UseGuards(AuthGuard)
    async connect(@Req() req:any) {
        
        return {
            url:  await this.googleService.getAuthUrl(req.user.sub),
        }
    }
    @Get("callback")
    async callback(@Query("code") code: string,  @Query("state") state: string) {
        await this.googleService.handleCallback(code, state);
        return {
            message: "Google account connected successfully"
        }
    }
}
