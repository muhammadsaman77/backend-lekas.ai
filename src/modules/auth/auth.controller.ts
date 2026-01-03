import { Body, Controller, Get, Inject, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { ValidationPipe } from "src/common/pipes/validation.pipe";
import  {CreateUserDto, LoginDto} from "./auth.dto";


@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
    ) { }

    @Get()
    async test() {
        return "Auth Controller is working";
    }

    @Post("login")
    async login(@Body(new ValidationPipe) loginDto: LoginDto) {
        const accessToken = await this.authService.login(loginDto);
        return {
            message: 'User logged in successfully',
            payload: {
                access_token: accessToken,
            }
        }

    }

    @Post("register")
    async register(@Body(new ValidationPipe) createUserDto: CreateUserDto) {
         const newUser = await this.authService.register(createUserDto);
            
        return {
            message: 'User registered successfully',
            user: {
                id: newUser?.id,
                username: newUser?.username,
                email: newUser?.email,
            },
        }
    }
}