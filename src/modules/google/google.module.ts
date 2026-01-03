import { Module } from "@nestjs/common";
import { GoogleController } from "./google.controller";
import { GoogleService } from "./google.service";
import { GoogleApiModule } from "src/infra/googleapi/googleapi.module";

import { TypeOrmModule } from "@nestjs/typeorm";
import { OAuthToken } from "../oauth/oauth-token.entity";
import { OAuthState } from "../oauth/oatuh-state.entity";

@Module({
    imports: [GoogleApiModule, TypeOrmModule.forFeature([OAuthToken, OAuthState])],
    controllers: [
        GoogleController
    ],    
    providers: [
        GoogleService
    ],
    exports: [GoogleService]
})
export class GoogleModule {}