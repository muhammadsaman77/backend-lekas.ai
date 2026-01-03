import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";

@Injectable()
export class AuthGuard implements CanActivate{
    constructor(private jwtService: JwtService){}
    async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest()
    const token = this.extractTokenFromHeader(request)
    if (!token){
        throw new UnauthorizedException({
            message: "Unauthorized",
            error: "No token provided"
        })
    }
    try {
        const secret = process.env.JWT_SECRET
        
        const payload = await this.jwtService.verifyAsync(
            token,
            {
                secret: process.env.JWT_SECRET || 'supersecretkey',
            }
        )
        request.user = payload
    } catch (error) {
        console.log(error);
             throw new UnauthorizedException({
                message: "Unauthorized",
                error: "Invalid token provided"

             });   
    }
    return true

    }
    private extractTokenFromHeader(request: Request){
        const [type, token] = request.headers.authorization?.split(' ') ?? []
        return type == "Bearer"? token: undefined
    }
}