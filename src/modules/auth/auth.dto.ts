import { Expose } from "class-transformer";
import { IsEmail, IsString, } from "class-validator";
import { Match } from "src/common/decorators/match.decorator";

export class LoginDto {
    
    @IsString()
    username: string;

    @IsString()
    password: string;
};

export class CreateUserDto {

    @IsString()    
    username: string;

    @IsString()
    @IsEmail()
    email: string;

    @IsString()
    password: string;

    @IsString({message: 'Confirm password must be a string'})
    @Expose({name: 'confirm_password'})
    @Match('password', { message: 'Passwords do not match' })
    confirmPassword: string;
};