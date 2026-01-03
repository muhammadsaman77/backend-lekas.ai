import { Module } from "@nestjs/common";
import { googleApiProvider } from "./googleapi.providers";

@Module({

    providers: [
        ...googleApiProvider
    ],
    exports: [
        ...googleApiProvider
    ]
})
export class GoogleApiModule {

}
